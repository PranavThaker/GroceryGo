const Order = require('../models/orderModel')
const Product = require('../models/productModel')
const Review = require('../models/reviewModel')
const HttpError = require('../utils/httpError')

const updateRating = async product => {
    const [result] = await Review.aggregate([
        { $match: { product } },
        { $group: { _id: null, average: { $avg: '$rating' }, count: { $sum: 1 } } }
    ])
    await Product.updateOne({ _id: product }, {
        ratingAverage: result ? Math.round(result.average * 10) / 10 : 0,
        ratingCount: result?.count || 0
    })
}

const findProduct = async id => {
    const product = await Product.findById(id)
    if (!product) throw new HttpError(404, 'Product not found')
    return product
}

// What the signed-in customer may do with this product. Only the average, kept on the product, is public.
exports.getMyRating = async (req, res) => {
    const product = await findProduct(req.params.id)
    const user = req.session.user?._id
    const [ordered, mine] = user ? await Promise.all([
        Order.exists({ user, 'items.product': product._id, status: { $ne: 'Cancelled' } }),
        Review.findOne({ user, product: product._id })
    ]) : []

    res.json({ canReview: !!ordered, mine: mine?.rating || null })
}

// Creates the customer's review, or updates it
exports.saveReview = async (req, res) => {
    const { rating } = req.body
    const product = await findProduct(req.params.id)
    if (!(await Order.exists({ user: req.user._id, 'items.product': product._id, status: { $ne: 'Cancelled' } }))) {
        throw new HttpError(403, 'You can rate a product after you have ordered it')
    }

    await Review.findOneAndUpdate(
        { user: req.user._id, product: product._id },
        { rating },
        { upsert: true, runValidators: true }
    )
    await updateRating(product._id)
    res.json({ message: 'Thank you for rating' })
}
