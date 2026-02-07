const userService = require('../services/userService');
const logger = require('../config/logger'); // Import logger để ghi log vào DB

const userController = {
    getMe: async (req, res) => {
        try {
            const user = req.user;
            const userInfo = await userService.getInfor(user.id);

            // Log hành động truy xuất thông tin cá nhân thành công
            logger.info(`Truy xuất thông tin người dùng: ${user.username}`, {
                meta: { 
                    action: 'GET_ME', 
                    userId: user.id,
                    ip: req.ip 
                }
            });

            return res.status(200).json({ message: 'Lấy thông tin người dùng thành công', userInfo });
        } catch (error) {
            const status = error.status || 500;
            let message = error.message || 'INTERNAL_SERVER_ERROR';

            // Log lỗi chi tiết vào Database
            logger.error(`Lỗi khi lấy thông tin người dùng (ID: ${req.user?.id}): ${message}`, {
                meta: { 
                    action: 'GET_ME', 
                    status, 
                    stack: error.stack 
                }
            });

            return res.status(status).json({
                message,
            });
        }
    }
}

module.exports = userController;