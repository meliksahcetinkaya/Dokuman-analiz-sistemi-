const axios = require('axios');

// Test konfigürasyonu
const BASE_URL = 'http://localhost:5000';

async function testSinglePDF() {
  console.log('🧪 Tek PDF Analiz Testi Başlatılıyor...\n');

  try {
    // 1. PDF'leri listele
    console.log('1️⃣ PDF Dökümanları Listeleniyor...');
    const pdfResponse = await axios.get(`${BASE_URL}/api/analysis/search?type=pdf`);
    
    if (pdfResponse.data.results.length === 0) {
      console.log('❌ PDF döküman bulunamadı!');
      return;
    }

    // İlk PDF'yi seç
    const firstPDF = pdfResponse.data.results[0];
    console.log(`📄 Test edilecek PDF: ${firstPDF.title}`);
    console.log(`🆔 ID: ${firstPDF._id}`);
    console.log(`📁 Tür: ${firstPDF.fileType}`);
    console.log(`📊 Durum: ${firstPDF.status}`);
    console.log(`📁 Dosya yolu: ${firstPDF.filePath || 'Belirtilmemiş'}`);

    // 2. Debug endpoint'ini çağır
    console.log('\n2️⃣ Debug Endpoint Testi...');
    try {
      const debugResponse = await axios.get(`${BASE_URL}/api/analysis/debug/${firstPDF._id}`);
      console.log('✅ Debug endpoint:', debugResponse.status);
      console.log('📊 Debug verisi:', debugResponse.data);
    } catch (debugError) {
      console.log('❌ Debug endpoint hatası:', debugError.response?.status, debugError.response?.data?.error || debugError.message);
    }

    // 3. Analiz endpoint'ini çağır
    console.log('\n3️⃣ Analiz Endpoint Testi...');
    try {
      const analysisResponse = await axios.post(`${BASE_URL}/api/analysis/analyze/${firstPDF._id}`, {}, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      console.log('✅ Analiz endpoint:', analysisResponse.status);
      console.log('📊 Analiz sonucu:', analysisResponse.data);
      
    } catch (analysisError) {
      console.log('❌ Analiz endpoint hatası:', analysisError.response?.status);
      
      if (analysisError.response?.data) {
        console.log('📋 Hata detayları:');
        console.log('   - Error:', analysisError.response.data.error);
        console.log('   - Details:', analysisError.response.data.details);
        console.log('   - Type:', analysisError.response.data.type);
        console.log('   - Timestamp:', analysisError.response.data.timestamp);
      }
    }

    console.log('\n🎉 Tek PDF analiz testi tamamlandı!');

  } catch (error) {
    console.error('❌ Genel test hatası:', error.message);
  }
}

// Test'i çalıştır
testSinglePDF();
