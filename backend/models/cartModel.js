const mongoose = require('mongoose')
const schema = new mongoose.Schema({
    // One cart per user
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    items: [
        {
            product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
            // '' is the product's default pack
            pack: { type: String, default: '' },
            quantity: {
                type: Number,
                required: true,
                min: 1,
                validate: Number.isInteger
            }
        }
    ]
})
const Cart = mongoose.model('Cart', schema)

// The unique index cannot be built while duplicate carts exist
Cart.on('index', error => {
    if (error) console.error('Cart index failed. Run "npm run fix-carts":', error.message)
})

module.exports = Cart
