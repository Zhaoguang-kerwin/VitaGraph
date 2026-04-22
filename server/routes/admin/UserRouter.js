var express = require('express');
const UserController = require('../../controllers/admin/UserController');
var UserRouter = express.Router();
// 图片上传
const multer = require('multer')
const upload = multer({ dest: 'public/avataruploads/' })


UserRouter.post('/user/login', UserController.login);
UserRouter.post('/user/upload', upload.single('file'), UserController.upload)
UserRouter.post('/user/add', upload.single('file'), UserController.add)
UserRouter.get('/user/list', UserController.getList)
UserRouter.get('/user/list/:id', UserController.getList)
UserRouter.put('/user/list/:id', UserController.putList)
UserRouter.delete('/user/list/:id', UserController.deleteList)

module.exports = UserRouter;
