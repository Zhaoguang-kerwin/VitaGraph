const RecommendModel = require("../../models/admin/RecommendModel")

const RecommendService = {
    add: async ({ title, calorie, suggest, description, isShow, img }) => {
        return RecommendModel.create({
            title, calorie, suggest, description, isShow, img
        })
    },
    getList: async () => {
        return RecommendModel.findAll()
    },
    // 只改这里
    putList: async (body) => {
        const { id, ...data } = body
        return RecommendModel.updateOne({ id }, data)
    },
    putStatus: async ({ id, is_show }) => {
        return RecommendModel.updateOne({ id }, {
            is_show
        })
    },
    deleteList: async ({ id }) => {
        return RecommendModel.deleteById(id)
    }
}
module.exports = RecommendService