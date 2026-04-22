var express = require('express');
var router = express.Router();

// 这里就是 192.168.3.33:3000 默认显示的内容
router.get('/', function (req, res, next) {
    // 方法1：直接返回文字
    res.send('这是我的默认首页！');

    // 方法2：渲染模板（如果你用 ejs/jade）
    // res.render('index', { title: '我的首页' });
});

module.exports = router;