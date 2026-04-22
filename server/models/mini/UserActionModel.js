const pool = require('../../db/mysqlPool');

class UserActionModel {
    /**
     * 创建或更新 点赞/收藏 记录 (核心)
     */
    static async saveOrUpdate(user_id, topic_id, data) {
        //  加了安全判断，防止 user_id 为空导致 SQL 报错
        if (!user_id || !topic_id) {
            throw new Error("user_id 和 topic_id 不能为空");
        }

        const fields = Object.keys(data);
        const values = Object.values(data);

        // 👇 修复 SQL 拼接，确保参数数量正确
        const sql = `
            INSERT INTO user_topic_action (user_id, topic_id, ${fields.join(', ')})
            VALUES (?, ?, ${fields.map(() => '?').join(', ')})
            ON DUPLICATE KEY UPDATE ${fields.map(f => `${f} = ?`).join(', ')}
        `;

        const params = [user_id, topic_id, ...values, ...values];

        const [result] = await pool.query(sql, params);
        return result.affectedRows > 0;
    }

    /**
     * 查询当前用户对文章的 点赞/收藏 状态
     */
    static async findAction(user_id, topic_id) {
        if (!user_id || !topic_id) return null;

        const [rows] = await pool.query(
            'SELECT * FROM user_topic_action WHERE user_id = ? AND topic_id = ?',
            [user_id, topic_id]
        );
        return rows[0] || null;
    }

    /**
     * 获取用户的所有点赞文章ID
     */
    static async getUserLikeList(user_id) {
        if (!user_id) return [];
        
        const [rows] = await pool.query(
            'SELECT topic_id FROM user_topic_action WHERE user_id = ? AND is_like = 1',
            [user_id]
        );
        return rows.map(item => item.topic_id);
    }

    /**
     * 获取用户的所有收藏文章ID
     */
    static async getUserCollectList(user_id) {
        if (!user_id) return [];
        
        const [rows] = await pool.query(
            'SELECT topic_id FROM user_topic_action WHERE user_id = ? AND is_collect = 1',
            [user_id]
        );
        return rows.map(item => item.topic_id);
    }

    /**
     * 条件查询（通用）
     */
    static async find(where = {}) {
        let sql = 'SELECT * FROM user_topic_action';
        let params = [];

        const keys = Object.keys(where);
        if (keys.length) {
            const whereClause = keys.map(k => `${k} = ?`).join(' AND ');
            sql += ' WHERE ' + whereClause;
            params = Object.values(where);
        }

        const [rows] = await pool.query(sql, params);
        return rows;
    }

    /**
     * 根据ID删除记录
     */
    static async deleteById(id) {
        const [result] = await pool.query(
            'DELETE FROM user_topic_action WHERE id = ?',
            [id]
        );
        return result.affectedRows > 0;
    }
}

module.exports = UserActionModel;