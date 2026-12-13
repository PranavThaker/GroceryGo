const mongoose = require('mongoose')

const schema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    rating: {
        type: Number,
        required: [true, 'Choose a rating from 1 to 5'],
        min: [1, 'Choose a rating from 1 to 5'],
        max: [5, 'Choose a rating from 1 to 5'],
        validate: { validator: Number.isInteger, message: 'Choose a rating from 1 to 5' }
    }
}, { timestamps: true })

// One review per customer for each product
schema.index({ product: 1, user: 1 }, { unique: true })

module.exports = mongoose.model('Review', schema)
