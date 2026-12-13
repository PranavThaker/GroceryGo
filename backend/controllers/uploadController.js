const crypto = require('crypto')
const fs = require('fs/promises')
const path = require('path')
const HttpError = require('../utils/httpError')

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads')

// The file's first bytes decide its type, not the name or header the browser sent
const typeOf = data => {
    if (data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png'
    if (data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'jpg'
    if (data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP') return 'webp'
}

// Saves the request body as an image and returns its path
const saveImage = async body => {
    const type = Buffer.isBuffer(body) && typeOf(body)
    if (!type) throw new HttpError(400, 'Choose a PNG, JPG or WebP image')

    const file = `${crypto.randomUUID()}.${type}`
    await fs.mkdir(UPLOAD_DIR, { recursive: true })
    await fs.writeFile(path.join(UPLOAD_DIR, file), body)
    return `/uploads/${file}`
}

// Only ever removes a file inside the upload folder; a missing one is fine
const removeImage = async image => {
    if (image) await fs.rm(path.join(UPLOAD_DIR, path.basename(image)), { force: true })
}

const uploadImage = async (req, res) => {
    res.status(201).json({ path: await saveImage(req.body) })
}

module.exports = { uploadImage, saveImage, removeImage, UPLOAD_DIR }
