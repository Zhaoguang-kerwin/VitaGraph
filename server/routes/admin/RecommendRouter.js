var express = require('express');
const RecommendController = require('../../controllers/admin/RecommendController');
var RecommendRouter = express.Router();

// 图片上传
const multer = require('multer')
const upload = multer({ dest: 'public/recommenduploads/' })

RecommendRouter.post('/recommend/add', upload.single('file'), RecommendController.add)
RecommendRouter.get('/recommend/list', RecommendController.getList)

RecommendRouter.put('/recommend/list/:id', upload.single('file'), RecommendController.putList)

RecommendRouter.put('/recommend/switch', RecommendController.putStatus);
RecommendRouter.delete('/recommend/list/:id', RecommendController.deleteList)

module.exports = RecommendRouter;