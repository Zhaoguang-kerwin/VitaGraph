const CategoryModel = require("../../models/admin/CategoryModel")

const CategoryService = {
    // 新增分类
    add: async ({ name, sort, isShow, img }) => {
        return CategoryModel.create({
            name, sort, isShow, img
        })
    },
    // 获取分类列表
    getList: async () => {
        return CategoryModel.findAll()
    },
    // 修改分类
    putList: async (updateData) => {
        const { id, ...data } = updateData
        return CategoryModel.updateOne({ id }, data)
    },
    // 切换显示状态
    putStatus: async ({ id, is_show }) => {
        return CategoryModel.updateOne({ id }, {
            is_show
        })
    },
    // 删除分类
    deleteList: async ({ id }) => {
        return CategoryModel.deleteById(id)
    }
}
module.exports = CategoryService