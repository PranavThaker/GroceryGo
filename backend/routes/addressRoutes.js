const express = require('express')
const router = express.Router()
const { requireAuth } = require('../middleware/auth')
const { createAddress, updateAddress, deleteAddress } = require('../controllers/addressController')

router.use(requireAuth)

router.post('/', createAddress)
router.put('/:id', updateAddress)
router.delete('/:id', deleteAddress)

module.exports = router
