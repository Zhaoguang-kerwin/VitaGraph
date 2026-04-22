const pool = require('../../db/mysqlPool');

class UserModel {
    /**
     * 创建用户
     * @param {Object} userData
     */
    static async create(userData) {
        const { username, password, gender = 0, introduction = '', avatar = '', role = 2 } = userData;
        const [result] = await pool.query(
            'INSERT INTO users (username, password, gender, introduction, avatar, role) VALUES (?, ?, ?, ?, ?, ?)',
            [username, password, gender, introduction, avatar, role]
        );
        return result.insertId;
    }

    /**
     * 根据 ID 查找用户
     */
    static async findById(id) {
        const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
        return rows[0] || null;
    }

    /**
     * 查找所有用户
     */
    static async findAll() {
        const [rows] = await pool.query('SELECT * FROM users');
        return rows;
    }

    // ======================================
    // 登录方法（已补齐）
    // ======================================
    static async login({ username, password }) {
        const [rows] = await pool.query(
            'SELECT * FROM users WHERE username = ? AND password = ?',
            [username, password]
        );
        return rows || null;
    }

    /**
     * 通用条件查询（兼容 service 里的 find）
     */
    static async find(where = {}) {
        let sql = `SELECT id, username, password ,role, avatar, introduction, gender FROM users`;
        let params = [];

        const keys = Object.keys(where);
        if (keys.length) {
            let w = keys.map(k => `${k} = ?`).join(" AND ");
            sql += " WHERE " + w;
            params = Object.values(where);
        }

        const [rows] = await pool.query(sql, params);
        return rows;
    }
    /**
     * 根据ID更新（updateOne 兼容）
     */
    static async updateOne(query, data) {
        let id = query._id || query.id;
        return this.updateById(id, data);
    }

    /**
     * 删除（deleteOne 兼容）
     */
    static async deleteOne(query) {
        let id = query._id || query.id;
        return this.deleteById(id);
    }

    // ======================================
    // 原有方法
    // ======================================

    static async updateById(id, updates) {
        const fields = Object.keys(updates);
        const values = Object.values(updates);
        const setClause = fields.map(f => `${f} = ?`).join(', ');
        const [result] = await pool.query(`UPDATE users SET ${setClause} WHERE id = ?`, [...values, id]);
        return result.affectedRows > 0;
    }

    static async deleteById(id) {
        const [result] = await pool.query('DELETE FROM users WHERE id = ?', [id]);
        return result.affectedRows > 0;
    }
}

module.exports = UserModel;