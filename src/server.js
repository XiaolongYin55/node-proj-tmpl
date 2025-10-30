require('dotenv').config();
const App = require('./app');

const PORT = process.env.PORT || 3000;

// 创建应用实例并启动
const app = new App();
app.start(PORT);
