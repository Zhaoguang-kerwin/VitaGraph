var express = require('express');
const NoticeController = require('../../controllers/admin/NoticeController');
var NoticeRouter = express.Router();

// 图片上传
const multer = require('multer')
const upload = multer({ dest: 'public/noticeuploads/' })

NoticeRouter.post('/notice/add', upload.single('file'), NoticeController.add)
NoticeRouter.get('/notice/list', NoticeController.getList)

NoticeRouter.put('/notice/list/:id', upload.single('file'), NoticeController.putList)

NoticeRouter.put('/notice/switch', NoticeController.putStatus);
NoticeRouter.delete('/notice/list/:id', NoticeController.deleteList)

module.exports = NoticeRouter;