const Cart = require('../models/cartModel')
const Product = require('../models/productModel')
const HttpError = require('../utils/httpError')

const isId = value => typeof value === 'string' && /^[a-f\d]{24}$/i.test(value)

const checkId = productId => {
    if (!isId(productId)) throw new HttpError(400, 'Invalid product ID')
}

// Adds to the existing line or creates it. Each write is atomic, so parallel
// requests cannot create a second cart or a second line for the same product.
const addItem = async (user, product, quantity) => {
    for (let attempt = 1; ; attempt++) {
        const increased = await Cart.updateOne(
            { user, 'items.product': product },
            { $inc: { 'items.$.quantity': quantity } }
        )
        if (increased.matchedCount) return

        try {
            await Cart.updateOne(
                { user, 'items.product': { $ne: product } },
                { $push: { items: { product, quantity } } },
                { upsert: true }
            )
            return
        } catch (error) {
            // 11000: another request created the cart or line first, so try again
            if (error.code !== 11000 || attempt === 3) throw error
        }
    }
}

// requireAuth on the router guarantees req.user
exports.getCart = async (req, res) => {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product')
    // Skip items whose product no longer exists
    res.json(cart ? cart.items.filter(item => item.product) : [])
}

exports.addToCart = async (req, res) => {
    const { productId, quantity = 1 } = req.body

    if (!productId) throw new HttpError(400, 'Product ID is required')
    checkId(productId)
    if (!Number.isInteger(quantity) || quantity < 1) {
        throw new HttpError(400, 'Quantity must be a positive whole number')
    }
    if (!(await Product.exists({ _id: productId }))) {
        throw new HttpError(404, 'Product not found')
    }

    const user = req.user._id
    await addItem(user, productId, quantity)
    const cart = await Cart.findOne({ user })
    res.json({ message: 'Product added to cart successfully', cart })
}

exports.updateCartItem = async (req, res) => {
    const { productId } = req.params
    const { quantity } = req.body

    checkId(productId)
    if (!Number.isInteger(quantity)) {
        throw new HttpError(400, 'Quantity must be a whole number')
    }

    const user = req.user._id
    // Zero or less removes the item
    const change = quantity <= 0
        ? { $pull: { items: { product: productId } } }
        : { $set: { 'items.$.quantity': quantity } }
    const cart = await Cart.findOneAndUpdate({ user, 'items.product': productId }, change, { new: true })

    if (!cart) {
        throw new HttpError(404, (await Cart.exists({ user })) ? 'Item not found in cart' : 'Cart not found')
    }
    res.json({ message: 'Cart updated successfully', cart })
}

exports.removeFromCart = async (req, res) => {
    const { productId } = req.params
    checkId(productId)

    const cart = await Cart.findOneAndUpdate(
        { user: req.user._id },
        { $pull: { items: { product: productId } } },
        { new: true }
    )
    if (!cart) throw new HttpError(404, 'Cart not found')
    res.json({ message: 'Item removed from cart successfully', cart })
}
