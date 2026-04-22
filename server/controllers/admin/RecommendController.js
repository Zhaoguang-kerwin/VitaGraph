const RecommendService = require('../../services/admin/RecommendService')
const JWT = require('../../util/JWT')
const RecommendController = {
    add: async (req, res) => {
        console.log(req.body);

        const { title, calorie, suggest, description, isShow } = req.body
        const img = req.file ? `/recommenduploads/${req.file.filename}` : ''
        await RecommendService.add({ title, calorie, suggest, description, isShow, img })
        res.send({
            ActionType: 'OK',
            Message: '请求成功'
        })
    },
    getList: async (req, res) => {
        const result = await RecommendService.getList()
        res.send({
            ActionType: 'OK',
            Message: '请求成功',
            data: result
        })
    },
    putStatus: async (req, res) => {
        await RecommendService.putStatus({ ...req.body })
        res.send({
            ActionType: 'OK',
            Message: '请求成功'
        })
    },
    // 👇 只改了这里！！！
    putList: async (req, res) => {
        let updateData = {
            ...req.body,
            id: req.params.id
        };

        // 如果上传了新图片，自动更新图片
        if (req.file) {
            updateData.img = `/recommenduploads/${req.file.filename}`;
        }

        await RecommendService.putList(updateData);
        res.send({
            ActionType: 'OK',
            Message: '请求成功'
        });
    },
    deleteList: async (req, res) => {
        await RecommendService.deleteList({ id: req.params.id })
        res.send({
            ActionType: 'OK',
            Message: '请求成功'
        })
    }
}
module.exports = RecommendController