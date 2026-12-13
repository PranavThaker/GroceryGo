const Cart = require('../models/cartModel')
const Order = require('../models/orderModel')
const Product = require('../models/productModel')
const Review = require('../models/reviewModel')
const HttpError = require('../utils/httpError')
const { findPack } = require('../utils/packs')
const { formatAddress } = require('../utils/address')
const Stock = require('../models/stockModel')
const { usesWarehouses, warehouseForCity, stockOf } = require('../utils/inventory')

// Adds change to the stock of one pack. Taking stock only succeeds if enough is left.
const moveStock = async (product, pack, change, warehouse) => {
    const enough = change < 0 ? { $gte: -change } : { $gte: 0 }
    if (warehouse) {
        const result = await Stock.updateOne(
            { warehouse: warehouse._id, product: product._id, pack: pack.label, quantity: enough },
            { $inc: { quantity: change } }
        )
        return result.matchedCount === 1
    }
    if (product.packs.length) {
        const index = product.packs.findIndex(p => p.label === pack.label)
        const $inc = { 'packs.$.stock': change }
        if (index === 0) $inc.stock = change
        const result = await Product.updateOne(
            { _id: product._id, packs: { $elemMatch: { label: pack.label, stock: enough } } },
            { $inc }
        )
        return result.matchedCount === 1
    }
    const result = await Product.updateOne({ _id: product._id, stock: enough }, { $inc: { stock: change } })
    return result.matchedCount === 1
}

exports.placeOrder = async (req, res) => {
    const delivery = req.user.addresses.id(req.body.addressId)
    if (!delivery) throw new HttpError(400, 'Choose a delivery address')

    let warehouse = null
    if (await usesWarehouses()) {
        warehouse = await warehouseForCity(delivery.city)
        if (!warehouse) throw new HttpError(400, `We don't deliver to ${delivery.city} yet`)
    }

    // Emptying the cart first means a double click cannot order the same items twice
    const user = req.user._id
    const cart = await Cart.findOneAndUpdate({ user, 'items.0': { $exists: true } }, { $set: { items: [] } })
    if (!cart) throw new HttpError(400, 'Your cart is empty')

    const taken = []
    try {
        const items = []
        for (const { product: id, pack: label, quantity } of cart.items) {
            const product = await Product.findById(id)
            const pack = product && findPack(product, label)
            // Items whose product or pack was removed are left out
            if (!pack) continue
            if (!(await moveStock(product, pack, -quantity, warehouse))) {
                const left = await stockOf(product, pack, warehouse)
                const where = warehouse ? ` in ${warehouse.city}` : ''
                throw new HttpError(409, left > 0
                    ? `Only ${left} left of ${product.name} (${pack.label})${where}`
                    : `${product.name} (${pack.label}) is out of stock${where}`)
            }
            taken.push({ product, pack, quantity })
            items.push({ product: id, name: product.name, image: product.images[0] || product.image, pack: pack.label, price: pack.price, quantity })
        }
        if (!items.length) throw new HttpError(400, 'These products are no longer available')

        const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
        const order = await Order.create({ user, items, total, phone: delivery.phone, address: formatAddress(delivery), city: warehouse?.city })

        res.status(201).json({ message: 'Order placed', order })
    } catch (error) {
        // Put the stock and the cart back
        for (const { product, pack, quantity } of taken) await moveStock(product, pack, quantity, warehouse)
        await Cart.updateOne({ user }, { $push: { items: { $each: cart.items } } })
        throw error
    }
}

// Only an order that has not been delivered can be cancelled. Its items go back into stock.
exports.cancelOrder = async (req, res) => {
    const { id } = req.params
    if (!/^[a-f\d]{24}$/i.test(id)) throw new HttpError(404, 'Order not found')

    // Changing the status in one step means stock cannot be returned twice
    const user = req.user._id
    const order = await Order.findOneAndUpdate({ _id: id, user, status: 'Placed' }, { status: 'Cancelled' }, { returnDocument: 'after' })
    if (!order) {
        const found = await Order.findOne({ _id: id, user })
        if (!found) throw new HttpError(404, 'Order not found')
        throw new HttpError(409, `This order is already ${found.status.toLowerCase()}`)
    }

    // Stock goes back where it came from. A warehouse or product removed since then is skipped.
    const warehouse = order.city ? await warehouseForCity(order.city) : null
    if (!order.city || warehouse) {
        for (const { product: productId, pack: label, quantity } of order.items) {
            const product = await Product.findById(productId)
            const pack = product && findPack(product, label)
            if (pack) await moveStock(product, pack, quantity, warehouse)
        }
    }
    res.json({ message: 'Order cancelled', order })
}

exports.getMyOrders = async (req, res) => {
    const [orders, reviews] = await Promise.all([
        Order.find({ user: req.user._id }).sort({ createdAt: -1 }).lean(),
        Review.find({ user: req.user._id }).lean()
    ])
    const mine = new Map(reviews.map(r => [String(r.product), r.rating]))
    // A deleted product stays in the history but can no longer be opened or reviewed
    const ids = orders.flatMap(order => order.items.map(item => item.product))
    const existing = new Set((await Product.find({ _id: { $in: ids } }, '_id').lean()).map(p => String(p._id)))
    for (const order of orders) {
        for (const item of order.items) {
            item.rating = mine.get(String(item.product)) || null
            item.available = existing.has(String(item.product))
        }
    }
    res.json({ orders })
}
