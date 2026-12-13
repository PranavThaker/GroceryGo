// What is wrong with a new password, or nothing. bcrypt ignores everything past 72 bytes.
const passwordProblem = password => {
    if (password.length < 8) return 'Password must be at least 8 characters'
    if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return 'Password needs at least one letter and one number'
    if (Buffer.byteLength(password) > 72) return 'Password is too long'
}

module.exports = passwordProblem
