const HttpError = require('../utils/httpError')

// Every error response has the same shape: { message }
const describe = error => {
    if (error instanceof HttpError) return [error.status, error.message]
    if (error.name === 'ValidationError') {
        const messages = Object.values(error.errors).map(e =>
            e.name === 'CastError' ? `Invalid ${e.path}` : e.message)
        return [400, messages.join(', ')]
    }
    if (error.name === 'CastError') return [400, `Invalid ${error.path}`]
    if (error.code === 11000) return [409, `${Object.keys(error.keyValue || {})[0] || 'Value'} already exists`]
    if (error.type === 'entity.parse.failed') return [400, 'Invalid JSON']
    if (error.type === 'entity.too.large') return [413, 'File is too large (2 MB at most)']
    return [500, 'Something went wrong']
}

exports.notFound = (req, res) => {
    res.status(404).json({ message: 'Not found' })
}

// Express 5 sends errors thrown in async handlers here
exports.errorHandler = (error, req, res, next) => {
    if (res.headersSent) return next(error)
    const [status, message] = describe(error)
    if (status === 500) console.error(`${req.method} ${req.originalUrl}:`, error)
    res.status(status).json({ message })
}
