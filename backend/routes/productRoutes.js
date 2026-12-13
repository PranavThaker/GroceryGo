const express = require('express')
const router = express.Router()
const { requireAuth, requireAdmin } = require('../middleware/auth')
const { getMyRating, saveReview } = require('../controllers/reviewController')
const { uploadImage } = require('../controllers/uploadController')
const { getProductStock, setProductStock } = require('../controllers/warehouseController')
const { getAllProducts, getProduct, createProduct, updateProduct, deleteProduct } = require('../controllers/productController')

router.get('/', getAllProducts)
router.get('/:id', getProduct)

router.get('/:id/review', getMyRating)
router.put('/:id/review', requireAuth, saveReview)

// Admin-only routes
router.get('/:id/stock', requireAdmin, getProductStock)
router.put('/:id/stock', requireAdmin, setProductStock)
router.post('/images', requireAdmin, express.raw({ type: ['image/png', 'image/jpeg', 'image/webp'], limit: '2mb' }), uploadImage)
router.post('/', requireAdmin, createProduct)
router.put('/:id', requireAdmin, updateProduct)
router.delete('/:id', requireAdmin, deleteProduct)

module.exports = router
