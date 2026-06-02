# 🚀 Geliştirme Rehberi - Doküman Analiz Sistemi

## 📋 Ön Gereksinimler

### 1. Sistem Gereksinimleri
- **Node.js**: v18+ (LTS önerilen)
- **MongoDB**: v6+ (Community Edition)
- **Git**: Versiyon kontrolü için
- **Code Editor**: VS Code önerilen

### 2. Kurulum Sırası
```bash
# 1. Proje klasörüne git
cd "döküman analiz"

# 2. Kurulum script'ini çalıştır
setup.bat

# 3. Manuel kurulum (alternatif)
npm run install-all
```

## 🗄️ MongoDB Kurulumu

### Windows için:
1. [MongoDB Community Server](https://www.mongodb.com/try/download/community) indir
2. Kurulum sırasında "Install MongoDB as a Service" seç
3. MongoDB Compass (GUI) kurulumunu da yap

### Kurulum Sonrası:
```bash
# MongoDB servisini başlat
net start MongoDB

# MongoDB Compass ile bağlantıyı test et
mongodb://localhost:27017
```

## 🤖 Ollama Kurulumu

### Windows için:
1. [Ollama](https://ollama.ai/download) indir ve kur
2. PowerShell'de model yükle:
```bash
ollama pull llama2
ollama pull codellama  # Kod analizi için
```

### Test:
```bash
# Ollama çalışıyor mu kontrol et
ollama list

# Basit test
ollama run llama2 "Merhaba, nasılsın?"
```

## 🔧 Environment Ayarları

### backend/.env dosyasını düzenle:
```env
# MongoDB
MONGODB_URI=mongodb://localhost:27017/dokuman-analiz

# JWT Secret (güçlü bir anahtar oluştur)
JWT_SECRET=your-super-secret-key-here-12345

# Ollama
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama2
```

## 🚀 Projeyi Başlatma

### 1. Geliştirme Modu:
```bash
# Hem backend hem frontend'i başlat
npm run dev

# Sadece backend
npm run server

# Sadece frontend
npm run client
```

### 2. Portlar:
- **Backend**: http://localhost:5000
- **Frontend**: http://localhost:3000
- **MongoDB**: localhost:27017
- **Ollama**: http://localhost:11434

## 📁 Geliştirme Sırası

### 1. Backend API (İlk Öncelik)
- [x] Temel Express sunucu
- [x] MongoDB bağlantısı
- [x] User ve Document modelleri
- [ ] Auth middleware
- [ ] Document upload endpoint
- [ ] AI analysis service
- [ ] Search ve filter endpoints

### 2. Frontend (İkinci Öncelik)
- [ ] React app structure
- [ ] Authentication pages
- [ ] Document upload component
- [ ] Document list ve search
- [ ] AI analysis interface
- [ ] Responsive design

### 3. AI Integration (Üçüncü Öncelik)
- [ ] Ollama API integration
- [ ] Document text extraction
- [ ] AI summary generation
- [ ] Q&A functionality
- [ ] Tag suggestion

## 🧪 Test Etme

### Backend API Test:
```bash
# Health check
curl http://localhost:5000/health

# MongoDB bağlantısı
curl http://localhost:5000/api/documents
```

### Frontend Test:
1. http://localhost:3000 aç
2. Console'da hata var mı kontrol et
3. Network tab'da API çağrıları izle

## 🔍 Debug ve Hata Çözümü

### Yaygın Hatalar:

#### 1. MongoDB Bağlantı Hatası:
```
MongoServerError: connect ECONNREFUSED 127.0.0.1:27017
```
**Çözüm**: MongoDB servisini başlat

#### 2. Ollama Bağlantı Hatası:
```
Error: connect ECONNREFUSED 127.0.0.1:11434
```
**Çözüm**: Ollama uygulamasını başlat

#### 3. Port Çakışması:
```
Error: listen EADDRINUSE :::5000
```
**Çözüm**: Port'u değiştir veya mevcut process'i sonlandır

### Debug Komutları:
```bash
# Node process'leri listele
tasklist | findstr node

# Port kullanımını kontrol et
netstat -ano | findstr :5000

# MongoDB durumunu kontrol et
sc query MongoDB
```

## 📚 Faydalı Kaynaklar

### Dokümantasyon:
- [Express.js](https://expressjs.com/)
- [MongoDB Node.js Driver](https://mongodb.github.io/node-mongodb-native/)
- [Mongoose](https://mongoosejs.com/)
- [React](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)

### AI ve ML:
- [Ollama](https://ollama.ai/)
- [LangChain](https://js.langchain.com/)
- [PDF.js](https://mozilla.github.io/pdf.js/)

## 🚀 Sonraki Adımlar

### Kısa Vadeli (1-2 hafta):
1. Temel CRUD işlemleri
2. Kullanıcı authentication
3. Doküman upload/download

### Orta Vadeli (1 ay):
1. AI analiz entegrasyonu
2. Arama ve filtreleme
3. Kullanıcı arayüzü

### Uzun Vadeli (2-3 ay):
1. Advanced AI features
2. Performance optimization
3. Production deployment

## 💡 Geliştirici İpuçları

1. **Küçük adımlarla ilerle**: Her özelliği ayrı ayrı test et
2. **Git commit'leri**: Sık ve anlamlı commit mesajları kullan
3. **Error handling**: Her API endpoint'inde proper error handling yap
4. **Validation**: Input validation'ları unutma
5. **Security**: JWT, CORS, rate limiting güvenlik önlemlerini uygula

## 🆘 Yardım

### Sorun yaşarsan:
1. Console log'ları kontrol et
2. Network tab'da API çağrılarını izle
3. MongoDB Compass ile veritabanını kontrol et
4. Ollama status'unu kontrol et
5. Environment variables'ları doğrula

---

**Başarılar! 🎉**
Bu rehber ile projeni adım adım geliştirebilirsin. 