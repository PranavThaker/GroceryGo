const Share = require('../models/shareModel')
const HttpError = require('../utils/httpError')
const { addressFields } = require('../utils/address')

const MAX_ADDRESSES = 10

const findAddress = (user, id) => {
    const address = user.addresses.id(id)
    if (!address) throw new HttpError(404, 'Address not found')
    return address
}

const addAddress = async (user, fields) => {
    if (user.addresses.length >= MAX_ADDRESSES) {
        throw new HttpError(400, `You can save up to ${MAX_ADDRESSES} addresses`)
    }
    user.addresses.push(fields)
    await user.save()
    return user.addresses[user.addresses.length - 1]
}

exports.createAddress = async (req, res) => {
    const address = await addAddress(req.user, addressFields(req.body))
    res.status(201).json({ message: 'Address saved', address, addresses: req.user.addresses })
}

exports.updateAddress = async (req, res) => {
    const address = findAddress(req.user, req.params.id)
    address.set(addressFields(req.body))
    await req.user.save()
    res.json({ message: 'Address saved', address, addresses: req.user.addresses })
}

exports.deleteAddress = async (req, res) => {
    findAddress(req.user, req.params.id).deleteOne()
    await req.user.save()
    await Share.deleteMany({ owner: req.user._id, addressId: req.params.id })
    res.json({ message: 'Address deleted', addresses: req.user.addresses })
}

exports.findAddress = findAddress
exports.addAddress = addAddress
