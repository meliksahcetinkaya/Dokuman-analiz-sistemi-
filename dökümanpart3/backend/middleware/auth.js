const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Authentication middleware
const authenticateToken = async (req, res, next) => {
  try {
    // Authorization header'dan token'ı al
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      console.log('❌ Token bulunamadı');
      return res.status(401).json({ error: 'Access token gerekli' });
    }

    // Token'ı doğrula
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Kullanıcıyı bul
    const user = await User.findById(decoded.userId).select('-password');
    if (!user) {
      console.log('❌ Kullanıcı bulunamadı');
      return res.status(404).json({ error: 'Kullanıcı bulunamadı' });
    }

    // Kullanıcı aktif mi kontrol et
    if (!user.isActive) {
      console.log('❌ Kullanıcı aktif değil');
      return res.status(401).json({ error: 'Hesabınız aktif değil' });
    }

    // Kullanıcı bilgisini request'e ekle
    req.user = user;
    console.log(`✅ Kullanıcı doğrulandı: ${user.username} (${user._id})`);
    
    next();
  } catch (error) {
    console.error('❌ Token doğrulama hatası:', error.message);
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Geçersiz token' });
    } else if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token süresi dolmuş' });
    } else {
      return res.status(500).json({ error: 'Token doğrulanamadı' });
    }
  }
};

// Optional authentication middleware (token varsa kullanıcıyı ekle, yoksa devam et)
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId).select('-password');
        if (user && user.isActive) {
          req.user = user;
          console.log(`✅ Opsiyonel auth: Kullanıcı doğrulandı: ${user.username}`);
        }
      } catch (tokenError) {
        console.log('⚠️ Opsiyonel auth: Token hatası, devam ediliyor');
      }
    } else {
      console.log('⚠️ Opsiyonel auth: Token yok, devam ediliyor');
    }
    
    next();
  } catch (error) {
    console.error('❌ Opsiyonel auth hatası:', error.message);
    next(); // Hata olsa bile devam et
  }
};

module.exports = {
  authenticateToken,
  optionalAuth
};

