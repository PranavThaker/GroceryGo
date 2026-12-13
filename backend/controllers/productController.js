const Product = require('../models/productModel')
const Cart = require('../models/cartModel')
const HttpError = require('../utils/httpError')

// Only these fields may be set by a request
const productFields = body => {
    const { name, description, image, category, stock, price } = body
    const data = { name, description, image, category, stock, price }
    Object.keys(data).forEach(key => data[key] === undefined && delete data[key])
    return data
}

const found = product => {
    if (!product) throw new HttpError(404, 'Product not found')
    return product
}

exports.getAllProducts = async (req, res) => {
    res.json(await Product.find())
}

exports.getProduct = async (req, res) => {
    res.json(found(await Product.findById(req.params.id)))
}

exports.createProduct = async (req, res) => {
    const product = await Product.create(productFields(req.body))
    res.status(201).json({ message: 'Product created successfully', product })
}

exports.updateProduct = async (req, res) => {
    const product = found(await Product.findByIdAndUpdate(
        req.params.id,
        productFields(req.body),
        { new: true, runValidators: true }
    ))
    res.json({ message: 'Product updated successfully', product })
}

exports.deleteProduct = async (req, res) => {
    const product = found(await Product.findByIdAndDelete(req.params.id))
    // Remove the product from all carts so no orphaned items remain
    await Cart.updateMany({}, { $pull: { items: { product: product._id } } })
    res.json({ message: 'Product deleted successfully' })
}
