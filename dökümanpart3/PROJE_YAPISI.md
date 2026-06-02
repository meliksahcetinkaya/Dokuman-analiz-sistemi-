# 📁 Proje Yapısı

```
döküman-analiz/
│
├── 📄 package.json                 # Ana proje konfigürasyonu
├── 📄 README.md                    # Proje açıklaması
├── 📄 GELISTIRME_REHBERI.md       # Geliştirici rehberi
├── 📄 PROJE_YAPISI.md             # Bu dosya
├── 🚀 setup.bat                    # Windows kurulum script'i
│
├── 🔧 backend/                     # Node.js API Sunucusu
│   ├── 📄 package.json            # Backend bağımlılıkları
│   ├── 📄 server.js               # Ana Express sunucu
│   ├── 📄 env.example             # Environment örneği
│   │
│   ├── 📁 models/                 # MongoDB Şemaları
│   │   ├── 📄 User.js             # Kullanıcı modeli
│   │   ├── 📄 Document.js         # Doküman modeli
│   │   └── 📄 Analysis.js         # AI analiz sonuçları
│   │
│   ├── 📁 routes/                 # API Endpoint'leri
│   │   ├── 📄 auth.js             # Kimlik doğrulama
│   │   ├── 📄 documents.js        # Doküman işlemleri
│   │   └── 📄 analysis.js         # AI analiz
│   │
│   ├── 📁 controllers/            # İş Mantığı
│   │   ├── 📄 authController.js   # Giriş/kayıt işlemleri
│   │   ├── 📄 documentController.js # Doküman yönetimi
│   │   └── 📄 analysisController.js # AI analiz
│   │
│   ├── 📁 middleware/             # Ara Yazılımlar
│   │   ├── 📄 auth.js             # JWT doğrulama
│   │   ├── 📄 upload.js           # Dosya yükleme
│   │   └── 📄 validation.js       # Veri doğrulama
│   │
│   ├── 📁 services/               # Harici Servisler
│   │   ├── 📄 ollamaService.js    # AI entegrasyonu
│   │   ├── 📄 fileService.js      # Dosya işleme
│   │   └── 📄 searchService.js    # Arama motoru
│   │
│   ├── 📁 config/                 # Konfigürasyon
│   │   ├── 📄 database.js         # MongoDB bağlantısı
│   │   └── 📄 ollama.js           # AI ayarları
│   │
│   ├── 📁 uploads/                # Yüklenen dosyalar
│   └── 📁 logs/                   # Log dosyaları
│
├── 🎨 frontend/                    # React Web Uygulaması
│   ├── 📄 package.json            # Frontend bağımlılıkları
│   │
│   ├── 📁 public/                 # Statik dosyalar
│   │   ├── 📄 index.html          # Ana HTML
│   │   └── 📄 favicon.ico         # Site ikonu
│   │
│   ├── 📁 src/                    # Kaynak kodlar
│   │   ├── 📄 index.tsx           # Giriş noktası
│   │   ├── 📄 App.tsx             # Ana uygulama
│   │   │
│   │   ├── 📁 components/         # Yeniden kullanılabilir bileşenler
│   │   │   ├── 📄 Header.tsx      # Üst menü
│   │   │   ├── 📄 Sidebar.tsx     # Yan menü
│   │   │   ├── 📄 DocumentCard.tsx # Doküman kartı
│   │   │   ├── 📄 UploadZone.tsx  # Dosya yükleme
│   │   │   └── 📄 SearchBar.tsx   # Arama çubuğu
│   │   │
│   │   ├── 📁 pages/              # Sayfa bileşenleri
│   │   │   ├── 📄 Login.tsx       # Giriş sayfası
│   │   │   ├── 📄 Dashboard.tsx   # Ana sayfa
│   │   │   ├── 📄 Documents.tsx   # Doküman listesi
│   │   │   ├── 📄 Upload.tsx      # Yükleme sayfası
│   │   │   └── 📄 Analysis.tsx    # AI analiz sayfası
│   │   │
│   │   ├── 📁 services/           # API servisleri
│   │   │   ├── 📄 api.ts          # API konfigürasyonu
│   │   │   ├── 📄 authService.ts  # Kimlik doğrulama
│   │   │   ├── 📄 documentService.ts # Doküman işlemleri
│   │   │   └── 📄 analysisService.ts # AI analiz
│   │   │
│   │   ├── 📁 hooks/              # Custom React hooks
│   │   │   ├── 📄 useAuth.ts      # Kimlik doğrulama hook'u
│   │   │   ├── 📄 useDocuments.ts # Doküman yönetimi
│   │   │   └── 📄 useAnalysis.ts  # AI analiz
│   │   │
│   │   ├── 📁 utils/              # Yardımcı fonksiyonlar
│   │   │   ├── 📄 constants.ts    # Sabitler
│   │   │   ├── 📄 helpers.ts      # Yardımcı fonksiyonlar
│   │   │   └── 📄 types.ts        # TypeScript tipleri
│   │   │
│   │   ├── 📁 styles/             # CSS stilleri
│   │   │   ├── 📄 index.css       # Ana stiller
│   │   │   └── 📄 components.css  # Bileşen stilleri
│   │   │
│   │   └── 📁 assets/             # Resimler, ikonlar
│   │       ├── 📁 images/         # Görseller
│   │       └── 📁 icons/          # İkonlar
│   │
│   ├── 📁 node_modules/           # Bağımlılıklar (npm install sonrası)
│   └── 📄 tsconfig.json           # TypeScript konfigürasyonu
│
├── 🗄️ database/                    # Veritabanı dosyaları
│   ├── 📄 schemas.sql             # Veritabanı şemaları
│   └── 📄 seed-data.js            # Örnek veriler
│
├── 📚 docs/                        # Proje dokümantasyonu
│   ├── 📄 API.md                  # API dokümantasyonu
│   ├── 📄 DEPLOYMENT.md           # Deployment rehberi
│   └── 📄 TROUBLESHOOTING.md      # Sorun giderme
│
├── 🐳 docker/                      # Docker yapılandırması
│   ├── 📄 Dockerfile              # Backend container
│   ├── 📄 docker-compose.yml      # Tüm servisler
│   └── 📄 .dockerignore           # Docker ignore
│
└── 📁 .git/                        # Git versiyon kontrolü
    ├── 📄 .gitignore              # Git ignore
    └── 📄 .gitattributes          # Git attributes
```

## 🔄 Veri Akışı

```
1. Kullanıcı Girişi
   ↓
2. Doküman Yükleme (PDF/Word/Excel)
   ↓
3. Metin Çıkarma (PDF.js, mammoth.js, xlsx)
   ↓
4. AI Analiz (Ollama)
   ↓
5. Sonuçları Veritabanına Kaydetme
   ↓
6. Frontend'de Görüntüleme
```

## 🚀 Başlangıç Sırası

### 1. Hafta: Backend Temelleri
- [x] Proje yapısı oluşturma
- [x] Express sunucu kurulumu
- [x] MongoDB bağlantısı
- [x] Temel modeller
- [ ] Auth endpoints
- [ ] Document CRUD

### 2. Hafta: Frontend Temelleri
- [ ] React app kurulumu
- [ ] Routing yapısı
- [ ] Authentication UI
- [ ] Document upload
- [ ] Basic styling

### 3. Hafta: AI Entegrasyonu
- [ ] Ollama service
- [ ] Document analysis
- [ ] Q&A functionality
- [ ] Tag generation

### 4. Hafta: Polish & Deploy
- [ ] Error handling
- [ ] Performance optimization
- [ ] Testing
- [ ] Production deployment

## 💡 Önemli Notlar

- **Backend önce**: API hazır olmadan frontend geliştirmek zor
- **MongoDB**: NoSQL veritabanı, şema esnekliği
- **Ollama**: Yerel AI, internet bağımlılığı yok
- **Security**: JWT, CORS, rate limiting önemli
- **File handling**: Multer ile güvenli dosya yükleme 