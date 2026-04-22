const pool = require('../../db/mysqlPool');

class TopicModel {
    /**
     * 创建专题
     */
    static async create(topicData) {
        const { title, cover_img, type, content, status = 1 } = topicData;
        const [result] = await pool.query(
            `INSERT INTO health_topic (title, cover_img, type, content, status, view_count, is_collect)
            VALUES (?, ?, ?, ?, ?, 0, 0)`,
            [title, cover_img, type, content, status]
        );
        return result.insertId;
    }

    /**
     * 根据 ID 查找专题
     */
    static async findById(id) {
        const [rows] = await pool.query('SELECT * FROM health_topic WHERE id = ?', [id]);
        return rows[0] || null;
    }

    static async findByIds(ids) {
        if (!ids || ids.length === 0) return [];
        const placeholders = ids.map(() => '?').join(',');
        const [rows] = await pool.query(
            `SELECT * FROM health_topic WHERE id IN (${placeholders})`,
            ids
        );
        return rows;
    }

    /**
     * 查找所有专题
     */
    static async findAll() {
        const [rows] = await pool.query('SELECT * FROM health_topic');
        return rows;
    }

    /**
     * 通用条件查询 + 支持指定字段
     */
    static async find(where = {}, fields = ['*']) {
        let selectFields = Array.isArray(fields) ? fields.join(', ') : fields;
        let sql = `SELECT ${selectFields} FROM health_topic`;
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
        const [result] = await pool.query(`UPDATE health_topic SET ${setClause} WHERE id = ?`, [...values, id]);
        return result.affectedRows > 0;
    }

    // 根据ID删除
    static async deleteById(id) {
        const [result] = await pool.query('DELETE FROM health_topic WHERE id = ?', [id]);
        return result.affectedRows > 0;
    }

    // 手动增加浏览量
    static async incrementViewCount(id) {
        const [result] = await pool.query(
            'UPDATE health_topic SET view_count = view_count + 1 WHERE id = ?',
            [id]
        );
        return result.affectedRows > 0;
    }
}

module.exports = TopicModel;