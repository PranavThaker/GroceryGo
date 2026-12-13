const express = require('express')
const router = express.Router()
const { requireAdmin } = require('../middleware/auth')
const { getAllUsers, getAllProducts, getAllOrders } = require('../controllers/adminController')

// Apply admin check to all admin routes
router.use(requireAdmin)

router.get('/users', getAllUsers)
router.get('/products', getAllProducts)
router.get('/orders', getAllOrders)

module.exports = router
