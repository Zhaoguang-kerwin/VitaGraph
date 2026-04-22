const mysql2 = require('mysql2')
function getDBConfig() {
    return {
        host: '127.0.0.1',
        port: 3306,
        user: 'root',
        password: "",
        database: 'user',
        connectionLimit: 1 //创建一个连接池 也可以创建多个
    }
}
const config = getDBConfig()
const promisePool = mysql2.createPool(config).promise()
module.exports = promisePool