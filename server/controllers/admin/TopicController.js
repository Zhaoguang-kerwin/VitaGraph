const TopicService = require('../../services/admin/TopicService')
const JWT = require('../../util/JWT')
const TopicController = {
    add: async (req, res) => {
        console.log(req.body);

        const { title, type, content, status } = req.body
        const cover_img = req.file ? `/topicuploads/${req.file.filename}` : ''
        await TopicService.add({ title, type, content, status, cover_img })
        res.send({
            ActionType: 'OK',
            Message: '请求成功'
        })
    },
    getList: async (req, res) => {
        const result = await TopicService.getList()
        res.send({
            ActionType: 'OK',
            Message: '请求成功',
            data: result
        })
    },
    // 根据ID获取专题详情
    getDetail: async (req, res) => {
        const result = await TopicService.getDetail(req.params.id)
        res.send({
            ActionType: 'OK',
            Message: '请求成功',
            data: result
        })
    },
    putStatus: async (req, res) => {
        await TopicService.putStatus({ ...req.body })
        res.send({
            ActionType: 'OK',
            Message: '请求成功'
        })
    },
    putList: async (req, res) => {
        let updateData = {
            id: req.params.id || '',
            ...req.body,
        };

        // 如果上传了新图片，自动更新图片
        if (req.file) {
            updateData.cover_img = `/topicuploads/${req.file.filename}`;
        }

        await TopicService.putList(updateData);
        res.send({
            ActionType: 'OK',
            Message: '请求成功'
        });
    },
    deleteList: async (req, res) => {
        await TopicService.deleteList({ id: req.params.id })
        res.send({
            ActionType: 'OK',
            Message: '请求成功'
        })
    }
}

module.exports = TopicController