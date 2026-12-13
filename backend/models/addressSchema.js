const mongoose = require('mongoose')
const states = require('../constants/states')

const text = (label, min, max) => ({
    type: String,
    trim: true,
    required: [true, `${label} is required`],
    minlength: [min, `${label} is too short`],
    maxlength: [max, `${label} is too long`]
})

// An Indian postal address, used in a customer's address book and in shared links
module.exports = new mongoose.Schema({
    label: { type: String, enum: { values: ['Home', 'Work', 'Other'], message: 'Choose Home, Work or Other' }, default: 'Home' },
    name: text('Full name', 2, 60),
    phone: {
        type: String,
        required: [true, 'Mobile number is required'],
        // Stored as 10 digits: spaces, hyphens and a leading +91 or 0 are removed
        set: value => String(value).replace(/[\s-]/g, '').replace(/^(\+91|0)(?=\d{10}$)/, ''),
        match: [/^[6-9]\d{9}$/, 'Enter a 10 digit mobile number']
    },
    line1: text('Flat, house no. and building', 3, 100),
    line2: text('Street and area', 3, 100),
    landmark: { type: String, trim: true, default: '', maxlength: [80, 'Landmark is too long'] },
    city: { ...text('City', 2, 50), match: [/^[\p{L}\p{M} .'-]+$/u, 'Enter a valid city name'] },
    state: { type: String, required: [true, 'Choose a state'], enum: { values: states, message: 'Choose a state' } },
    pincode: { type: String, trim: true, required: [true, 'PIN code is required'], match: [/^[1-9]\d{5}$/, 'Enter a 6 digit PIN code'] }
})
