const CarouselModel = require("../../models/admin/CarouselModel")

const CarouselService = {
    add: async ({ title, isShow, img }) => {
        return CarouselModel.create({
            title, isShow, img
        })
    },
    getList: async () => {
        return CarouselModel.findAll()
    },
    putList: async (updateData) => {
        const { id, ...data } = updateData
        return CarouselModel.updateOne({ id }, data)
    },
    putStatus: async ({ id, is_show }) => {
        return CarouselModel.updateOne({ id }, {
            is_show
        })
    },
    deleteList: async ({ id }) => {
        return CarouselModel.deleteById(id)
    }
}
module.exports = CarouselService