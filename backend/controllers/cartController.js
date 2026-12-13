const Cart = require('../models/cartModel')
const Product = require('../models/productModel')
const HttpError = require('../utils/httpError')
const { findPack } = require('../utils/packs')
const { findWarehouse, stockOf } = require('../utils/inventory')

const isId = value => typeof value === 'string' && /^[a-f\d]{24}$/i.test(value)

const checkId = productId => {
    if (!isId(productId)) throw new HttpError(400, 'Invalid product ID')
}

// Lines saved before pack sizes have no pack field, which means the default pack
const packMatch = pack => pack ? pack : { $in: ['', null] }
const lineOf = (product, pack) => ({ $elemMatch: { product, pack: packMatch(pack) } })

// The default pack is stored as '', so it stays the default if its label changes
const packKey = async (productId, label) => {
    const product = await Product.findById(productId)
    if (!product) throw new HttpError(404, 'Product not found')
    if (label !== undefined && typeof label !== 'string') throw new HttpError(400, 'Invalid pack size')
    const pack = findPack(product, label)
    if (!pack) throw new HttpError(404, 'That pack size is not available')
    return { key: pack.label === findPack(product, '').label ? '' : pack.label, pack, product }
}

// Adds to the existing line or creates it. Each write is atomic, so parallel
// requests cannot create a second cart or a second line for the same pack.
const addItem = async (user, product, pack, quantity) => {
    for (let attempt = 1; ; attempt++) {
        const increased = await Cart.updateOne(
            { user, items: lineOf(product, pack) },
            { $inc: { 'items.$.quantity': quantity } }
        )
        if (increased.matchedCount) return

        try {
            await Cart.updateOne(
                { user, items: { $not: lineOf(product, pack) } },
                { $push: { items: { product, pack, quantity } } },
                { upsert: true }
            )
            return
        } catch (error) {
            // 11000: another request created the cart or line first, so try again
            if (error.code !== 11000 || attempt === 3) throw error
        }
    }
}

exports.addItem = addItem

// requireAuth on the router guarantees req.user
exports.getCart = async (req, res) => {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product')
    const warehouse = await findWarehouse(req.query.warehouse)
    const lines = []
    for (const item of cart?.items || []) {
        // Skip items whose product or pack no longer exists
        const pack = item.product && findPack(item.product, item.pack)
        if (pack) lines.push({ product: item.product, quantity: item.quantity, pack: item.pack || '', packLabel: pack.label, price: pack.price, stock: await stockOf(item.product, pack, warehouse) })
    }
    res.json(lines)
}

exports.addToCart = async (req, res) => {
    const { productId, quantity = 1, pack: label } = req.body

    if (!productId) throw new HttpError(400, 'Product ID is required')
    checkId(productId)
    if (!Number.isInteger(quantity) || quantity < 1) {
        throw new HttpError(400, 'Quantity must be a positive whole number')
    }
    const { key, pack, product } = await packKey(productId, label)
    const warehouse = await findWarehouse(req.body.warehouse)
    if (await stockOf(product, pack, warehouse) < 1) {
        throw new HttpError(409, `${product.name} is out of stock${warehouse ? ` in ${warehouse.city}` : ''}`)
    }

    const user = req.user._id
    await addItem(user, product._id, key, quantity)
    const cart = await Cart.findOne({ user })
    res.json({ message: 'Product added to cart successfully', cart })
}

exports.updateCartItem = async (req, res) => {
    const { productId } = req.params
    const { quantity, pack = '' } = req.body

    checkId(productId)
    if (!Number.isInteger(quantity)) {
        throw new HttpError(400, 'Quantity must be a whole number')
    }
    if (typeof pack !== 'string') throw new HttpError(400, 'Invalid pack size')

    const user = req.user._id
    // Zero or less removes the item
    const change = quantity <= 0
        ? { $pull: { items: { product: productId, pack: packMatch(pack) } } }
        : { $set: { 'items.$.quantity': quantity } }
    const cart = await Cart.findOneAndUpdate({ user, items: lineOf(productId, pack) }, change, { returnDocument: 'after' })

    if (!cart) {
        throw new HttpError(404, (await Cart.exists({ user })) ? 'Item not found in cart' : 'Cart not found')
    }
    res.json({ message: 'Cart updated successfully', cart })
}

exports.removeFromCart = async (req, res) => {
    const { productId } = req.params
    const pack = typeof req.query.pack === 'string' ? req.query.pack : ''
    checkId(productId)

    const cart = await Cart.findOneAndUpdate(
        { user: req.user._id },
        { $pull: { items: { product: productId, pack: packMatch(pack) } } },
        { returnDocument: 'after' }
    )
    if (!cart) throw new HttpError(404, 'Cart not found')
    res.json({ message: 'Item removed from cart successfully', cart })
}
