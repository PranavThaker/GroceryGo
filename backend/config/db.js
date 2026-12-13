const mongoose = require('mongoose')
const { MONGO_URI } = require('./env')

const connectDB = async () => {
    try {
        await mongoose.connect(MONGO_URI)
        console.log('Database connected successfully')
    }
    catch (error) {
        console.error('Database connection failed:', error)
        process.exit(1)
    }
}
module.exports = connectDB
