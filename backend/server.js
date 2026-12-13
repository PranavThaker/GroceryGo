const { PORT } = require('./config/env')
const app = require('./app')
const connectDB = require('./config/db')

// Accept requests only once the database is connected
connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`)
    })
})
