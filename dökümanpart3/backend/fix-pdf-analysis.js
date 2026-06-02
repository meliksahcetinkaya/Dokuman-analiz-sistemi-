const axios = require('axios');

// Test konfigürasyonu
const BASE_URL = 'http://localhost:5000';

async function fixPDFAnalysis() {
  console.log('🔧 PDF Analiz Düzeltme Başlatılıyor...\n');

  try {
    // 1. Önce PDF'leri listele
    console.log('1️⃣ PDF Dökümanları Listeleniyor...');
    const pdfResponse = await axios.get(`${BASE_URL}/api/analysis/search?type=pdf`);
    
    if (pdfResponse.data.results.length === 0) {
      console.log('❌ PDF döküman bulunamadı!');
      return;
    }

    console.log(`📄 ${pdfResponse.data.results.length} PDF döküman bulundu\n`);

    // 2. Her PDF'yi yeniden analiz et
    for (let i = 0; i < pdfResponse.data.results.length; i++) {
      const pdf = pdfResponse.data.results[i];
      console.log(`${i + 1}/${pdfResponse.data.results.length} - ${pdf.title} analiz ediliyor...`);
      
      try {
        // Analiz endpoint'ini çağır
        const analysisResponse = await axios.post(`${BASE_URL}/api/analysis/analyze/${pdf._id}`, {}, {
          headers: {
            'Content-Type': 'application/json'
          }
        });

        if (analysisResponse.status === 200) {
          console.log(`   ✅ Analiz başarılı: ${analysisResponse.data.message}`);
          
          // Analiz sonucunu kontrol et
          if (analysisResponse.data.analysis) {
            console.log(`   📊 Özet: ${analysisResponse.data.analysis.summary ? 'Var' : 'Yok'}`);
            console.log(`   🏷️ Anahtar Kelimeler: ${analysisResponse.data.analysis.keywords ? analysisResponse.data.analysis.keywords.length : 0}`);
            console.log(`   📝 Konular: ${analysisResponse.data.analysis.topics ? analysisResponse.data.analysis.topics.length : 0}`);
          }
        } else {
          console.log(`   ❌ Analiz başarısız: ${analysisResponse.status}`);
        }
        
      } catch (error) {
        console.log(`   ❌ Analiz hatası: ${error.response?.data?.error || error.message}`);
      }
      
      console.log(''); // Boş satır
      
      // Kısa bekleme
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    // 3. Son durumu kontrol et
    console.log('3️⃣ Son Durum Kontrol Ediliyor...');
    const finalResponse = await axios.get(`${BASE_URL}/api/analysis/search?type=pdf`);
    
    console.log(`📊 PDF Durumları:`);
    const statusCounts = {};
    finalResponse.data.results.forEach(doc => {
      statusCounts[doc.status] = (statusCounts[doc.status] || 0) + 1;
    });
    
    Object.entries(statusCounts).forEach(([status, count]) => {
      const emoji = status === 'analyzed' ? '✅' : status === 'processing' ? '⏳' : status === 'error' ? '❌' : '❓';
      console.log(`   ${emoji} ${status}: ${count}`);
    });

    console.log('\n🎉 PDF analiz düzeltme tamamlandı!');

  } catch (error) {
    console.error('❌ Genel hata:', error.message);
  }
}

// Script'i çalıştır
fixPDFAnalysis();
