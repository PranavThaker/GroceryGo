const mongoose = require('mongoose')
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
    phone: { type: String, trim: true },
    address: { type: String, trim: true },
    isAdmin: { type: Boolean, default: false }
}, {
    timestamps: true,
    // Never send the password hash to clients
    toJSON: {
        transform: (doc, ret) => {
            delete ret.password
            return ret
        }
    }
})
module.exports = mongoose.model('User', schema)
