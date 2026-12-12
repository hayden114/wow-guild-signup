const db = require('./db');
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());                          // 允许跨域
app.use(express.json());                  // 解析 JSON 请求体

// 接口：接收报名
app.post('/api/signup', (req, res) => {
  const { name, phone, email } = req.body;

  console.log('收到报名：', req.body);

  // 后端校验（不能信任前端！）
  const errors = [];
  if (!name || name.trim().length < 2) errors.push('姓名至少 2 个字');
  if (!phone || !/^1[3-9]\d{9}$/.test(phone)) errors.push('手机号格式不对');
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('邮箱格式不对');

  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  // 阶段2先不存库，先返回成功
    if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  // 校验通过，写入数据库
  const stmt = db.prepare('INSERT INTO signups (name, phone, email) VALUES (?, ?, ?)');
  const info = stmt.run(name, phone, email);

  res.status(201).json({
    success: true,
    message: '报名成功',
    id: info.lastInsertRowid,
    data: { name, phone, email }
  });
});
// 鉴权中间件：检查请求头里有没有正确的 token
function auth(req, res, next) {
  const token = req.headers['authorization'];
  if (token === 'test-token-123') {
    next();   // token 对，放行，继续执行后面的接口
  } else {
    res.status(401).json({ success: false, message: '未登录或凭证无效' });
  }
}
 // 新加
app.get('/api/signups',auth, (req, res) => {
  const rows = db.prepare('SELECT * FROM signups ORDER BY id DESC').all();
  res.json({ success: true, data: rows });
});
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;

  if (username === 'admin' && password === 'admin123') {
    // 登录成功，返回一个 token
    res.json({ success: true, token: 'test-token-123' });
  } else {
    res.status(401).json({ success: false, message: '用户名或密码错误' });
  }
});
app.listen(PORT, () => {
  console.log(`服务已启动：http://localhost:${PORT}`);
});