const User = require('../models/userModel')
const bcrypt = require('bcrypt')
const HttpError = require('../utils/httpError')
const { saveImage, removeImage } = require('./uploadController')

// Rejects objects such as {"$ne": null} that would otherwise reach the database query
const areStrings = (...values) => values.every(value => typeof value === 'string' && value.trim())

exports.signup = async (req, res) => {
    const { name, email, password } = req.body
    if (!areStrings(name, email, password)) {
        throw new HttpError(400, 'Name, email and password are required')
    }
    if (await User.findOne({ email })) {
        throw new HttpError(409, 'User already exists')
    }
    const hashPassword = await bcrypt.hash(password, 10)
    const user = await User.create({ name, email, password: hashPassword })
    res.status(201).json({ message: 'User created successfully', user })
}

exports.login = async (req, res) => {
    const { email, password } = req.body
    if (!areStrings(email, password)) {
        throw new HttpError(400, 'Email and password are required')
    }
    const user = await User.findOne({ email })
    if (!user || !(await bcrypt.compare(password, user.password))) {
        throw new HttpError(401, 'Invalid email or password')
    }
    // New session ID at login, to prevent session fixation
    await new Promise((resolve, reject) =>
        req.session.regenerate(error => error ? reject(error) : resolve()))
    req.session.user = { _id: user._id }
    res.json({ message: "Login Successful", user })
}

exports.logout = (req, res, next) => {
    req.session.destroy(error => {
        if (error) return next(error)
        res.clearCookie('connect.sid')
        res.json({ message: "Logged Out Successfully" })
    })
}

exports.checkSession = (req, res) => {
    res.json({ user: req.user })
}

const setPhoto = async (user, photo) => {
    const updated = await User.findByIdAndUpdate(user._id, photo ? { photo } : { $unset: { photo: 1 } }, { new: true })
    await removeImage(user.photo)
    return updated
}

exports.uploadPhoto = async (req, res) => {
    const user = await setPhoto(req.user, await saveImage(req.body))
    res.json({ message: 'Profile photo saved', user })
}

exports.removePhoto = async (req, res) => {
    const user = await setPhoto(req.user)
    res.json({ message: 'Profile photo removed', user })
}

exports.updateProfile = async (req, res) => {
    const { name, email, phone } = req.body
    const user = await User.findByIdAndUpdate(
        req.user._id,
        { name, email, phone },
        { new: true, runValidators: true }
    )
    res.json({ message: 'Profile updated successfully', user })
}
