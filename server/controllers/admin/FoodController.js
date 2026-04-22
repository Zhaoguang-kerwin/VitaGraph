const FoodService = require('../../services/admin/FoodService')
const JWT = require('../../util/JWT')
const FoodController = {
    add: async (req, res) => {
        const token = req.headers['authorization'].split(' ')[1]
        const payload = token ? JWT.verify(token) : ''
        try {
            const { name, category, calorie, protein, carb, fat, fiber, vitamin_c, calcium, iron, potassium, suggest, status } = req.body
            const img = req.file ? `/foodimg/${req.file.filename}` : ''
            await FoodService.add({ 
                name, 
                category: Number(category), 
                calorie: Number(calorie), 
                protein: Number(protein), 
                carb: Number(carb), 
                fat: Number(fat), 
                fiber: Number(fiber), 
                vitamin_c: Number(vitamin_c), 
                calcium: Number(calcium), 
                iron: Number(iron), 
                potassium: Number(potassium), 
                suggest, 
                img, 
                status, 
                author: payload ? payload.username : '' 
            })
            res.send({
                ActionType: 'OK',
                Message: '请求成功'
            })
        } catch (e) {
            res.send({
                Message: e.message,
            })
        }
    },

    // ✅ 这里修复！接收 category 而不是 name
    getList: async (req, res) => {
        // 旧：const name = req.query.name || ""
        const category = req.query.category || "" // 👈 改这里
        const result = await FoodService.getList({
            ...req.params,
            category: category // 👈 改这里
        })
        res.send({
            ActionType: 'OK',
            Message: '请求成功',
            data: result
        })
    },

    putStatus: async (req, res) => {
        await FoodService.putStatus({ ...req.body })
        res.send({
            ActionType: 'OK',
            Message: '请求成功'
        })
    },
    putList: async (req, res) => {
        await FoodService.putList({ ...req.body })
        res.send({
            ActionType: 'OK',
            Message: '请求成功'
        })
    },
    deleteList: async (req, res) => {
        await FoodService.deleteList({ id: req.params.id })
        res.send({
            ActionType: 'OK',
            Message: '请求成功'
        })
    }
}

module.exports = FoodController