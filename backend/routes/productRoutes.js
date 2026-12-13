const express = require('express')
const router = express.Router()
const { requireAdmin } = require('../middleware/auth')
const { getAllProducts, getProduct, createProduct, updateProduct, deleteProduct } = require('../controllers/productController')

router.get('/', getAllProducts)
router.get('/:id', getProduct)

// Admin-only routes
router.post('/', requireAdmin, createProduct)
router.put('/:id', requireAdmin, updateProduct)
router.delete('/:id', requireAdmin, deleteProduct)

module.exports = router
