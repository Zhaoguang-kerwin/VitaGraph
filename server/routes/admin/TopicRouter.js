var express = require('express');
const TopicController = require('../../controllers/admin/TopicController');
var TopicRouter = express.Router();

// 图片上传
const multer = require('multer')
const upload = multer({ dest: 'public/topicuploads/' })

// 专题相关接口
TopicRouter.post('/topic/add', upload.single('file'), TopicController.add);
TopicRouter.get('/topic/list', TopicController.getList);
TopicRouter.get('/topic/detail/:id', TopicController.getDetail);

// 修改
TopicRouter.put('/topic/list/:id', upload.single('file'), TopicController.putList);

// 状态切换
TopicRouter.put('/topic/switch', TopicController.putStatus);
// 删除
TopicRouter.delete('/topic/list/:id', TopicController.deleteList);

module.exports = TopicRouter;