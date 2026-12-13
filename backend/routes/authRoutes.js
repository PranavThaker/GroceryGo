const express = require('express')
const { rateLimit } = require('express-rate-limit')
const { requireAuth } = require('../middleware/auth')
const router = express.Router()
const { signup, login, logout, checkSession, updateProfile, changePassword, uploadPhoto, removePhoto } = require('../controllers/authController')

// Limits password guessing: 10 failed attempts per IP in 15 minutes
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many attempts. Please try again in 15 minutes.' }
})

router.post('/signup', authLimiter, signup)
router.post('/login', authLimiter, login)
router.post('/logout', logout)
router.get('/session', requireAuth, checkSession)
router.put('/profile', requireAuth, updateProfile)
router.put('/password', requireAuth, authLimiter, changePassword)
router.put('/photo', requireAuth, express.raw({ type: ['image/png', 'image/jpeg', 'image/webp'], limit: '2mb' }), uploadPhoto)
router.delete('/photo', requireAuth, removePhoto)

module.exports = router
