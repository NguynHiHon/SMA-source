const bcrypt = require('bcrypt');
const User = require('../models/users');
const Session = require('../models/Session');
const jwt = require('jsonwebtoken');
const logger = require('../config/logger'); // Import logger

const checkPasswordStrength = (password) => {
    if (password.length < 8) return false;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /[0-9]/.test(password);
    return hasUpperCase && hasLowerCase && hasNumbers;
}

const ReToken_TTL = 30 * 24 * 60 * 60 * 1000;
const AccessToken_TTL = 30 * 1000;

const generateAccessToken = (user) => {
    return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: AccessToken_TTL });
}

const generateRefreshToken = (user) => {
    return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: ReToken_TTL });
}

const authService = {
    signUp: async (username, email, password) => { // Thêm tham số email
        try {
            // 1. Kiểm tra đầu vào (Validation)
            if (!username || !email || !password) { // Yêu cầu cả email
                const err = new Error('INVALID_INPUT');
                err.status = 400;
                throw err;
            }

            // Chuẩn hóa dữ liệu
            username = String(username).trim().toLowerCase();
            email = String(email).trim().toLowerCase();
            
            // 2. Kiểm tra độ mạnh mật khẩu
            if (typeof password !== 'string' || !checkPasswordStrength(password)) {
                const err = new Error('WEAK_PASSWORD');
                err.status = 400;
                throw err;
            }

            // 3. Kiểm tra xem username hoặc email đã tồn tại chưa
            const existingUser = await User.findOne({ 
                $or: [{ username }, { email }] 
            });

            if (existingUser) {
                const err = new Error(
                    existingUser.username === username ? 'USERNAME_EXISTS' : 'EMAIL_EXISTS'
                );
                err.status = 409;
                throw err;
            }

            // 4. Mã hóa mật khẩu và tạo User mới
            const rounds = parseInt(process.env.BCRYPT_ROUNDS) || 10;
            const hashedPassword = await bcrypt.hash(password, rounds);
            
            // Lưu cả email vào Database
            const newUser = await User.create({ 
                username, 
                email, 
                password: hashedPassword 
            });

            // Log thành công
            logger.info(`Service: Tạo tài khoản mới thành công cho ${username} (${email})`, {
                meta: { service: 'authService', action: 'signUp' }
            });

            const { password: userPassword, ...userWithoutPassword } = newUser._doc;
            return userWithoutPassword;

        } catch (error) {
            logger.error(`Service Error (signUp): ${error.message}`);
            throw error;
        }
    },
    signIn: async (username, password) => {
        try {
            if (!username || !password) {
                const err = new Error('INVALID_INPUT');
                err.status = 400;
                throw err;
            }
            username = String(username).trim().toLowerCase();
            const user = await User.findOne({ username });
            if (!user) {
                const err = new Error('USER_NOT_FOUND');
                err.status = 404;
                throw err;
            }
            const passIsCorrect = await bcrypt.compare(password, user.password);
            if (!passIsCorrect) {
                const err = new Error('WRONG_PASSWORD');
                err.status = 401;
                throw err;
            }

            const refreshToken = generateRefreshToken(user);
            const accessToken = generateAccessToken(user);

            const newSession = await Session.create({
                userId: user._id,
                refreshToken: refreshToken,
                expireAt: new Date(Date.now() + ReToken_TTL)
            });

            const MAX_SESSIONS = parseInt(process.env.MAX_SESSIONS) || 3;
            const sessions = await Session.find({ userId: user._id }).sort({ createdAt: -1 });
            if (sessions.length > MAX_SESSIONS) {
                const idsToRemove = sessions.slice(MAX_SESSIONS).map(s => s._id);
                await Session.deleteMany({ _id: { $in: idsToRemove } });
                
                // Log: Dọn dẹp session cũ
                logger.info(`Service: Đã xóa ${idsToRemove.length} session cũ cho user ${username}`, {
                    meta: { service: 'authService', action: 'sessionCleanup' }
                });
            }

            const { password: userPassword, ...userWithoutPassword } = user._doc;
            return { user: { ...userWithoutPassword, accessToken }, refreshToken };

        } catch (error) {
            logger.error(`Service Error (signIn): ${error.message}`);
            throw error;
        }
    },

    signOut: async (refreshToken) => {
        try {
            const result = await Session.findOneAndDelete({ refreshToken });
            if (result) {
                logger.info(`Service: Đã xóa session trong DB khi đăng xuất`);
            }
        } catch (error) {
            logger.error(`Service Error (signOut): ${error.message}`);
            throw error;
        }
    },

    refreshAccessToken: async (refreshToken) => {
        try {
            if (!refreshToken) {
                const err = new Error('REFRESH_TOKEN_REQUIRED');
                err.status = 401;
                throw err;
            }

            const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);
            const session = await Session.findOne({ refreshToken, userId: decoded.id });
            
            if (!session) {
                logger.warn(`Service: Cảnh báo truy cập trái phép bằng Refresh Token giả mạo`, {
                    meta: { userId: decoded.id }
                });
                const err = new Error('INVALID_SESSION');
                err.status = 401;
                throw err;
            }

            if (session.expireAt < new Date()) {
                await Session.deleteOne({ _id: session._id });
                const err = new Error('SESSION_EXPIRED');
                err.status = 401;
                throw err;
            }

            const user = await User.findById(decoded.id).select('-password');
            const newAccessToken = generateAccessToken(user);

            return { accessToken: newAccessToken, user };
        } catch (error) {
            logger.error(`Service Error (refreshAccessToken): ${error.message}`);
            throw error;
        }
    }
};

module.exports = authService;