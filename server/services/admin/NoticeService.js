const NoticeModel = require("../../models/admin/NoticeModel")

const NoticeService = {
    add: async ({ title, subTitle, content, img, isShow }) => {
        return NoticeModel.create({
            title, subTitle, content, img, isShow
        })
    },
    getList: async () => {
        const list = await NoticeModel.find({})
        return list.sort((a, b) => new Date(b.create_time) - new Date(a.create_time))
    },
    putList: async (body) => {
        const { id, ...data } = body
        return NoticeModel.updateOne({ id }, data)
    },
    putStatus: async ({ id, is_show }) => {
        return NoticeModel.updateOne({ id }, {
            is_show
        })
    },
    deleteList: async ({ id }) => {
        return NoticeModel.deleteById(id)
    }
}
module.exports = NoticeService