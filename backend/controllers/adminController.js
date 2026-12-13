const User = require('../models/userModel')
const Product = require('../models/productModel')

exports.getAllUsers = async (req, res) => {
    const users = await User.find()
    res.json({ users })
}

exports.getAllOrders = async (req, res) => {
    // This would need an Order model to be implemented
    // For now, returning empty array
    res.json({ orders: [] })
}

exports.getAllProducts = async (req, res) => {
    const products = await Product.find()
    res.json({ products })
}
