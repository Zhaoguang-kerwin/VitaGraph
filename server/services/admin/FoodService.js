const FoodModel = require("../../models/admin/FoodModel")

const FoodServices = {
    // 添加食品：正常查 name 重名
    add: async ({ name, category, calorie, protein, carb, fat, fiber, vitamin_c, calcium, iron, potassium, suggest, img, status, author }) => {
        const exists = await FoodModel.find({ name })
        if (exists.length > 0) {
            throw new Error('该食品已存在')
        }
        return FoodModel.create({
            name, category, calorie, protein, carb, fat, fiber, vitamin_c, calcium, iron, potassium, suggest, img, status, author
        })
    },

    // 查询：支持 id + category 正常查询
    getList: async ({ id, category }) => {
        let where = {}
        if (id) where.id = id
        if (category) where.category = category

        return FoodModel.find(where, [
            'id', "name", "category", "calorie", "protein", "carb", "fat",
            "fiber", "vitamin_c", "calcium", "iron", "potassium", "suggest",
            "img", "status", "author"
        ])
    },

    putStatus: async ({ id, status }) => {
        return FoodModel.updateOne({ id }, { status })
    },

    putList: async ({ id, name, category, calorie, protein, carb, fat, fiber, vitamin_c, calcium, iron, potassium, suggest }) => {
        return FoodModel.updateOne({ id }, {
            name, category, calorie, protein, carb, fat, fiber, vitamin_c, calcium, iron, potassium, suggest
        })
    },

    deleteList: async ({ id }) => {
        return FoodModel.deleteById(id)
    }
}

module.exports = FoodServices