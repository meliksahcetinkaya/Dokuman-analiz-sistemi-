# 📚 Döküman Analiz Sistemi

Modern web teknolojileri kullanarak geliştirilmiş, AI destekli döküman analiz ve soru-cevap sistemi.

## ✨ Özellikler

### 🔍 **AI Destekli Döküman Analizi**
- **PDF, DOCX, XLSX, TXT** dosya formatları desteklenir
- **Otomatik metin çıkarma** ve analiz
- **Yapılandırılmış analiz sonuçları:**
  - 📝 Özet
  - 🏷️ Anahtar kelimeler
  - 📌 Ana konular
  - 📋 Döküman türü
  - 💡 Önemli bilgiler

### ❓ **Akıllı Soru-Cevap Sistemi**
- Döküman içeriği hakkında **doğal dil** ile soru sorma
- **AI destekli** cevaplar
- **Bağlam odaklı** yanıtlar
- **Soru geçmişi** takibi

### 🚀 **Modern Teknolojiler**
- **Frontend:** React.js + Modern CSS
- **Backend:** Node.js + Express.js
- **AI:** Ollama (Local LLM)
- **Veritabanı:** MongoDB
- **Güvenlik:** JWT, Helmet, Rate Limiting

## 🛠️ Kurulum

### 1. **Gereksinimler**
- Node.js (v16+)
- MongoDB
- Ollama (AI modeli için)

### 2. **Ollama Kurulumu**
```bash
# Ollama'yı indirin ve kurun
# https://ollama.ai/download

# Model indirin
ollama pull llama2

# Servisi başlatın
ollama serve
```

### 3. **Proje Kurulumu**
```bash
# Backend
cd backend
npm install
cp env.example .env
# .env dosyasını düzenleyin

# Frontend
cd frontend
npm install
```

### 4. **Çevre Değişkenleri**
```env
# Backend/.env
MONGODB_URI=mongodb://127.0.0.1:27017/dokuman-analiz-yeni
JWT_SECRET=your-secret-key
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama2
FRONTEND_URL=http://localhost:3000
```

## 🚀 Çalıştırma

### **Otomatik Başlatma (Windows)**
```bash
# Tüm servisleri başlat
setup.bat

# Sadece backend
start-backend.bat

# Sadece frontend
start-frontend.bat
```

### **Manuel Başlatma**
```bash
# Backend
cd backend
npm start

# Frontend (yeni terminal)
cd frontend
npm start
```

## 🧪 Test Etme

### **AI Servis Testi**
```bash
cd backend
node test-ai.js
```

### **API Testi**
```bash
# Health check
curl http://localhost:5001/api/analysis/health

# Modeller
curl http://localhost:5001/api/analysis/models
```

## 📖 Kullanım

### 1. **Döküman Yükleme**
- Frontend'de döküman yükleyin
- Desteklenen formatlar: PDF, DOCX, XLSX, TXT

### 2. **AI Analizi**
- Döküman yüklendikten sonra "Analiz Et" butonuna tıklayın
- AI otomatik olarak dökümanı analiz eder
- Sonuçlar yapılandırılmış şekilde gösterilir

### 3. **Soru Sorma**
- Analiz tamamlandıktan sonra soru-cevap bölümünü kullanın
- Doğal dil ile sorular sorun
- AI döküman içeriğine göre cevap verir

## 🔧 API Endpoints

### **Analiz**
- `POST /api/analysis/analyze/:id` - Döküman analizi
- `POST /api/analysis/ask/:id` - Soru sorma
- `GET /api/analysis/health` - Servis durumu
- `GET /api/analysis/models` - Kullanılabilir modeller

### **Dökümanlar**
- `POST /api/documents/upload` - Döküman yükleme
- `GET /api/documents` - Döküman listesi
- `GET /api/documents/:id` - Döküman detayı

### **Kimlik Doğrulama**
- `POST /api/auth/register` - Kayıt
- `POST /api/auth/login` - Giriş

## 🎯 Özellik Detayları

### **AI Analiz Süreci**
1. **Metin Çıkarma:** Dökümandan metin çıkarılır
2. **AI İşleme:** Ollama ile analiz yapılır
3. **Sonuç Parse:** Yapılandırılmış veriye dönüştürülür
4. **Veritabanı:** Sonuçlar kaydedilir

### **Soru-Cevap Sistemi**
1. **Soru Alınır:** Kullanıcı soru sorar
2. **Bağlam Oluşturulur:** Döküman + soru birleştirilir
3. **AI Cevabı:** Ollama ile cevap üretilir
4. **Yanıt Döndürülür:** Kullanıcıya gösterilir

## 🚨 Sorun Giderme

### **Ollama Bağlantı Hatası**
```bash
# Ollama servisini kontrol edin
ollama list

# Servisi yeniden başlatın
ollama serve
```

### **MongoDB Bağlantı Hatası**
```bash
# MongoDB servisini kontrol edin
mongod --version

# Servisi başlatın
mongod
```

### **Port Çakışması**
```bash
# Kullanılan portları kontrol edin
netstat -ano | findstr :5001
netstat -ano | findstr :3000
```

## 🔮 Gelecek Özellikler

- [ ] **Çoklu dil desteği**
- [ ] **Gelişmiş AI modelleri**
- [ ] **Batch döküman işleme**
- [ ] **Export özellikleri**
- [ ] **Kullanıcı yetkilendirme sistemi**
- [ ] **API rate limiting**
- [ ] **Webhook desteği**

## 📝 Lisans

MIT License - Detaylar için [LICENSE](LICENSE) dosyasına bakın.

## 🤝 Katkıda Bulunma

1. Fork yapın
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Commit yapın (`git commit -m 'Add amazing feature'`)
4. Push yapın (`git push origin feature/amazing-feature`)
5. Pull Request oluşturun

## 📞 İletişim

Proje hakkında sorularınız için issue açın veya iletişime geçin.

---

**⭐ Bu projeyi beğendiyseniz yıldız vermeyi unutmayın!** 