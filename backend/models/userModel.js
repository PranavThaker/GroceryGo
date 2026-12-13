const mongoose = require('mongoose')
const addressSchema = require('./addressSchema')
const schema = new mongoose.Schema({
    name: { type: String, required: [true, 'Name is required'], trim: true },
    // Stored in lowercase, so one address cannot be registered twice
    email: {
        type: String,
        unique: true,
        required: [true, 'Email is required'],
        lowercase: true,
        trim: true,
        match: [/^\S+@\S+\.\S+$/, 'Enter a valid email address']
    },
    password: { type: String, required: true },
    // Sessions that began before this are no longer accepted
    passwordChangedAt: Date,
    phone: { type: String, trim: true },
    // Path of the uploaded profile picture
    photo: String,
    // Free-text address saved before the address book existed
    address: { type: String, trim: true },
    addresses: [addressSchema],
    isAdmin: { type: Boolean, default: false }
}, {
    timestamps: true,
    // Never send the password hash to clients
    toJSON: {
        transform: (doc, ret) => {
            delete ret.password
            delete ret.passwordChangedAt
            return ret
        }
    }
})
module.exports = mongoose.model('User', schema)
