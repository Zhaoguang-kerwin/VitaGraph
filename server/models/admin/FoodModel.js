const pool = require('../../db/mysqlPool');

class FoodModel {
    static async create(foodData) {
        const {
            name, category = 0, calorie = 0, protein = 0, carb = 0, fat = 0,
            fiber = 0, vitamin_c = 0, calcium = 0, iron = 0, potassium = 0,
            suggest = '', img = '', status = 1, author
        } = foodData;

        const [result] = await pool.query(
            `INSERT INTO foods
    (name, category, calorie, protein, carb, fat, fiber, vitamin_c, calcium, iron, potassium, suggest, img, status, author)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [name, category, calorie, protein, carb, fat, fiber, vitamin_c, calcium, iron, potassium, suggest, img, status, author]
        );
        return result.insertId;
    }

    static async findById(id) {
        const [rows] = await pool.query('SELECT * FROM foods WHERE id = ?', [id]);
        return rows[0] || null;
    }

    static async findAll() {
        const [rows] = await pool.query('SELECT * FROM foods');
        return rows;
    }

    // 🔥 正常、干净、通用的查询！
    static async find(where = {}, fields = ['*']) {
        let selectFields = Array.isArray(fields) ? fields.join(', ') : fields;
        let sql = `SELECT ${selectFields} FROM foods`;
        let params = [];
        const keys = Object.keys(where);

        if (keys.length) {
            let conditions = keys.map(k => `${k} = ?`);
            sql += " WHERE " + conditions.join(" AND ");
            params = Object.values(where);
        }

        const [rows] = await pool.query(sql, params);
        return rows;
    }

    static async updateOne(query, data) {
        let id = query.id || query._id;
        return this.updateById(id, data);
    }

    static async deleteOne(query) {
        let id = query.id || query._id;
        return this.deleteById(id);
    }

    static async updateById(id, updates) {
        const fields = Object.keys(updates);
        const values = Object.values(updates);
        const setClause = fields.map(f => `${f} = ?`).join(', ');
        const [result] = await pool.query(`UPDATE foods SET ${setClause} WHERE id = ?`, [...values, id]);
        return result.affectedRows > 0;
    }

    static async deleteById(id) {
        const [result] = await pool.query('DELETE FROM foods WHERE id = ?', [id]);
        return result.affectedRows > 0;
    }
}

module.exports = FoodModel;