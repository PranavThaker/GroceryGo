// Loads and checks settings once, before anything else uses them
// Found next to the backend, whichever folder the server is started from. Hosts set real variables instead.
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') })

const { MONGO_URI, SESSION_SECRET, CLIENT_ORIGIN, PORT, NODE_ENV } = process.env
const isProduction = NODE_ENV === 'production'

const required = { MONGO_URI, SESSION_SECRET }

const missing = Object.keys(required).filter(key => !required[key])
if (missing.length) {
    throw new Error(`Missing settings: ${missing.join(', ')} (see .env.example)`)
}

module.exports = {
    MONGO_URI,
    SESSION_SECRET,
    // Only needed when the frontend is on another address. In production the server serves it itself.
    CLIENT_ORIGIN: CLIENT_ORIGIN || (isProduction ? false : 'http://localhost:3000'),
    PORT: PORT || 5000,
    isProduction
}
