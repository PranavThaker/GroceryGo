const Stock = require('../models/stockModel')
const Warehouse = require('../models/warehouseModel')

// With no warehouse at all, each product keeps its own single stock figure
const usesWarehouses = async () => !!(await Warehouse.exists({}))

const findWarehouse = async id =>
    typeof id === 'string' && /^[a-f\d]{24}$/i.test(id) ? Warehouse.findById(id) : null

// The warehouse that serves a city named in an address
const warehouseForCity = async city => {
    const wanted = city.trim().toLowerCase()
    return (await Warehouse.find()).find(w => [w.city, ...w.aliases].some(name => name.toLowerCase() === wanted)) || null
}

// Products as clients see them. In a warehouse: only what it sells, with its stock.
// Without one: every product, with the stock of all warehouses added up.
const present = async (products, warehouse) => {
    const list = products.map(product => product.toJSON())
    if (!warehouse && !(await usesWarehouses())) return list

    const rows = await Stock.find({ product: { $in: list.map(p => p._id) }, ...(warehouse && { warehouse: warehouse._id }) }).lean()
    const totals = new Map()
    const sold = new Set()
    for (const row of rows) {
        const key = `${row.product}|${row.pack}`
        totals.set(key, (totals.get(key) || 0) + row.quantity)
        sold.add(String(row.product))
    }

    for (const product of list) {
        product.packs = product.packs.map(pack => ({ ...pack, stock: totals.get(`${product._id}|${pack.label}`) || 0 }))
        product.stock = product.packs[0].stock
    }
    return warehouse ? list.filter(product => sold.has(String(product._id))) : list
}

// Stock of one pack in the warehouse, or the product's own stock when there is no warehouse
const stockOf = async (product, pack, warehouse) => {
    if (!warehouse) return pack.stock
    const row = await Stock.findOne({ warehouse: warehouse._id, product: product._id, pack: pack.label })
    return row?.quantity || 0
}

module.exports = { usesWarehouses, findWarehouse, warehouseForCity, present, stockOf }
