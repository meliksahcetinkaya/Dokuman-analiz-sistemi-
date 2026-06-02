const axios = require('axios');

// Test konfigürasyonu
const BASE_URL = 'http://localhost:5000';

async function testSearch() {
  console.log('🧪 Arama Endpoint Testi Başlatılıyor...\n');

  try {
    // 1. Boş arama (tüm dökümanlar)
    console.log('1️⃣ Boş Arama Testi...');
    try {
      const emptySearchResponse = await axios.get(`${BASE_URL}/api/analysis/search`);
      console.log('✅ Boş arama:', emptySearchResponse.status);
      console.log(`📊 ${emptySearchResponse.data.total} döküman bulundu`);
    } catch (error) {
      console.log('❌ Boş arama hatası:', error.response?.status, error.response?.data?.error || error.message);
    }
    console.log('');

    // 2. Metin araması
    console.log('2️⃣ Metin Arama Testi...');
    try {
      const textSearchResponse = await axios.get(`${BASE_URL}/api/analysis/search?q=test`);
      console.log('✅ Metin arama:', textSearchResponse.status);
      console.log(`📊 "${textSearchResponse.data.query}" için ${textSearchResponse.data.total} döküman bulundu`);
    } catch (error) {
      console.log('❌ Metin arama hatası:', error.response?.status, error.response?.data?.error || error.message);
    }
    console.log('');

    // 3. Dosya türü filtresi
    console.log('3️⃣ Dosya Türü Filtresi Testi...');
    try {
      const typeFilterResponse = await axios.get(`${BASE_URL}/api/analysis/search?type=pdf`);
      console.log('✅ Dosya türü filtresi:', typeFilterResponse.status);
      console.log(`📊 PDF dosyaları için ${typeFilterResponse.data.total} döküman bulundu`);
    } catch (error) {
      console.log('❌ Dosya türü filtresi hatası:', error.response?.status, error.response?.data?.error || error.message);
    }
    console.log('');

    // 4. Durum filtresi
    console.log('4️⃣ Durum Filtresi Testi...');
    try {
      const statusFilterResponse = await axios.get(`${BASE_URL}/api/analysis/search?status=analyzed`);
      console.log('✅ Durum filtresi:', statusFilterResponse.status);
      console.log(`📊 Analiz edilmiş dökümanlar için ${statusFilterResponse.data.total} döküman bulundu`);
    } catch (error) {
      console.log('❌ Durum filtresi hatası:', error.response?.status, error.response?.data?.error || error.message);
    }
    console.log('');

    // 5. Kombine filtre
    console.log('5️⃣ Kombine Filtre Testi...');
    try {
      const combinedFilterResponse = await axios.get(`${BASE_URL}/api/analysis/search?q=test&type=pdf&status=analyzed`);
      console.log('✅ Kombine filtre:', combinedFilterResponse.status);
      console.log(`📊 Kombine filtre için ${combinedFilterResponse.data.total} döküman bulundu`);
      console.log('🔍 Filtreler:', combinedFilterResponse.data.filters);
    } catch (error) {
      console.log('❌ Kombine filtre hatası:', error.response?.status, error.response?.data?.error || error.message);
    }
    console.log('');

    console.log('🎉 Arama testi tamamlandı!');

  } catch (error) {
    console.error('❌ Genel test hatası:', error.message);
  }
}

// Test'i çalıştır
testSearch();
