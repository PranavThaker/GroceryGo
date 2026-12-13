const mongoose = require('mongoose')

// How many of one pack size a warehouse holds. A product with no row is not sold in that city.
const schema = new mongoose.Schema({
    warehouse: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse', required: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    pack: { type: String, required: true },
    quantity: { type: Number, required: true, min: 0, validate: Number.isInteger }
})
schema.index({ warehouse: 1, product: 1, pack: 1 }, { unique: true })

module.exports = mongoose.model('Stock', schema)
