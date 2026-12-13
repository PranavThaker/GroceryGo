const FIELDS = ['label', 'name', 'phone', 'line1', 'line2', 'landmark', 'city', 'state', 'pincode']

// Only these fields may be set by a request
const addressFields = body => Object.fromEntries(FIELDS.filter(key => body[key] !== undefined).map(key => [key, body[key]]))

// One line, in the order a delivery label uses
const formatAddress = a => [a.name, a.line1, a.line2, a.landmark && `Near ${a.landmark}`, `${a.city}, ${a.state} ${a.pincode}`]
    .filter(Boolean).join(', ')

module.exports = { addressFields, formatAddress }
