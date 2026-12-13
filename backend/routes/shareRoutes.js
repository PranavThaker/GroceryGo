const express = require('express')
const router = express.Router()
const { requireAuth } = require('../middleware/auth')
const { createShare, getShare, acceptShare } = require('../controllers/shareController')

router.use(requireAuth)

router.post('/', createShare)
router.get('/:token', getShare)
router.post('/:token/accept', acceptShare)

module.exports = router
