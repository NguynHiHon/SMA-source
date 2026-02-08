const winston = require('winston');
const path = require('path');
require('winston-mongodb'); // Import transport cho MongoDB

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json() // Log lưu vào DB nên để dạng JSON để dễ truy vấn
  ),
  transports: [
    // 1. Vẫn giữ ghi log ra console để debug nhanh
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    }),
    // 2. Cấu hình lưu log vào MongoDB
    new winston.transports.MongoDB({
      level: 'info', // Chỉ lưu từ mức info trở lên vào DB
      db: process.env.MONGO_URL, // Dùng biến môi trường bạn đã có
      options: {
        useUnifiedTopology: true
      },
      collection: 'server_logs', // Tên collection sẽ xuất hiện trong MongoDB
      capped: true, // Giới hạn kích thước log để tránh tràn dữ liệu
      cappedSize: 10000000, // Khoảng 10MB
      metaKey: 'meta' // Các thông tin bổ sung sẽ nằm trong object meta
    })
  ]
});

module.exports = logger;