const Warehouse = require('../models/warehouseModel')
const Stock = require('../models/stockModel')
const Product = require('../models/productModel')
const CITIES = require('../constants/cities')
const HttpError = require('../utils/httpError')
const { packsOf } = require('../utils/packs')

const LOW_STOCK = 10

exports.getWarehouses = async (req, res) => {
    res.json({ warehouses: await Warehouse.find().sort({ city: 1 }) })
}

// For the admin: each warehouse's figures, and the cities without one
exports.getSummary = async (req, res) => {
    const [warehouses, rows] = await Promise.all([
        Warehouse.find().sort({ city: 1 }).lean(),
        Stock.find().populate('product', 'name').lean()
    ])
    for (const warehouse of warehouses) {
        const mine = rows.filter(row => String(row.warehouse) === String(warehouse._id) && row.product)
        warehouse.products = new Set(mine.map(row => String(row.product._id))).size
        warehouse.low = mine.filter(row => row.quantity < LOW_STOCK)
            .map(row => ({ productId: row.product._id, name: row.product.name, pack: row.pack, quantity: row.quantity }))
    }
    const open = new Set(warehouses.map(w => w.city))
    res.json({ warehouses, cities: CITIES.map(c => c.city).filter(city => !open.has(city)) })
}

exports.createWarehouse = async (req, res) => {
    const details = CITIES.find(c => c.city === req.body.city)
    if (!details) throw new HttpError(400, 'Choose a city from the list')
    const warehouse = await Warehouse.create(details)

    // Optionally starts with the stock saved on each product
    if (req.body.copyStock === true) {
        const rows = []
        for (const product of await Product.find()) {
            const packs = packsOf(product)
            // Saving the pack sizes keeps their names fixed, which the stock rows rely on
            if (!product.packs.length) await Product.updateOne({ _id: product._id }, { packs })
            rows.push(...packs.map(pack => ({ warehouse: warehouse._id, product: product._id, pack: pack.label, quantity: pack.stock })))
        }
        await Stock.insertMany(rows)
    }
    res.status(201).json({ message: `Warehouse opened in ${warehouse.city}`, warehouse })
}

exports.deleteWarehouse = async (req, res) => {
    const warehouse = await Warehouse.findByIdAndDelete(req.params.id)
    if (!warehouse) throw new HttpError(404, 'Warehouse not found')
    await Stock.deleteMany({ warehouse: warehouse._id })
    res.json({ message: `Warehouse in ${warehouse.city} removed` })
}

exports.getProductStock = async (req, res) => {
    res.json({ stock: await Stock.find({ product: req.params.id }, 'warehouse pack quantity -_id').lean() })
}

// Replaces the stock of one product in every warehouse
exports.setProductStock = async (req, res) => {
    const product = await Product.findById(req.params.id)
    if (!product) throw new HttpError(404, 'Product not found')

    const { stock } = req.body
    const labels = new Set(packsOf(product).map(pack => pack.label))
    const warehouses = new Set((await Warehouse.find({}, '_id').lean()).map(w => String(w._id)))
    const valid = row => row && warehouses.has(row.warehouse) && labels.has(row.pack) &&
        Number.isInteger(row.quantity) && row.quantity >= 0
    if (!Array.isArray(stock) || !stock.every(valid)) throw new HttpError(400, 'Stock must be a whole number, 0 or more')

    if (!product.packs.length) await Product.updateOne({ _id: product._id }, { packs: packsOf(product) })
    await Stock.deleteMany({ product: product._id })
    await Stock.insertMany(stock.map(({ warehouse, pack, quantity }) => ({ warehouse, product: product._id, pack, quantity })))
    res.json({ message: 'Stock saved' })
}
