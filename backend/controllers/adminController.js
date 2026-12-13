const User = require('../models/userModel')
const Product = require('../models/productModel')
const Order = require('../models/orderModel')
const HttpError = require('../utils/httpError')

exports.getAllUsers = async (req, res) => {
    // Delivery addresses are not needed here
    const users = await User.find().select('-addresses -address')
    res.json({ users })
}

exports.getAllOrders = async (req, res) => {
    const orders = await Order.find().sort({ createdAt: -1 }).populate('user', 'name email')
    res.json({ orders })
}

exports.updateOrder = async (req, res) => {
    // Cancelling is the customer's action, and a cancelled order stays cancelled: its stock has been returned
    const { status } = req.body
    if (status === 'Cancelled') throw new HttpError(400, 'Only the customer can cancel an order')
    const order = await Order.findOneAndUpdate({ _id: req.params.id, status: { $ne: 'Cancelled' } }, { status }, { returnDocument: 'after', runValidators: true })
    if (!order) {
        if (await Order.exists({ _id: req.params.id })) throw new HttpError(409, 'This order was cancelled')
        throw new HttpError(404, 'Order not found')
    }
    res.json({ message: 'Order updated', order })
}

exports.getAllProducts = async (req, res) => {
    const products = await Product.find()
    res.json({ products })
}
