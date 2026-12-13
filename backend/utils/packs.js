// A product saved before pack sizes existed counts as one pack, taken from its name, price and stock
const SIZE = /\s*(\d+(?:\.\d+)?\s?(?:kg|g|ml|l|pcs))$/i

const packsOf = product => product.packs?.length
    ? product.packs.map(({ label, price, stock }) => ({ label, price, stock }))
    : [{ label: SIZE.exec(product.name)?.[1] || 'Standard', price: product.price, stock: product.stock }]

// '' means the default (first) pack; returns undefined for a pack that no longer exists
const findPack = (product, label) => {
    const packs = packsOf(product)
    return label ? packs.find(pack => pack.label === label) : packs[0]
}

module.exports = { packsOf, findPack }
