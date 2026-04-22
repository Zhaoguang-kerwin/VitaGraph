const pool = require('../../db/mysqlPool');

class CommentModel {
    /**
     * 发布评论
     * @param {number} user_id - 用户ID
     * @param {number} topic_id - 文章ID
     * @param {string} username - 用户名
     * @param {string} avatar - 头像
     * @param {string} content - 评论内容
     */
    static async create(user_id, topic_id, username, avatar, content) {
        if (!user_id || !topic_id || !content) {
            throw new Error("参数不完整");
        }

        const sql = `
            INSERT INTO topic_comment (user_id, topic_id, username, avatar, content)
            VALUES (?, ?, ?, ?, ?)
        `;

        const [result] = await pool.query(sql, [
            user_id,
            topic_id,
            username,
            avatar,
            content
        ]);

        return result.affectedRows > 0;
    }

    /**
     * 根据文章ID获取评论列表（按时间倒序）
     */
    static async getListByTopicId(topic_id) {
        if (!topic_id) return [];

        const sql = `
            SELECT * FROM topic_comment
            WHERE topic_id = ?
            ORDER BY create_time DESC
        `;

        const [rows] = await pool.query(sql, [topic_id]);
        return rows;
    }

    /**
     * 根据评论ID删除评论
     */
    static async deleteById(id) {
        const [result] = await pool.query(
            'DELETE FROM topic_comment WHERE id = ?',
            [id]
        );
        return result.affectedRows > 0;
    }

    /**
     * 获取某篇文章的评论总数
     */
    static async getCountByTopicId(topic_id) {
        const [rows] = await pool.query(
            'SELECT COUNT(*) AS count FROM topic_comment WHERE topic_id = ?',
            [topic_id]
        );
        return rows[0]?.count || 0;
    }

    /**
     * 根据ID查询单条评论
     */
    static async findById(id) {
        const [rows] = await pool.query(
            'SELECT * FROM topic_comment WHERE id = ?',
            [id]
        );
        return rows[0] || null;
    }
}

module.exports = CommentModel;