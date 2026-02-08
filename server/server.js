const databaseconfig = require('./src/config/databaseConfig');
const express = require('express');
const dotenv = require('dotenv');
dotenv.config();
const cors = require('cors');
const router = require('./src/routers/index');
const cookieparser = require('cookie-parser');
const morgan = require('morgan'); // Thêm Morgan
const logger = require('./src/config/logger'); // Import logger bạn đã tạo


const app = express();

// 1. Cấu hình Morgan stream để đẩy log vào Winston
app.use(
  morgan("combined", {
    stream: {
      write: (message) => {
        const msg = message.trim();
        if (/\s5\d{2}\s/.test(msg)) {
          logger.error(msg); // Lỗi Server
        } else if (/\s4\d{2}\s/.test(msg)) {
          logger.warn(msg);  // Lỗi Client
        } else {
          logger.info(msg);  // Thành công
        }
      },
    },
  })
);

app.use(cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    credentials: true
}));

app.use(cookieparser());
app.use(express.json());

// Routes
app.use('/api', router);

// Kết nối Database
databaseconfig();

// Khởi chạy Server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    try {
        // Thay console.log bằng logger.info
        logger.info(`Server đã được khởi tạo và chạy ở cổng ${PORT}`);
    } catch (error) {
        // Thay console.error bằng logger.error
        logger.error(`Lỗi khi khởi tạo server: ${error.message}`);
    }
});