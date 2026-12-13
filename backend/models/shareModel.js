const mongoose = require('mongoose')
const addressSchema = require('./addressSchema')

// A copy of a cart or an address, readable by any signed-in customer who has the link
const schema = new mongoose.Schema({
    token: { type: String, required: true, unique: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['cart', 'address'], required: true },
    // Set for an address link, so deleting the address also stops the link
    addressId: mongoose.Schema.Types.ObjectId,
    address: addressSchema,
    items: [{
        _id: false,
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
        pack: String,
        quantity: Number
    }],
    // MongoDB removes the link after this time
    expiresAt: { type: Date, required: true, index: { expires: 0 } }
}, { timestamps: true })

module.exports = mongoose.model('Share', schema)
