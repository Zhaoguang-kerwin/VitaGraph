const TopicModel = require("../../models/admin/TopicModel")

const TopicService = {
    // 添加专题
    add: async ({ title, type, content, status, cover_img }) => {
        return TopicModel.create({
            title, type, content, status, cover_img
        })
    },
    // 获取列表
    getList: async () => {
        return TopicModel.findAll()
    },
    // 获取详情
    getDetail: async (id) => {
        return TopicModel.findById(id)
    },
    // 支持更新 1个 或 多个字段
    putList: async (body) => {
        const { id, ...data } = body
        // 过滤掉空值，避免把字段更新成 null
        const updateData = {}
        for (let key in data) {
            if (data[key] !== undefined && data[key] !== null) {
                updateData[key] = data[key]
            }
        }
        return TopicModel.updateOne({ id }, updateData)
    },
    // 修改状态
    putStatus: async ({ id, status }) => {
        return TopicModel.updateOne({ id }, { status })
    },
    // 删除
    deleteList: async ({ id }) => {
        return TopicModel.deleteById(id)
    }
}

module.exports = TopicService