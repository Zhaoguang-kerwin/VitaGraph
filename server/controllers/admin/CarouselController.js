const CarouselService = require('../../services/admin/CarouselService')
const JWT = require('../../util/JWT')
const CarouselController = {
    add: async (req, res) => {
        const { title, isShow } = req.body
        const img = req.file ? `/carouseluploads/${req.file.filename}` : ''
        console.log(req.file);
        
        await CarouselService.add({ title, isShow, img })
        res.send({
            ActionType: 'OK',
            Message: '请求成功'
        })
    },
    getList: async (req, res) => {
        const result = await CarouselService.getList()
        res.send({
            ActionType: 'OK',
            Message: '请求成功',
            data: result
        })
    },
    putStatus: async (req, res) => {
        await CarouselService.putStatus({ ...req.body })
        res.send({
            ActionType: 'OK',
            Message: '请求成功'
        })
    },
    putList: async (req, res) => {
        console.log(req.body.id);
        // 组装数据：body + 图片（如果有）
        let updateData = {
            ...req.body,
            id: req.params.id  // 确保拿到 id
        };

        // 如果上传了新图片 → 把图片路径加进去
        if (req.file) {
            updateData.img = `/carouseluploads/${req.file.filename}`;
        }

        // 原封不动传给 service
        await CarouselService.putList(updateData);

        res.send({
            ActionType: 'OK',
            Message: '请求成功'
        });
    },
    deleteList: async (req, res) => {
        await CarouselService.deleteList({ id: req.params.id })
        res.send({
            ActionType: 'OK',
            Message: '请求成功'
        })
    }
}
module.exports = CarouselController