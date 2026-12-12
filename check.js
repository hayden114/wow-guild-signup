const db = require('./db');
const rows = db.prepare('SELECT * FROM signups').all();
console.log('所有报名记录：', rows);