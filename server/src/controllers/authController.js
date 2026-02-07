const authService = require('../services/authService');
const logger = require('../config/logger'); // Import logger đã cấu hình winston-mongodb

const ReToken_TTL = 30 * 24 * 60 * 60 * 1000;

const authController = {
    signUp: async (req, res) => {
        let { username, email, password } = req.body;
        try {
            const user = await authService.signUp(username, email, password);
            
            // Log thông tin đăng ký thành công vào DB
            logger.info(`Người dùng đăng ký mới: ${username}`, {
                meta: { action: 'SIGN_UP', username, email }
            });

            return res.status(201).json({ message: 'User registered successfully', user });
        } catch (error) {
            const status = error.status || 500;
            let message = error.message || 'INTERNAL_SERVER_ERROR';

            // Log lỗi đăng ký kèm stack trace để dễ debug
            logger.error(`Lỗi đăng ký cho ${username}: ${message}`, {
                meta: { action: 'SIGN_UP', status, stack: error.stack }
            });

            return res.status(status).json({ message });
        }
    },

    signIn: async (req, res) => {
        let { username, password } = req.body;
        try {
            const { user, refreshToken } = await authService.signIn(username, password);
            
            // Log đăng nhập thành công
            logger.info(`Đăng nhập thành công: ${username}`, {
                meta: { action: 'SIGN_IN', userId: user._id, ip: req.ip }
            });

            res.cookie('refreshToken', refreshToken, {
                httpOnly: true,
                secure: true,
                sameSite: 'none',
                maxAge: ReToken_TTL
            });
            return res.status(200).json({ message: 'User signed in successfully ' + user.username, user });
        } catch (error) {
            const status = error.status || 500;
            let message = error.message || 'INTERNAL_SERVER_ERROR';

            // Log cảnh báo nếu đăng nhập sai (mức warn)
            logger.warn(`Đăng nhập thất bại cho ${username}: ${message}`, {
                meta: { action: 'SIGN_IN', status, ip: req.ip }
            });

            return res.status(status).json({ message });
        }
    },

    signOutSession: async (req, res) => {
        const refreshToken = req.cookies?.refreshToken;
        try {
            if (!refreshToken) {
                return res.status(400).json({ message: 'NOT_LOGGED_IN' });
            }
            await authService.signOut(refreshToken);

            logger.info(`Người dùng đã đăng xuất`, { meta: { action: 'SIGN_OUT' } });

            res.clearCookie('refreshToken', {
                httpOnly: true,
                secure: true,
                sameSite: 'none',
            });
            return res.status(204).send();
        } catch (error) {
            const status = error.status || 500;
            let message = error.message || 'INTERNAL_SERVER_ERROR';

            logger.error(`Lỗi khi đăng xuất: ${message}`, { meta: { action: 'SIGN_OUT' } });

            return res.status(status).json({ message });
        }
    },

    refreshToken: async (req, res) => {
        const refreshToken = req.cookies?.refreshToken;
        try {
            if (!refreshToken) {
                return res.status(401).json({ message: 'REFRESH_TOKEN_REQUIRED' });
            }

            const { accessToken, user } = await authService.refreshAccessToken(refreshToken);

            // Log việc làm mới token (hữu ích để theo dõi phiên làm việc của user)
            logger.info(`Token làm mới thành công cho: ${user.username}`, {
                meta: { action: 'REFRESH_TOKEN', userId: user._id }
            });

            return res.status(200).json({
                message: 'Token refreshed successfully',
                accessToken,
                user
            });
        } catch (error) {
            const status = error.status || 500;
            let message = error.message || 'INTERNAL_SERVER_ERROR';

            logger.warn(`Lỗi refresh token: ${message}`, { meta: { action: 'REFRESH_TOKEN' } });

            return res.status(status).json({ message });
        }
    }
};

module.exports = authController;