const mongoose = require('mongoose')
const categories = require('../constants/categories')

const schema = new mongoose.Schema({
    name: { type: String, required: [true, 'Name is required'], trim: true },
    description: { type: String, default: '', trim: true },
    image: { type: String, default: '', trim: true },
    category: {
        type: String,
        required: [true, 'Category is required'],
        enum: { values: categories, message: 'Unknown category' }
    },
    stock: {
        type: Number,
        required: [true, 'Stock is required'],
        min: [0, 'Stock cannot be negative'],
        validate: { validator: Number.isInteger, message: 'Stock must be a whole number' }
    },
    price: {
        type: Number,
        required: [true, 'Price is required'],
        min: [0, 'Price cannot be negative']
    }
}, { timestamps: true })
module.exports = mongoose.model('Product', schema)
