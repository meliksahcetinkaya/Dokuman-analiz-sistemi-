const axios = require('axios');

// Test konfigürasyonu
const BASE_URL = 'http://localhost:5000';
const TEST_TOKEN = 'test-token'; // Geçersiz token ile test

async function testEndpoints() {
  console.log('🧪 API Endpoint Testleri Başlatılıyor...\n');

  try {
    // 1. Health Check
    console.log('1️⃣ Health Check Testi...');
    try {
      const healthResponse = await axios.get(`${BASE_URL}/health`);
      console.log('✅ Health Check:', healthResponse.status, healthResponse.data);
    } catch (error) {
      console.log('❌ Health Check Hatası:', error.message);
    }
    console.log('');

    // 2. Analysis Health Check
    console.log('2️⃣ Analysis Health Check Testi...');
    try {
      const analysisHealthResponse = await axios.get(`${BASE_URL}/api/analysis/health`);
      console.log('✅ Analysis Health:', analysisHealthResponse.status, analysisHealthResponse.data);
    } catch (error) {
      console.log('❌ Analysis Health Hatası:', error.message);
    }
    console.log('');

    // 3. Models Endpoint
    console.log('3️⃣ Models Endpoint Testi...');
    try {
      const modelsResponse = await axios.get(`${BASE_URL}/api/analysis/models`);
      console.log('✅ Models:', modelsResponse.status, modelsResponse.data);
    } catch (error) {
      console.log('❌ Models Hatası:', error.message);
    }
    console.log('');

    // 4. Analiz Endpoint (Geçersiz token ile)
    console.log('4️⃣ Analiz Endpoint Testi (Geçersiz token)...');
    try {
      const analyzeResponse = await axios.post(`${BASE_URL}/api/analysis/analyze/test-id`, {}, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${TEST_TOKEN}`
        }
      });
      console.log('✅ Analiz (geçersiz token):', analyzeResponse.status, analyzeResponse.data);
    } catch (error) {
      console.log('❌ Analiz Hatası (geçersiz token):', error.response?.status, error.response?.data?.error || error.message);
    }
    console.log('');

    // 5. Analiz Endpoint (Token olmadan)
    console.log('5️⃣ Analiz Endpoint Testi (Token olmadan)...');
    try {
      const analyzeNoTokenResponse = await axios.post(`${BASE_URL}/api/analysis/analyze/test-id`, {}, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      console.log('✅ Analiz (token yok):', analyzeNoTokenResponse.status, analyzeNoTokenResponse.data);
    } catch (error) {
      console.log('❌ Analiz Hatası (token yok):', error.response?.status, error.response?.data?.error || error.message);
    }
    console.log('');

    // 6. Soru Endpoint (Geçersiz token ile)
    console.log('6️⃣ Soru Endpoint Testi (Geçersiz token)...');
    try {
      const askResponse = await axios.post(`${BASE_URL}/api/analysis/ask/test-id`, {
        question: 'Test sorusu'
      }, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${TEST_TOKEN}`
        }
      });
      console.log('✅ Soru (geçersiz token):', askResponse.status, askResponse.data);
    } catch (error) {
      console.log('❌ Soru Hatası (geçersiz token):', error.response?.status, error.response?.data?.error || error.message);
    }
    console.log('');

    // 7. Soru Endpoint (Token olmadan)
    console.log('7️⃣ Soru Endpoint Testi (Token olmadan)...');
    try {
      const askNoTokenResponse = await axios.post(`${BASE_URL}/api/analysis/ask/test-id`, {
        question: 'Test sorusu'
      }, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      console.log('✅ Soru (token yok):', askNoTokenResponse.status, askNoTokenResponse.data);
    } catch (error) {
      console.log('❌ Soru Hatası (token yok):', error.response?.status, error.response?.data?.error || error.message);
    }
    console.log('');

    console.log('🎉 Tüm endpoint testleri tamamlandı!');

  } catch (error) {
    console.error('❌ Genel test hatası:', error.message);
  }
}

// Test'i çalıştır
if (require.main === module) {
  testEndpoints();
}

module.exports = { testEndpoints };

