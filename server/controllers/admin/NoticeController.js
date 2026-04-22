const NoticeService = require('../../services/admin/NoticeService')
const JWT = require('../../util/JWT')
const NoticeController = {
    add: async (req, res) => {
        const { title, subTitle, content, isShow } = req.body
        const img = req.file ? `/noticeuploads/${req.file.filename}` : ''
        await NoticeService.add({ title, subTitle, content, img, isShow })
        res.send({
            ActionType: 'OK',
            Message: '请求成功'
        })

    },
    getList: async (req, res) => {
        const result = await NoticeService.getList()
        res.send({
            ActionType: 'OK',
            Message: '请求成功',
            data: result
        })
    },
    putStatus: async (req, res) => {
        await NoticeService.putStatus({ ...req.body })
        res.send({
            ActionType: 'OK',
            Message: '请求成功'
        })
    },
    //  只改了这里
    putList: async (req, res) => {
        let updateData = {
            ...req.body,
            id: req.params.id
        };

        // 如果有新图片 → 更新图片
        if (req.file) {
            updateData.img = `/noticeuploads/${req.file.filename}`;
        }

        await NoticeService.putList(updateData);
        res.send({
            ActionType: 'OK',
            Message: '请求成功'
        });
    },
    deleteList: async (req, res) => {
        await NoticeService.deleteList({ id: req.params.id })
        res.send({
            ActionType: 'OK',
            Message: '请求成功'
        })
    }
}
module.exports = NoticeController