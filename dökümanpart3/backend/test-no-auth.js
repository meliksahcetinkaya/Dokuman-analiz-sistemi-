const axios = require('axios');

// Test konfigürasyonu
const BASE_URL = 'http://localhost:5000';
const DOCUMENT_ID = '689c798eae12204fcc8ef2f8'; // meliksah dökümanı

async function testNoAuth() {
  console.log('🧪 Authentication Olmadan Test Başlatılıyor...\n');
  console.log(`📄 Test edilecek döküman ID: ${DOCUMENT_ID}\n`);

  try {
    // 1. Health check
    console.log('1️⃣ Health Check...');
    try {
      const healthResponse = await axios.get(`${BASE_URL}/health`);
      console.log('✅ Health Check:', healthResponse.status);
    } catch (error) {
      console.log('❌ Health Check Hatası:', error.message);
    }
    console.log('');

    // 2. Analysis health
    console.log('2️⃣ Analysis Health...');
    try {
      const analysisHealthResponse = await axios.get(`${BASE_URL}/api/analysis/health`);
      console.log('✅ Analysis Health:', analysisHealthResponse.status);
    } catch (error) {
      console.log('❌ Analysis Health Hatası:', error.message);
    }
    console.log('');

    // 3. Debug endpoint
    console.log('3️⃣ Debug Endpoint...');
    try {
      const debugResponse = await axios.get(`${BASE_URL}/api/analysis/debug/${DOCUMENT_ID}`);
      console.log('✅ Debug:', debugResponse.status);
      console.log('📊 Döküman durumu:', debugResponse.data.document.status);
    } catch (error) {
      console.log('❌ Debug Hatası:', error.response?.status, error.response?.data?.error || error.message);
    }
    console.log('');

    // 4. Analiz endpoint
    console.log('4️⃣ Analiz Endpoint...');
    try {
      const analyzeResponse = await axios.post(`${BASE_URL}/api/analysis/analyze/${DOCUMENT_ID}`, {});
      console.log('✅ Analiz:', analyzeResponse.status, analyzeResponse.data.message);
    } catch (error) {
      console.log('❌ Analiz Hatası:', error.response?.status, error.response?.data?.error || error.message);
    }
    console.log('');

    // 5. Soru endpoint
    console.log('5️⃣ Soru Endpoint...');
    try {
      const askResponse = await axios.post(`${BASE_URL}/api/analysis/ask/${DOCUMENT_ID}`, {
        question: 'Bu döküman ne hakkında?'
      });
      console.log('✅ Soru:', askResponse.status);
      console.log('❓ Soru:', askResponse.data.question);
      console.log('💬 Cevap:', askResponse.data.answer.substring(0, 100) + '...');
    } catch (error) {
      console.log('❌ Soru Hatası:', error.response?.status, error.response?.data?.error || error.message);
      if (error.response?.data?.details) {
        console.log('📋 Hata detayı:', error.response.data.details);
      }
    }
    console.log('');

    console.log('🎉 Test tamamlandı!');

  } catch (error) {
    console.error('❌ Genel test hatası:', error.message);
  }
}

// Test'i çalıştır
testNoAuth();
