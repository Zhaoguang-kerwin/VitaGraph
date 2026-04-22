const pool = require('../../db/mysqlPool');

class UserModel {
    /**
     * 创建用户（注册）
     */
    static async create(userData) {
        const { username, password, avatar = '/static/default-avatar.png', phone = null } = userData;
        const [result] = await pool.query(
            `INSERT INTO user_info (username, password, avatar, phone)
            VALUES (?, ?, ?, ?)`,
            [username, password, avatar, phone]
        );
        return result.insertId;
    }

    /**
     * 根据 ID 查找用户
     */
    static async findById(id) {
        const [rows] = await pool.query('SELECT * FROM user_info WHERE id = ?', [id]);
        return rows[0] || null;
    }

    /**
     * 根据用户名查找（登录专用）
     */
    static async findByUsername(username) {
        const [rows] = await pool.query('SELECT * FROM user_info WHERE username = ?', [username]);
        return rows[0] || null;
    }

    /**
     * 查找所有用户
     */
    static async findAll() {
        const [rows] = await pool.query('SELECT * FROM user_info');
        return rows;
    }

    /**
     * 通用条件查询
     */
    static async find(where = {}, fields = ['*']) {
        let selectFields = Array.isArray(fields) ? fields.join(', ') : fields;
        let sql = `SELECT ${selectFields} FROM user_info`;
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
     * 根据ID更新（兼容 updateOne）
     */
    static async updateOne(query, data) {
        let id = query.id || query._id;
        return this.updateById(id, data);
    }

    /**
     * 删除用户
     */
    static async deleteOne(query) {
        let id = query.id || query._id;
        return this.deleteById(id);
    }

    /**
     * 根据ID更新信息
     */
    static async updateById(id, updates) {
        const fields = Object.keys(updates);
        const values = Object.values(updates);
        const setClause = fields.map(f => `${f} = ?`).join(', ');
        const [result] = await pool.query(`UPDATE user_info SET ${setClause} WHERE id = ?`, [...values, id]);
        return result.affectedRows > 0;
    }

    /**
     * 根据ID删除
     */
    static async deleteById(id) {
        const [result] = await pool.query('DELETE FROM user_info WHERE id = ?', [id]);
        return result.affectedRows > 0;
    }
}

module.exports = UserModel;