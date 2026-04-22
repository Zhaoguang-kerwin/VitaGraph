var express = require('express');
const FoodController = require('../../controllers/admin/FoodController');
var FoodRouter = express.Router();
// 图片上传
const multer = require('multer')
const upload = multer({ dest: 'public/foodimg/' })


FoodRouter.post('/food/add', upload.single('file'), FoodController.add);
FoodRouter.get('/food/list', FoodController.getList);
FoodRouter.put('/food/list/:id', FoodController.putList);
FoodRouter.delete('/food/list/:id', FoodController.deleteList);
FoodRouter.put('/food/switch', FoodController.putStatus);

module.exports = FoodRouter;
