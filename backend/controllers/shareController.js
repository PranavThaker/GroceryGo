const crypto = require('crypto')
const Cart = require('../models/cartModel')
const Product = require('../models/productModel')
const Share = require('../models/shareModel')
const HttpError = require('../utils/httpError')
const { findPack } = require('../utils/packs')
const { findWarehouse, stockOf } = require('../utils/inventory')
const { addressFields } = require('../utils/address')
const { findAddress, addAddress } = require('./addressController')
const { addItem } = require('./cartController')

const LIFETIME_DAYS = 7

const findShare = async token => {
    const share = await Share.findOne({ token, expiresAt: { $gt: new Date() } }).populate('owner', 'name')
    if (!share) throw new HttpError(404, 'This link has expired or does not exist')
    return share
}

// The shared cart lines that can still be bought, at today's price and stock
const linesOf = async (share, warehouse) => {
    const lines = []
    for (const item of share.items) {
        const product = await Product.findById(item.product)
        const pack = product && findPack(product, item.pack)
        if (pack) lines.push({ product, pack, stock: await stockOf(product, pack, warehouse), quantity: item.quantity })
    }
    return lines
}

exports.createShare = async (req, res) => {
    const { type, addressId } = req.body
    const data = {
        token: crypto.randomBytes(16).toString('hex'),
        owner: req.user._id,
        type,
        expiresAt: new Date(Date.now() + LIFETIME_DAYS * 24 * 60 * 60 * 1000)
    }

    if (type === 'address') {
        const address = findAddress(req.user, addressId)
        data.addressId = address._id
        data.address = addressFields(address.toObject())
    } else if (type === 'cart') {
        const cart = await Cart.findOne({ user: req.user._id })
        if (!cart?.items.length) throw new HttpError(400, 'Your cart is empty')
        data.items = cart.items.map(({ product, pack, quantity }) => ({ product, pack, quantity }))
    } else {
        throw new HttpError(400, 'Choose a cart or an address to share')
    }

    const share = await Share.create(data)
    res.status(201).json({ token: share.token, expiresAt: share.expiresAt })
}

exports.getShare = async (req, res) => {
    const share = await findShare(req.params.token)
    const result = {
        type: share.type,
        sharedBy: share.owner?.name?.split(' ')[0] || 'A customer',
        expiresAt: share.expiresAt
    }
    if (share.type === 'address') {
        result.address = share.address
    } else {
        result.items = (await linesOf(share, await findWarehouse(req.query.warehouse))).map(({ product, pack, stock, quantity }) => ({
            productId: product._id,
            name: product.name,
            image: product.images[0] || product.image,
            category: product.category,
            pack: pack.label,
            price: pack.price,
            stock,
            quantity
        }))
    }
    res.json(result)
}

// Copies what was shared into the signed-in customer's own cart or address book
exports.acceptShare = async (req, res) => {
    const share = await findShare(req.params.token)

    if (share.type === 'address') {
        const fields = addressFields(share.address.toObject())
        const known = req.user.addresses.some(address =>
            Object.entries(fields).every(([key, value]) => key === 'label' || address[key] === value))
        if (!known) await addAddress(req.user, { ...fields, label: 'Other' })
        return res.json({ message: known ? 'You already have this address' : 'Address saved', addresses: req.user.addresses })
    }

    let added = 0
    let skipped = share.items.length
    for (const { product, pack, stock, quantity } of await linesOf(share, await findWarehouse(req.body.warehouse))) {
        if (stock < 1) continue
        const key = pack.label === findPack(product, '').label ? '' : pack.label
        await addItem(req.user._id, product._id, key, Math.min(quantity, stock))
        added++
        skipped--
    }
    if (!added) throw new HttpError(409, 'None of these products are available now')
    res.json({ message: skipped ? `Added to your cart. ${skipped} unavailable and left out` : 'Added to your cart' })
}
