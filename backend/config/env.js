// Loads and checks settings once, before anything else uses them
require('dotenv').config()

const { MONGO_URI, SESSION_SECRET, CLIENT_ORIGIN, PORT, NODE_ENV } = process.env
const isProduction = NODE_ENV === 'production'

const required = { MONGO_URI, SESSION_SECRET }
if (isProduction) required.CLIENT_ORIGIN = CLIENT_ORIGIN

const missing = Object.keys(required).filter(key => !required[key])
if (missing.length) {
    throw new Error(`Missing settings: ${missing.join(', ')} (see .env.example)`)
}

module.exports = {
    MONGO_URI,
    SESSION_SECRET,
    CLIENT_ORIGIN: CLIENT_ORIGIN || 'http://localhost:3000',
    PORT: PORT || 5000,
    isProduction
}
