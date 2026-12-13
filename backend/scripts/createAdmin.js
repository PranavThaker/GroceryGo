// Gives an existing account admin rights: npm run create-admin -- you@example.com
// Sign up in the app first; no password is handled here.
const { MONGO_URI } = require('../config/env')
const mongoose = require('mongoose')
const User = require('../models/userModel')

async function createAdmin(email) {
    if (!email) throw new Error('Usage: npm run create-admin -- you@example.com')
    await mongoose.connect(MONGO_URI)
    const user = await User.findOneAndUpdate({ email }, { isAdmin: true }, { returnDocument: 'after' })
    if (!user) throw new Error('No account with that email. Sign up in the app first.')
    console.log(`${user.email} is now an admin`)
}

createAdmin(process.argv[2])
    .catch(error => {
        console.error(error.message)
        process.exitCode = 1
    })
    .finally(() => mongoose.disconnect())
