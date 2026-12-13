const Product = require('../models/productModel')
const Cart = require('../models/cartModel')
const Review = require('../models/reviewModel')
const Stock = require('../models/stockModel')
const { present, findWarehouse } = require('../utils/inventory')
const HttpError = require('../utils/httpError')

// Only these fields may be set by a request
const productFields = body => {
    const { name, description, image, images, category, stock, price, packs } = body
    const data = { name, description, image, images, category, stock, price, packs }
    Object.keys(data).forEach(key => data[key] === undefined && delete data[key])
    if (Array.isArray(images)) data.image = images[0] || ''
    if (Array.isArray(packs) && packs.length) Object.assign(data, { price: packs[0]?.price, stock: packs[0]?.stock })
    return data
}

const found = product => {
    if (!product) throw new HttpError(404, 'Product not found')
    return product
}

exports.getAllProducts = async (req, res) => {
    res.json(await present(await Product.find(), await findWarehouse(req.query.warehouse)))
}

exports.getProduct = async (req, res) => {
    const product = found(await Product.findById(req.params.id))
    const warehouse = await findWarehouse(req.query.warehouse)
    const [local] = await present([product], warehouse)
    // Not sold in this city: shown as out of stock
    res.json(local || { ...product.toJSON(), stock: 0, packs: product.toJSON().packs.map(pack => ({ ...pack, stock: 0 })) })
}

exports.createProduct = async (req, res) => {
    const product = await Product.create(productFields(req.body))
    res.status(201).json({ message: 'Product created successfully', product })
}

exports.updateProduct = async (req, res) => {
    const product = found(await Product.findByIdAndUpdate(
        req.params.id,
        productFields(req.body),
        { returnDocument: 'after', runValidators: true }
    ))
    res.json({ message: 'Product updated successfully', product })
}

exports.deleteProduct = async (req, res) => {
    const product = found(await Product.findByIdAndDelete(req.params.id))
    // Remove the product from all carts so no orphaned items remain
    await Cart.updateMany({}, { $pull: { items: { product: product._id } } })
    await Review.deleteMany({ product: product._id })
    await Stock.deleteMany({ product: product._id })
    res.json({ message: 'Product deleted successfully' })
}
