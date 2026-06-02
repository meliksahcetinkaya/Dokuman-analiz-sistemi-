# 🤖 Ollama Kurulum ve Kullanım Rehberi

Bu rehber, döküman analiz sisteminde Ollama AI entegrasyonunu kurmak için gereken adımları açıklar.

## 📋 Gereksinimler

- Windows 10/11, macOS veya Linux
- En az 8GB RAM (16GB önerilen)
- En az 10GB boş disk alanı
- İnternet bağlantısı

## 🚀 Ollama Kurulumu

### Windows için:

1. **Ollama'yi indirin:**
   - [Ollama Windows](https://ollama.ai/download/windows) adresinden indirin
   - İndirilen `.exe` dosyasını çalıştırın

2. **Kurulum:**
   - Kurulum sihirbazını takip edin
   - Varsayılan ayarları kabul edin
   - Kurulum tamamlandığında Ollama otomatik olarak başlayacak

### macOS için:

```bash
# Homebrew ile kurulum
brew install ollama

# Ollama'yı başlat
ollama serve
```

### Linux için:

```bash
# Kurulum scripti
curl -fsSL https://ollama.ai/install.sh | sh

# Ollama'yı başlat
ollama serve
```

## 🎯 Model İndirme

Ollama kurulduktan sonra, kullanmak istediğiniz AI modelini indirin:

```bash
# Llama2 modeli (önerilen)
ollama pull llama2

# Daha küçük model (hızlı ama daha az doğru)
ollama pull llama2:7b

# Daha büyük model (yavaş ama daha doğru)
ollama pull llama2:70b
```

## 🔧 Sistem Kurulumu

### 1. Backend Kurulumu

```bash
cd backend
npm install
```

### 2. Environment Variables

`backend` klasöründe `.env` dosyası oluşturun:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/dokuman-analiz
PORT=5001
JWT_SECRET=your-secret-key-here
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama2
```

### 3. MongoDB Kurulumu

MongoDB'yi kurun ve başlatın:

```bash
# Windows için MongoDB Community Server indirin
# macOS için:
brew install mongodb-community

# Linux için:
sudo apt install mongodb
```

### 4. Frontend Kurulumu

```bash
cd frontend
npm install
```

## 🚀 Sistemi Başlatma

### 1. Ollama'yı Başlatın

```bash
ollama serve
```

### 2. MongoDB'yi Başlatın

```bash
# Windows: MongoDB servisini başlatın
# macOS/Linux:
mongod
```

### 3. Backend'i Başlatın

```bash
cd backend
npm run dev
```

### 4. Frontend'i Başlatın

```bash
cd frontend
npm start
```

## 🧪 Test Etme

### Ollama Bağlantı Testi

Backend çalışırken şu endpoint'i test edin:

```bash
curl http://localhost:5001/api/analysis/health
```

Beklenen yanıt:
```json
{
  "status": "healthy",
  "models": ["llama2"],
  "message": "Ollama servisi çalışıyor"
}
```

### Döküman Analizi Testi

1. Frontend'de giriş yapın (admin/admin123)
2. Bir PDF, Word veya Excel dosyası yükleyin
3. "Analiz Et" butonuna tıklayın
4. AI analiz sonuçlarını bekleyin

## ⚠️ Sorun Giderme

### Ollama Bağlantı Hatası

```
Error: connect ECONNREFUSED 127.0.0.1:11434
```

**Çözüm:**
- Ollama'nın çalıştığından emin olun: `ollama serve`
- Port 11434'ün açık olduğunu kontrol edin
- Firewall ayarlarını kontrol edin

### Model Bulunamadı Hatası

```
Error: model 'llama2' not found
```

**Çözüm:**
```bash
ollama pull llama2
```

### Yavaş Yanıt

**Çözüm:**
- Daha küçük model kullanın: `ollama pull llama2:7b`
- `.env` dosyasında `OLLAMA_MODEL=llama2:7b` yapın
- RAM kullanımını kontrol edin

## 🔍 Model Performansı

| Model | Boyut | Hız | Kalite | RAM |
|-------|-------|-----|--------|-----|
| llama2:7b | 4GB | ⚡⚡⚡ | ⭐⭐ | 8GB |
| llama2:13b | 8GB | ⚡⚡ | ⭐⭐⭐ | 16GB |
| llama2:70b | 40GB | ⚡ | ⭐⭐⭐⭐⭐ | 64GB |

## 📚 Ek Kaynaklar

- [Ollama Resmi Dokümantasyon](https://ollama.ai/docs)
- [Model Hub](https://ollama.ai/library)
- [API Referansı](https://github.com/ollama/ollama/blob/main/docs/api.md)

## 🆘 Destek

Sorun yaşarsanız:
1. Ollama loglarını kontrol edin
2. Backend console çıktısını inceleyin
3. MongoDB bağlantısını test edin
4. Model listesini kontrol edin: `ollama list`

