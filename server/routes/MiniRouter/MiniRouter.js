var express = require('express');
const NoticeController = require('../../controllers/admin/NoticeController');
const CarouselController = require('../../controllers/admin/CarouselController')
const RecommendController = require('../../controllers/admin/RecommendController')
const CategoryController = require('../../controllers/admin/CategoryController')
const FoodController = require('../../controllers/admin/FoodController')
const TopicController = require('../../controllers/admin/TopicController')
const UserController = require('../../controllers/mini/UserController')
const CommentController = require('../../controllers/mini/CommentController')
const UserActionController = require('../../controllers/mini/UserActionController')

var MiniRouter = express.Router();

const multer = require('multer')
const upload = multer({ dest: 'public/user_infouploads/' })

// 小程序专用：获取公告列表（不需要token）
MiniRouter.get('/notice/list', NoticeController.getList);
MiniRouter.get('/carousel/list', CarouselController.getList)
MiniRouter.get('/recommend/list', RecommendController.getList)
MiniRouter.get('/category/list', CategoryController.getList)
MiniRouter.get('/food/list', FoodController.getList)
MiniRouter.get('/topic/list', TopicController.getList)
MiniRouter.post('/topic/updateView', TopicController.putList)
MiniRouter.get('/topic/getDetail/:id', TopicController.getDetail)

// 新增：点赞 & 收藏 接口
MiniRouter.post('/user/action/like', UserActionController.like)                // 点赞/取消点赞
MiniRouter.post('/user/action/collect', UserActionController.collect)           // 收藏/取消收藏
MiniRouter.get('/user/action/status/:topicId', UserActionController.getStatus)  // 获取当前文章状态
MiniRouter.get('/user/action/likeList', UserActionController.getLikeList)       // 我的喜欢列表
MiniRouter.get('/user/action/collectList', UserActionController.getCollectList) // 我的收藏列表

MiniRouter.post('/comment/add', CommentController.addComment)        // 发布评论
MiniRouter.get('/comment/list/:topicId', CommentController.getList)   // 获取文章评论列表

MiniRouter.post('/user/login', UserController.login);    // 登录
MiniRouter.post('/user/register', upload.single('file'), UserController.register); // 注册
MiniRouter.get('/user/info', UserController.userInfo); // 获取用户信息
MiniRouter.get('/user/checkName', UserController.checkName); // 获取用户信息
MiniRouter.post('/user/updateAvatar', upload.single('file'), UserController.updateAvatar)
MiniRouter.post('/user/updateUsername', UserController.updateUsername);
module.exports = MiniRouter;