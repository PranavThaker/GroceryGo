const express = require('express')
const router = express.Router()
const { requireAdmin } = require('../middleware/auth')
const { getWarehouses, getSummary, createWarehouse, deleteWarehouse } = require('../controllers/warehouseController')

router.get('/', getWarehouses)

router.get('/summary', requireAdmin, getSummary)
router.post('/', requireAdmin, createWarehouse)
router.delete('/:id', requireAdmin, deleteWarehouse)

module.exports = router
