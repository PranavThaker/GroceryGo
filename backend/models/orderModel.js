const mongoose = require('mongoose')

// Name, photo and price are copied, so an order stays correct when the product changes
const schema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    items: [{
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        name: String,
        image: String,
        pack: String,
        price: Number,
        quantity: Number
    }],
    total: { type: Number, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    // The city of the warehouse that supplies the order
    city: String,
    status: { type: String, enum: ['Placed', 'Delivered', 'Cancelled'], default: 'Placed' }
}, { timestamps: true })

// The admin lists and totals orders by date
schema.index({ createdAt: -1 })

module.exports = mongoose.model('Order', schema)
