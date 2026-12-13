// The admin's order list and sales figures. The database filters and adds up, so only what
// is on screen is sent.
const User = require('../models/userModel')
const Product = require('../models/productModel')
const Order = require('../models/orderModel')

const NO_CITY = 'No city'
const REMOVED = 'Removed product'
const CUSTOMERS_SHOWN = 50

// Query values can be missing or repeated; anything but a single string counts as empty
const text = value => typeof value === 'string' ? value.trim().slice(0, 100) : ''
const dateOf = value => {
    const date = new Date(text(value))
    return Number.isNaN(date.getTime()) ? null : date
}
const count = (value, fallback) => Math.min(Math.max(parseInt(text(value), 10) || fallback, 1), 1000)
// What the admin types is searched for as it is, not as a pattern
const pattern = value => new RegExp(value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
const cityMatch = city => city === NO_CITY ? { $in: [null, ''] } : city
const timezoneOf = value => {
    try {
        return new Intl.DateTimeFormat('en', { timeZone: text(value) || 'UTC' }).resolvedOptions().timeZone
    } catch {
        return 'UTC'
    }
}

// Figures for the dashboard tiles and the city filters
exports.getStats = async (req, res) => {
    const [orders, users, products, cities, sales] = await Promise.all([
        Order.countDocuments(),
        User.countDocuments(),
        Product.countDocuments(),
        Order.distinct('city'),
        Order.aggregate([{ $match: { status: { $ne: 'Cancelled' } } }, { $group: { _id: null, revenue: { $sum: '$total' } } }])
    ])
    // distinct leaves out orders that have no city
    const withoutCity = await Order.exists({ city: cityMatch(NO_CITY) })
    res.json({
        orders, users, products,
        revenue: sales[0]?.revenue || 0,
        cities: [...cities.filter(Boolean).sort(), ...(withoutCity ? [NO_CITY] : [])]
    })
}

exports.getOrders = async (req, res) => {
    const { query } = req
    const filter = {}
    if (text(query.status)) filter.status = text(query.status)
    if (text(query.city)) filter.city = cityMatch(text(query.city))
    const from = dateOf(query.from)
    if (from) filter.createdAt = { $gte: from }

    const search = text(query.search).replace(/^#/, '')
    if (search) {
        const match = pattern(search)
        const users = await User.find({ $or: [{ name: match }, { email: match }] }, '_id').lean()
        filter.$or = [
            { user: { $in: users.map(u => u._id) } },
            { phone: match }, { address: match }, { 'items.name': match },
            // The order ID shown on screen is the last six characters
            { $expr: { $regexMatch: { input: { $substrCP: [{ $toString: '$_id' }, 18, 6] }, regex: match.source, options: 'i' } } }
        ]
    }

    const [orders, total] = await Promise.all([
        Order.find(filter).sort({ createdAt: -1 }).limit(count(query.limit, 10)).populate('user', 'name email').lean(),
        Order.countDocuments(filter)
    ])
    res.json({ orders, total })
}

// One entry for each order line that matches the filters
const linesBetween = async (query, from, to) => {
    const status = text(query.status)
    const match = { status: status || { $ne: 'Cancelled' } }
    if (text(query.city)) match.city = cityMatch(text(query.city))
    if (from || to) match.createdAt = { ...(from && { $gte: from }), ...(to && { $lt: to }) }

    const lines = {}
    const category = text(query.category)
    if (category === REMOVED) lines['items.product'] = { $nin: await Product.distinct('_id') }
    else if (category) lines['items.product'] = { $in: await Product.distinct('_id', { category }) }
    if (text(query.search)) lines['items.name'] = pattern(text(query.search))

    return [
        { $match: match },
        { $unwind: '$items' },
        { $match: lines },
        { $addFields: { amount: { $multiply: ['$items.price', '$items.quantity'] }, units: '$items.quantity' } }
    ]
}

const sums = { amount: { $sum: '$amount' }, units: { $sum: '$units' } }
// Groups lines, counting each order once, biggest first
const groupBy = key => [
    { $group: { _id: key, ...sums, orders: { $addToSet: '$_id' } } },
    { $project: { _id: 0, key: '$_id', amount: 1, units: 1, orders: { $size: '$orders' } } },
    { $sort: { amount: -1, key: 1 } }
]
const totalStages = [
    { $group: { _id: '$_id', user: { $first: '$user' }, ...sums } },
    { $group: { _id: null, revenue: { $sum: '$amount' }, units: { $sum: '$units' }, orders: { $sum: 1 }, users: { $addToSet: '$user' } } },
    { $project: { _id: 0, revenue: 1, units: 1, orders: 1, customers: { $size: '$users' } } }
]
const NOTHING = { revenue: 0, units: 0, orders: 0, customers: 0 }

exports.getSales = async (req, res) => {
    const { query } = req
    const from = dateOf(query.from), to = dateOf(query.to)

    const [result] = await Order.aggregate([...await linesBetween(query, from, to), {
        $facet: {
            totals: totalStages,
            days: groupBy({ $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: timezoneOf(query.timezone) } }),
            cities: groupBy({ $cond: [{ $in: [{ $ifNull: ['$city', ''] }, ['']] }, NO_CITY, '$city'] }),
            byProduct: [{ $group: { _id: '$items.product', ...sums } }],
            products: groupBy('$items.name'),
            customers: [...groupBy('$user'), { $limit: CUSTOMERS_SHOWN }],
            lines: [{ $sort: { createdAt: -1, _id: 1 } }, { $limit: count(query.lines, 10) }],
            lineCount: [{ $count: 'count' }]
        }
    }])

    // The same length of time just before, for the change
    let previous = null
    if (text(query.compare) && from && to) {
        const [before] = await Order.aggregate([...await linesBetween(query, new Date(from - (to - from)), from), ...totalStages])
        previous = before || NOTHING
    }

    const ids = [...result.customers.map(c => c.key), ...result.lines.map(line => line.user)]
    const [users, products, first] = await Promise.all([
        User.find({ _id: { $in: ids } }, 'name email').lean(),
        Product.find({}, 'category').lean(),
        Order.findOne({}, 'createdAt').sort({ createdAt: 1 }).lean()
    ])
    const userOf = new Map(users.map(u => [String(u._id), u]))
    const categoryOf = new Map(products.map(p => [String(p._id), p.category]))

    const categories = new Map()
    for (const row of result.byProduct) {
        const key = categoryOf.get(String(row._id)) || REMOVED
        const found = categories.get(key) || { key, amount: 0, units: 0 }
        found.amount += row.amount
        found.units += row.units
        categories.set(key, found)
    }

    res.json({
        first: first?.createdAt || null,
        totals: result.totals[0] || NOTHING,
        previous,
        days: result.days,
        categories: [...categories.values()].sort((a, b) => b.amount - a.amount),
        cities: result.cities,
        products: result.products,
        customers: result.customers.map(c => ({ ...c, key: userOf.get(String(c.key))?.email || 'Deleted user' })),
        lines: result.lines.map(line => ({
            id: `${line._id}-${line.items._id}`, order: String(line._id).slice(-6), date: line.createdAt,
            customer: userOf.get(String(line.user))?.name || 'Deleted user', city: line.city || NO_CITY,
            product: line.items.name, pack: line.items.pack, quantity: line.items.quantity, amount: line.amount, status: line.status
        })),
        lineCount: result.lineCount[0]?.count || 0
    })
}
