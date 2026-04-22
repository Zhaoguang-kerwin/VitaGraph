const CategoryService = require('../../services/admin/CategoryService')
const JWT = require('../../util/JWT')
const CategoryController = {
    // 新增分类
    add: async (req, res) => {
        const { name, sort, isShow } = req.body
        const img = req.file ? `/categoryuploads/${req.file.filename}` : ''

        await CategoryService.add({ name, sort, isShow, img })
        res.send({
            ActionType: 'OK',
            Message: '请求成功'
        })
    },
    // 获取分类列表
    getList: async (req, res) => {
        const result = await CategoryService.getList()
        res.send({
            ActionType: 'OK',
            Message: '请求成功',
            data: result
        })
    },
    // 状态切换
    putStatus: async (req, res) => {
        await CategoryService.putStatus({ ...req.body })
        res.send({
            ActionType: 'OK',
            Message: '请求成功'
        })
    },
    // 修改分类
    putList: async (req, res) => {
        let updateData = {
            ...req.body,
            id: req.params.id
        };

        if (req.file) {
            updateData.img = `/categoryuploads/${req.file.filename}`;
        }

        await CategoryService.putList(updateData);

        res.send({
            ActionType: 'OK',
            Message: '请求成功'
        });
    },
    // 删除分类
    deleteList: async (req, res) => {
        await CategoryService.deleteList({ id: req.params.id })
        res.send({
            ActionType: 'OK',
            Message: '请求成功'
        })
    }
}
module.exports = CategoryController