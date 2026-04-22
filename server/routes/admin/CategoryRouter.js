var express = require('express');
const CategoryController = require('../../controllers/admin/CategoryController');
var CategoryRouter = express.Router();

const multer = require('multer')
const upload = multer({ dest: 'public/categoryuploads/' })

// 新增分类
CategoryRouter.post('/category/add', upload.single('file'), CategoryController.add)
// 查询分类列表
CategoryRouter.get('/category/list', CategoryController.getList)
// 修改分类（支持传图片）
CategoryRouter.put('/category/list/:id', upload.single('file'), CategoryController.putList)
// 状态切换（显示/隐藏）
CategoryRouter.put('/category/switch', CategoryController.putStatus);
// 删除分类
CategoryRouter.delete('/category/list/:id', CategoryController.deleteList)

module.exports = CategoryRouter;