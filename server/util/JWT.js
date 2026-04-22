const jsonwebtoken = require('jsonwebtoken')
const secret = 'zane'
const JWT = {
    // 生成token的函数
    generate(value, expires) {
        return jsonwebtoken.sign(value, secret, { expiresIn: expires })
    },
    // 验证token的函数
    verify(token) {
        try {
            return jsonwebtoken.verify(token, secret)
        } catch (e) {
            return false
        }
    }
}
module.exports = JWT