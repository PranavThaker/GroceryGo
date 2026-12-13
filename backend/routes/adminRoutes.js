const express = require('express')
const router = express.Router()
const { requireAdmin } = require('../middleware/auth')
const { getAllUsers, getAllProducts, updateOrder } = require('../controllers/adminController')
const { getStats, getOrders, getSales } = require('../controllers/reportController')

// Apply admin check to all admin routes
router.use(requireAdmin)

router.get('/users', getAllUsers)
router.get('/products', getAllProducts)
router.get('/stats', getStats)
router.get('/sales', getSales)
router.get('/orders', getOrders)
router.patch('/orders/:id', updateOrder)

module.exports = router
