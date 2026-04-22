const pool = require('../../db/mysqlPool');

class RecommendModel {
    /**
     * 创建推荐
     */
    static async create(recommendData) {
        const { title, img, calorie, suggest, description, isShow = 1 } = recommendData;
        const [result] = await pool.query(
            `INSERT INTO recommend (title, img, calorie, suggest, description, is_show)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [title, img, calorie, suggest, description, isShow]
        );
        return result.insertId;
    }

    /**
     * 根据 ID 查找推荐
     */
    static async findById(id) {
        const [rows] = await pool.query('SELECT * FROM recommend WHERE id = ?', [id]);
        return rows[0] || null;
    }

    /**
     * 查找所有推荐
     */
    static async findAll() {
        const [rows] = await pool.query('SELECT * FROM recommend');
        return rows;
    }

    /**
     * 通用条件查询 + 支持指定字段（和 FoodModel 完全一致）
     */
    static async find(where = {}, fields = ['*']) {
        let selectFields = Array.isArray(fields) ? fields.join(', ') : fields;
        let sql = `SELECT ${selectFields} FROM recommend`;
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
        let id = query.id || query._id;
        return this.updateById(id, data);
    }

    /**
     * 删除（deleteOne 兼容）
     */
    static async deleteOne(query) {
        let id = query.id || query._id;
        return this.deleteById(id);
    }

    // 根据ID更新
    static async updateById(id, updates) {
        const fields = Object.keys(updates);
        const values = Object.values(updates);
        const setClause = fields.map(f => `${f} = ?`).join(', ');
        const [result] = await pool.query(`UPDATE recommend SET ${setClause} WHERE id = ?`, [...values, id]);
        return result.affectedRows > 0;
    }

    // 根据ID删除
    static async deleteById(id) {
        const [result] = await pool.query('DELETE FROM recommend WHERE id = ?', [id]);
        return result.affectedRows > 0;
    }
}

module.exports = RecommendModel;