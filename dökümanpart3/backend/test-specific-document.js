const axios = require('axios');

// Test konfigürasyonu
const BASE_URL = 'http://localhost:5000';
const DOCUMENT_ID = '689c798eae12204fcc8ef2f8'; // meliksah dökümanı

async function testSpecificDocument() {
  console.log('🧪 Belirli Döküman Testi Başlatılıyor...\n');
  console.log(`📄 Test edilecek döküman ID: ${DOCUMENT_ID}\n`);

  try {
    // 1. Debug endpoint ile döküman bilgilerini al
    console.log('1️⃣ Debug Endpoint Testi...');
    try {
      const debugResponse = await axios.get(`${BASE_URL}/api/analysis/debug/${DOCUMENT_ID}`);
      console.log('✅ Debug:', debugResponse.status);
      console.log('📊 Döküman durumu:', debugResponse.data.document.status);
      console.log('📊 Analiz durumu:', debugResponse.data.document.analysis ? 'Var' : 'Yok');
      console.log('📁 Dosya var mı:', debugResponse.data.fileInfo.exists);
      console.log('📝 Metin uzunluğu:', debugResponse.data.extraction.textLength);
    } catch (error) {
      console.log('❌ Debug Hatası:', error.response?.status, error.response?.data?.error || error.message);
    }
    console.log('');

    // 2. Analiz endpoint testi (token olmadan)
    console.log('2️⃣ Analiz Endpoint Testi...');
    try {
      const analyzeResponse = await axios.post(`${BASE_URL}/api/analysis/analyze/${DOCUMENT_ID}`, {}, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      console.log('✅ Analiz:', analyzeResponse.status, analyzeResponse.data.message);
    } catch (error) {
      console.log('❌ Analiz Hatası:', error.response?.status, error.response?.data?.error || error.message);
    }
    console.log('');

    // 3. Soru endpoint testi (token olmadan)
    console.log('3️⃣ Soru Endpoint Testi...');
    try {
      const askResponse = await axios.post(`${BASE_URL}/api/analysis/ask/${DOCUMENT_ID}`, {
        question: 'Bu döküman ne hakkında?'
      }, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      console.log('✅ Soru:', askResponse.status);
      console.log('❓ Soru:', askResponse.data.question);
      console.log('💬 Cevap:', askResponse.data.answer.substring(0, 100) + '...');
    } catch (error) {
      console.log('❌ Soru Hatası:', error.response?.status, error.response?.data?.error || error.message);
    }
    console.log('');

    console.log('🎉 Belirli döküman testi tamamlandı!');

  } catch (error) {
    console.error('❌ Genel test hatası:', error.message);
  }
}

// Test'i çalıştır
if (require.main === module) {
  testSpecificDocument();
}

module.exports = { testSpecificDocument };
