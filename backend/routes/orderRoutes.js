const express = require('express')
const router = express.Router()
const { requireAuth } = require('../middleware/auth')
const { placeOrder, getMyOrders } = require('../controllers/orderController')

router.use(requireAuth)

router.get('/', getMyOrders)
router.post('/', placeOrder)

module.exports = router
