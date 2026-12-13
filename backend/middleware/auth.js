const User = require('../models/userModel')
const HttpError = require('../utils/httpError')

// The user is read on every request, so role changes and deletions apply at once
const requireAuth = async (req, res, next) => {
    const id = req.session.user?._id
    const user = id && await User.findById(id)
    const outdated = user?.passwordChangedAt > (req.session.user?.since || 0)
    if (!user || outdated) throw new HttpError(401, 'Authentication required')
    req.user = user
    next()
}

const requireAdmin = [requireAuth, (req, res, next) => {
    if (!req.user.isAdmin) throw new HttpError(403, 'Admin access required')
    next()
}]

module.exports = { requireAuth, requireAdmin }
