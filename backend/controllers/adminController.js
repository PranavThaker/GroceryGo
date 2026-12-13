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
    const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true })
    if (!order) throw new HttpError(404, 'Order not found')
    res.json({ message: 'Order updated', order })
}

exports.getAllProducts = async (req, res) => {
    const products = await Product.find()
    res.json({ products })
}
