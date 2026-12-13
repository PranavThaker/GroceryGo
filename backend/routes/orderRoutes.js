const express = require('express')
const router = express.Router()
const { requireAuth } = require('../middleware/auth')
const { placeOrder, getMyOrders, cancelOrder } = require('../controllers/orderController')

router.use(requireAuth)

router.get('/', getMyOrders)
router.post('/', placeOrder)
router.post('/:id/cancel', cancelOrder)

module.exports = router
