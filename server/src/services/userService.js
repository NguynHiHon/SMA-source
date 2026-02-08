const User = require('../models/users');
const logger = require('../config/logger'); // Import logger để ghi log vào DB

const userService = {
    getInfor: async (userId) => {
        try {
            const user = await User.findById(userId).select('-password');
            
            if (!user) {
                // Log cảnh báo khi không tìm thấy user (có thể do ID giả mạo)
                logger.warn(`Service: Không tìm thấy người dùng với ID: ${userId}`, {
                    meta: { service: 'userService', action: 'getInfor' }
                });

                const err = new Error('USER_NOT_FOUND');
                err.status = 404;
                throw err;
            }

            // Log: Truy vấn dữ liệu thành công ở tầng Service
            logger.info(`Service: Truy vấn thông tin thành công cho user: ${user.username}`, {
                meta: { service: 'userService', action: 'getInfor', userId: user._id }
            });

            return user;
        } catch (error) {
            // Log lỗi hệ thống (ví dụ: lỗi kết nối database)
            logger.error(`Service Error (getInfor): ${error.message}`, {
                meta: { service: 'userService', stack: error.stack }
            });
            throw error;
        }
    }
};

module.exports = userService;