var express = require('express');
const CarouselController = require('../../controllers/admin/CarouselController');
var CarouselRouter = express.Router();

const multer = require('multer')
const upload = multer({ dest: 'public/carouseluploads/' })

// 新增
CarouselRouter.post('/carousel/add', upload.single('file'), CarouselController.add)
// 查询
CarouselRouter.get('/carousel/list', CarouselController.getList)
// 修改（支持传图片）
CarouselRouter.put('/carousel/list/:id', upload.single('file'), CarouselController.putList)
// 状态切换
CarouselRouter.put('/carousel/switch', CarouselController.putStatus);
// 删除
CarouselRouter.delete('/carousel/list/:id', CarouselController.deleteList)

module.exports = CarouselRouter;