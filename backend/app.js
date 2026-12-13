const { MONGO_URI, SESSION_SECRET, CLIENT_ORIGIN, isProduction } = require('./config/env')
const express = require('express')
const fs = require('fs')
const path = require('path')
const cors = require('cors')
const session = require('express-session')
const { MongoStore } = require('connect-mongo')
const { notFound, errorHandler } = require('./middleware/errorHandler')

const app = express()

// Needed for secure cookies behind a hosting proxy
if (isProduction) app.set('trust proxy', 1)

// The built frontend, when there is one. It comes before sessions, so files cost no database reads.
const SITE = path.join(__dirname, '..', 'frontend', 'build')
if (fs.existsSync(SITE)) {
    app.use(express.static(SITE))
    // Pages such as /products/123 exist only in the browser, so they all get index.html
    app.use((req, res, next) => {
        const page = req.method === 'GET' && !/^\/(api|uploads)(\/|$)/.test(req.path) && !path.extname(req.path)
        if (!page) return next()
        res.sendFile(path.join(SITE, 'index.html'))
    })
}

app.use(cors({
    origin: CLIENT_ORIGIN,
    credentials: true
}))
app.use(express.json())
// Requests without a body get an empty object, so controllers can destructure it
app.use((req, res, next) => {
    req.body ??= {}
    next()
})
app.use(session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: MONGO_URI }),
    cookie: {
        secure: isProduction,
        sameSite: 'lax',
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}))

// Product photos added by the admin
app.use('/uploads', express.static(require('./controllers/uploadController').UPLOAD_DIR, {
    setHeaders: res => res.set('X-Content-Type-Options', 'nosniff')
}))

app.use('/api/auth', require('./routes/authRoutes'))
app.use('/api/products', require('./routes/productRoutes'))
app.use('/api/cart', require('./routes/cartRoutes'))
app.use('/api/orders', require('./routes/orderRoutes'))
app.use('/api/addresses', require('./routes/addressRoutes'))
app.use('/api/shares', require('./routes/shareRoutes'))
app.use('/api/warehouses', require('./routes/warehouseRoutes'))
app.use('/api/admin', require('./routes/adminRoutes'))
app.use('/api/misc', require('./routes/miscRoutes'))

app.use(notFound)
app.use(errorHandler)

module.exports = app
