// One-off update of users and products saved before validation was added.
//   npm run fix-data              report only, changes nothing
//   npm run fix-data -- --apply   make the changes
// Back up the database before using --apply.
const { MONGO_URI } = require('../config/env')
const mongoose = require('mongoose')
const User = require('../models/userModel')
const Product = require('../models/productModel')

const apply = process.argv.includes('--apply')
const renamedCategories = { Drinks: 'Beverages' }

async function fixData() {
    await mongoose.connect(MONGO_URI, { autoIndex: false })

    // Emails: lowercase and trim, unless that would clash with another account
    const users = await User.collection.find({}, { projection: { email: 1 } }).toArray()
    const normalize = email => String(email).trim().toLowerCase()
    const counts = new Map()
    users.forEach(u => counts.set(normalize(u.email), (counts.get(normalize(u.email)) || 0) + 1))
    for (const user of users) {
        const email = normalize(user.email)
        if (email === user.email) continue
        if (counts.get(email) > 1) {
            console.log(`Resolve by hand, more than one account uses: ${email}`)
            continue
        }
        console.log(`Lowercase email: ${user.email}`)
        if (apply) await User.collection.updateOne({ _id: user._id }, { $set: { email } })
    }

    // Categories that were renamed
    for (const [from, to] of Object.entries(renamedCategories)) {
        const count = await Product.countDocuments({ category: from })
        if (!count) continue
        console.log(`Category ${from} -> ${to}: ${count} products`)
        if (apply) await Product.collection.updateMany({ category: from }, { $set: { category: to } })
    }

    // Report anything else that would fail validation when next saved
    for (const product of await Product.find()) {
        const error = product.validateSync()
        const pending = error && Object.keys(error.errors).length === 1 && renamedCategories[product.category]
        if (error && !pending) console.log(`Fix in admin, product ${product._id}: ${error.message}`)
    }

    console.log(apply ? 'Changes applied' : 'Report only. Nothing was changed.')
}

fixData()
    .catch(error => {
        console.error('Data check failed:', error.message)
        process.exitCode = 1
    })
    .finally(() => mongoose.disconnect())
