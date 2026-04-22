var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
const fs = require('fs');
const cors = require('cors');
require('dotenv').config(); // 加载环境变量
const { OpenAI } = require('openai');
const axios = require('axios');
const JWT = require('../server/util/JWT')
var app = express();
const aiClient = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || "sk-2cc67402eae246f496118f7ffe79d5e8",
  baseURL: process.env.OPENAI_BASE_URL || 'https://dashscope.aliyuncs.com/compatible-mode/v1',
  timeout: 15000,
  maxRetries: 1
});

function optimizeAIResponse(text) {
  if (!text) return '';

  let cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
  const jsonMatch = cleanText.match(/\{[\s\S]*\}/);

  if (jsonMatch) {
    try {
      const data = JSON.parse(jsonMatch[0]);
      const fields = [
        { label: '食物名称', key: 'name' },
        { label: '每100g热量', key: 'calories', suffix: ' kcal' },
        { label: '蛋白质', key: 'protein' },
        { label: '脂肪', key: 'fat' },
        { label: '碳水化合物', key: 'carbs' },
        { label: '膳食纤维', key: 'fiber' },
        { label: '含糖量', key: 'sugar' }
      ];

      let result = '';
      fields.forEach(field => {
        if (data[field.key]) {
          let val = data[field.key];
          if (field.suffix) val += field.suffix;
          result += `**${field.label}**：${val}\n`;
        }
      });

      if (data.advice) {
        result += `\n**健康建议**：${data.advice}`;
      }
      return result.trim();
    } catch (e) {
      console.log('JSON 解析失败，降级处理');
    }
  }

  let fixedText = text
    .replace(/\*\*|__/g, '')
    .replace(/(\w+[\u4e00-\u9fa5]*[：:])[ \t]*\r?\n/g, '$1')
    .replace(/^(.+?[：:])/gm, '**$1**');

  return fixedText;
}


app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
// 静态图片处理
app.use((req, res, next) => {
  const imgFolders = ['noticeuploads', 'carouseluploads', 'foodimg', 'recommenduploads', 'categoryuploads', 'user_infouploads'];
  const folder = req.path.split('/')[1];

  if (imgFolders.includes(folder)) {
    const filePath = path.join(__dirname, 'public', req.path);
    if (!fs.existsSync(filePath)) {
      return res.status(404).send('Image Not Found');
    }
    const stats = fs.statSync(filePath);
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Content-Type', 'image/jpeg');
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Content-Length', stats.size);
    const readStream = fs.createReadStream(filePath);
    readStream.pipe(res);
    return;
  }
  next();
});

app.use(express.static(path.join(__dirname, 'public')));
app.use(logger('dev'));
app.use(cookieParser());

// 视图引擎
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'jade');

app.post('/loginByAccount', async (req, res) => {
  try {
    const { account, password } = req.body;
    if (!account || !password) return res.json({ code: 400, msg: '参数缺失' });

    const token = JWT.generate({ id: 'uid_demo', account }, '7d');
    res.json({
      code: 200,
      msg: '登录成功',
      token,
      userInfo: { uid: 'uid_demo', nickname: account, avatar: '/static/logo.png' }
    });
  } catch (err) {
    res.status(500).json({ code: 500, msg: '服务异常' });
  }
});

app.post('/chat-with-image', async (req, res) => {
  console.log('[1/8] 接口被调用: POST /chat-with-image');
  try {
    const { base64, image_url } = req.body;
    console.log('[2/8] 参数接收:', { hasBase64: !!base64, hasUrl: !!image_url });

    if (!base64 && !image_url) {
      return res.status(400).json({ code: 400, msg: "缺少图片参数 (base64 或 image_url)" });
    }

    const cleanBase64 = base64 ? base64.replace(/^data:image\/\w+;base64,/, '') : null;
    const imgSizeMB = cleanBase64 ? (Buffer.byteLength(cleanBase64, 'base64') / 1024 / 1024).toFixed(2) : 0;
    console.log('[3/8] Base64 处理完成 | 图片大小:', imgSizeMB, 'MB');

    if (cleanBase64 && imgSizeMB > 3) {
      console.warn('图片过大(>3MB)，可能导致超时，建议前端压缩后传输');
    }

    const imageContent = cleanBase64
      ? { type: "image_url", image_url: { url: `data:image/jpeg;base64,${cleanBase64}` } }
      : { type: "image_url", image_url: { url: image_url } };

    const payload = {
      model: process.env.AI_MODEL || "qwen-vl-plus",
      messages: [
        {
          role: "system",
          content: "你是营养师。请分析图片。必须且只能返回一个 JSON 对象，不要包含 Markdown 标记。格式：{\"name\":\"食物名\", \"calories\":\"热量数字\", \"protein\":\"蛋白质\", \"fat\":\"脂肪\", \"carbs\":\"碳水\", \"fiber\":\"纤维\", \"sugar\":\"糖\", \"advice\":\"建议\"}"
        },
        { role: "user", content: [{ type: "text", text: "请识别图中的食物并分析营养成分。" }, imageContent] }
      ],
      max_tokens: 800,
      temperature: 0.3
    };

    console.log('[4/8] 请求体构造完成 | 模型:', payload.model);
    console.log('[5/8] 开始向 AI 发起网络请求...');
    const startTime = Date.now();

    const response = await aiClient.chat.completions.create(payload);

    const duration = Date.now() - startTime;
    const rawContent = response.choices[0].message.content;
    const optimizedData = optimizeAIResponse(rawContent);

    console.log('[6/8] AI 响应成功！耗时:', duration, 'ms');
    console.log('[7/8] 返回内容长度:', optimizedData.length, '字符')
    res.json({ code: 200, data: optimizedData });
  } catch (err) {
    console.error('[8/8] 请求失败详情:', {
      message: err.message,
      code: err.code,
      status: err.status,
      stack: err.stack
    });
    res.status(500).json({ code: 500, msg: "AI 服务暂时不可用，请稍后重试" });
  }
});


app.post('/chat', async (req, res) => {
  try {
    const { message } = req.body;
    const DEEPSEEK_KEY = process.env.DEEPSEEK_API_KEY || 'sk-ae3c716051a84b7ca3b4a8a4396be330';

    const result = await axios.post(
      'https://api.deepseek.com/chat/completions',
      {
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: '你是专业的私人营养师，回答简洁清晰、有条理' },
          { role: 'user', content: message }
        ]
      },
      {
        headers: {
          'Authorization': `Bearer ${DEEPSEEK_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    res.send({
      code: 200,
      data: result.data.choices[0].message.content
    });
  } catch (err) {
    console.error('DeepSeek 请求失败:', err.message);
    res.status(500).json({ code: 500, msg: 'AI 文本对话请求失败' });
  }
});

app.use('/adminapi', (req, res, next) => {
  if (req.url === '/user/login') {
    next();
    return;
  }
  const authHeader = req.headers['authorization'];
  if (!authHeader) return res.status(401).send({ errCode: '-1' });

  const token = authHeader.split(' ')[1];
  if (!token) return res.status(401).send({ errCode: '-1' });

  const payload = JWT.verify(token);
  if (payload) {
    const newToken = JWT.generate({ id: payload.id, username: payload.username }, '1d');
    res.header("Authorization", newToken);
    next();
  } else {
    res.status(401).send({ errCode: '-1' });
  }
});

app.use('/miniapi', (req, res, next) => {
  const authHeader = req.headers['authorization']

  if (authHeader) {
    const token = authHeader.split(' ')[1]
    const payload = JWT.verify(token)

    if (payload) {
      req.user = payload
    }
  }

  next()
})
// 重定向 配置默认启动项目地址
// app.get('/', (req, res) => {
//   res.redirect('http://192.168.3.33:3000/dist/#/login')
// })
// 小程序基础路由
const MiniRouter = require('./routes/MiniRouter/MiniRouter');
app.use('/miniapi', MiniRouter);
// 后台管理路由
const UsersRouter = require('./routes/admin/UserRouter');
const FoodRouter = require('./routes/admin/FoodRouter');
const CarouselRouter = require('./routes/admin/CarouselRouter');
const NoticeRouter = require('./routes/admin/NoticeRouter');
const RecommendRouter = require('./routes/admin/RecommendRouter');
const CategoryRouter = require('./routes/admin/CategoryRouter');
const TopicRouter = require('./routes/admin/TopicRouter');

app.use('/adminapi', UsersRouter);
app.use('/adminapi', FoodRouter);
app.use('/adminapi', CarouselRouter);
app.use('/adminapi', NoticeRouter);
app.use('/adminapi', RecommendRouter);
app.use('/adminapi', CategoryRouter);
app.use('/adminapi', TopicRouter);

// 404 错误处理
app.use(function (req, res, next) {
  next(createError(404));
});

// 全局错误处理
app.use(function (err, req, res, next) {
  res.status(err.status || 500);
  res.json({ code: err.status || 500, msg: err.message });
});

module.exports = app;
