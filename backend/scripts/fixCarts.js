// One-off cleanup of cart data saved before the cart fixes.
//   npm run fix-carts              report only, changes nothing
//   npm run fix-carts -- --apply   make the changes
// Back up the database before using --apply.
require('dotenv').config()
const mongoose = require('mongoose')
const Cart = require('../models/cartModel')
const Product = require('../models/productModel')

const apply = process.argv.includes('--apply')

async function fixCarts() {
    // autoIndex off so that a report-only run writes nothing
    await mongoose.connect(process.env.MONGO_URI, { autoIndex: false })

    const productIds = new Set((await Product.distinct('_id')).map(String))
    // Raw collection reads, so bad values are seen exactly as stored
    const carts = await Cart.collection.find().toArray()

    const byUser = new Map()
    for (const cart of carts) {
        const key = String(cart.user)
        if (!byUser.has(key)) byUser.set(key, [])
        byUser.get(key).push(cart)
    }

    let duplicates = 0
    let dropped = 0
    let changed = 0

    for (const [keep, ...extra] of byUser.values()) {
        const merged = new Map()
        let dirty = extra.length > 0

        for (const item of [keep, ...extra].flatMap(cart => cart.items || [])) {
            const id = String(item.product)
            const quantity = Math.floor(Number(item.quantity))
            if (!productIds.has(id) || !(quantity >= 1)) {
                dropped++
                dirty = true
                continue
            }
            if (quantity !== item.quantity || merged.has(id)) dirty = true
            const line = merged.get(id)
            if (line) line.quantity += quantity
            else merged.set(id, { ...item, quantity })
        }

        duplicates += extra.length
        if (!dirty) continue
        changed++

        if (apply) {
            await Cart.collection.updateOne({ _id: keep._id }, { $set: { items: [...merged.values()] } })
            if (extra.length) {
                await Cart.collection.deleteMany({ _id: { $in: extra.map(cart => cart._id) } })
            }
        }
    }

    console.log(`Carts: ${carts.length}`)
    console.log(`Duplicate carts to merge: ${duplicates}`)
    console.log(`Invalid or orphaned items to remove: ${dropped}`)
    console.log(`Users whose cart changes: ${changed}`)

    if (apply) {
        await Cart.createIndexes()
        console.log('Changes applied and unique index created')
    } else {
        console.log('Report only. Nothing was changed.')
    }
}

fixCarts()
    .catch(error => {
        console.error('Cart cleanup failed:', error.message)
        process.exitCode = 1
    })
    .finally(() => mongoose.disconnect())
