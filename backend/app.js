const { MONGO_URI, SESSION_SECRET, CLIENT_ORIGIN, isProduction } = require('./config/env')
const express = require('express')
const cors = require('cors')
const session = require('express-session')
const MongoStore = require('connect-mongo')
const { notFound, errorHandler } = require('./middleware/errorHandler')

const app = express()

// Needed for secure cookies behind a hosting proxy
if (isProduction) app.set('trust proxy', 1)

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

app.use('/api/auth', require('./routes/authRoutes'))
app.use('/api/products', require('./routes/productRoutes'))
app.use('/api/cart', require('./routes/cartRoutes'))
app.use('/api/admin', require('./routes/adminRoutes'))
app.use('/api/misc', require('./routes/miscRoutes'))

app.use(notFound)
app.use(errorHandler)

module.exports = app
