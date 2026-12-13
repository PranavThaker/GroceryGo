const mongoose = require('mongoose')
const categories = require('../constants/categories')
const { packsOf } = require('../utils/packs')

const price = {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
}
const stock = {
    type: Number,
    required: [true, 'Stock is required'],
    min: [0, 'Stock cannot be negative'],
    validate: { validator: Number.isInteger, message: 'Stock must be a whole number' }
}

const packSchema = new mongoose.Schema({
    label: { type: String, required: [true, 'Every pack needs a size'], trim: true, maxlength: 30 },
    price,
    stock
}, { _id: false })

const schema = new mongoose.Schema({
    name: { type: String, required: [true, 'Name is required'], trim: true },
    description: { type: String, default: '', trim: true },
    // The main photo and the default pack are mirrored in image, price and stock
    image: { type: String, default: '', trim: true },
    images: {
        type: [{ type: String, trim: true }],
        validate: { validator: list => list.length <= 3, message: 'A product can have up to 3 photos' }
    },
    category: {
        type: String,
        required: [true, 'Category is required'],
        enum: { values: categories, message: 'Unknown category' }
    },
    stock,
    price,
    packs: {
        type: [packSchema],
        validate: [
            { validator: list => list.length <= 6, message: 'A product can have up to 6 pack sizes' },
            { validator: list => new Set(list.map(p => p.label.toLowerCase())).size === list.length, message: 'Pack sizes must be different' }
        ]
    },
    // Kept up to date by the review controller
    ratingAverage: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 }
}, {
    timestamps: true,
    // Clients always receive at least one pack and the list of photos
    toJSON: {
        transform: (doc, ret) => {
            ret.packs = packsOf(ret)
            if (!ret.images?.length) ret.images = ret.image ? [ret.image] : []
            return ret
        }
    }
})
module.exports = mongoose.model('Product', schema)
