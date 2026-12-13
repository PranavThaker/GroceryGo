const mongoose = require('mongoose')

// One warehouse per city
const schema = new mongoose.Schema({
    city: { type: String, required: true, unique: true },
    state: String,
    lat: Number,
    lng: Number,
    aliases: [String]
}, { timestamps: true })

module.exports = mongoose.model('Warehouse', schema)
