const mysql2 = require('mysql2');

function getDBConfig() {
  // 优先读取环境变量，本地开发用默认值
  return {
    host: process.env.DB_HOST || '127.0.0.1',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: process.env.DB_NAME || 'user',
    connectionLimit: 1 // 创建一个连接池 也可以创建多个
  }
}

const config = getDBConfig()
const promisePool = mysql2.createPool(config).promise()

module.exports = promisePool
