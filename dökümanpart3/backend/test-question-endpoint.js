const axios = require('axios');

// Test konfigürasyonu
const BASE_URL = 'http://localhost:5000';

async function testQuestionEndpoint() {
  console.log('🧪 Soru Endpoint Testi Başlatılıyor...\n');

  try {
    // 1. Önce analiz edilmiş bir döküman bul
    console.log('1️⃣ Analiz Edilmiş Döküman Aranıyor...');
    const searchResponse = await axios.get(`${BASE_URL}/api/analysis/search?status=analyzed`);
    
    if (searchResponse.data.results.length === 0) {
      console.log('❌ Analiz edilmiş döküman bulunamadı!');
      return;
    }

    const document = searchResponse.data.results[0];
    console.log(`📄 Test edilecek döküman: ${document.title}`);
    console.log(`🆔 ID: ${document._id}`);
    console.log(`📊 Durum: ${document.status}`);
    console.log(`📝 Analiz: ${document.analysis ? 'Var' : 'Yok'}`);

    // 2. Soru endpoint'ini test et
    console.log('\n2️⃣ Soru Endpoint Testi...');
    const question = 'Bu döküman ne hakkında?';
    
    try {
      const questionResponse = await axios.post(`${BASE_URL}/api/analysis/ask/${document._id}`, {
        question: question
      }, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('✅ Soru endpoint başarılı:', questionResponse.status);
      console.log('📝 Soru:', question);
      console.log('💬 Cevap:', questionResponse.data.answer);
      
    } catch (error) {
      console.log('❌ Soru endpoint hatası:', error.response?.status);
      
      if (error.response?.data) {
        console.log('📋 Hata detayları:');
        console.log('   - Error:', error.response.data.error);
        console.log('   - Details:', error.response.data.details);
        console.log('   - Type:', error.response.data.type);
        console.log('   - Timestamp:', error.response.data.timestamp);
      }
      
      console.log('❌ Error message:', error.message);
      console.log('❌ Error code:', error.code);
    }

    // 3. Debug endpoint'ini test et
    console.log('\n3️⃣ Debug Endpoint Testi...');
    try {
      const debugResponse = await axios.get(`${BASE_URL}/api/analysis/debug/${document._id}`);
      console.log('✅ Debug endpoint başarılı:', debugResponse.status);
      console.log('📊 Döküman durumu:', debugResponse.data.document?.status);
      console.log('📝 Çıkarılan metin uzunluğu:', debugResponse.data.extraction?.textLength);
      
    } catch (debugError) {
      console.log('❌ Debug endpoint hatası:', debugError.response?.status, debugError.response?.data?.error || debugError.message);
    }

    console.log('\n🎉 Soru endpoint testi tamamlandı!');

  } catch (error) {
    console.error('❌ Genel test hatası:', error.message);
  }
}

// Test'i çalıştır
testQuestionEndpoint();
