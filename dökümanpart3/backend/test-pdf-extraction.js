const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');

// PDF metin çıkarma test fonksiyonu
async function testPDFExtraction() {
  console.log('🧪 PDF Metin Çıkarma Testi Başlatılıyor...\n');

  try {
    // 1. Önce mevcut PDF dosyalarını bul
    console.log('1️⃣ PDF Dosyaları Aranıyor...');
    const uploadsDir = path.join(__dirname, 'uploads');
    
    if (!fs.existsSync(uploadsDir)) {
      console.log('❌ Uploads klasörü bulunamadı!');
      return;
    }

    const files = fs.readdirSync(uploadsDir);
    const pdfFiles = files.filter(file => file.toLowerCase().endsWith('.pdf'));
    
    if (pdfFiles.length === 0) {
      console.log('❌ PDF dosyası bulunamadı!');
      return;
    }

    console.log(`📄 ${pdfFiles.length} PDF dosyası bulundu:`);
    pdfFiles.forEach((file, index) => {
      const filePath = path.join(uploadsDir, file);
      const stats = fs.statSync(filePath);
      console.log(`   ${index + 1}. ${file} (${(stats.size / 1024).toFixed(2)} KB)`);
    });

    // 2. Her PDF'yi test et
    for (let i = 0; i < pdfFiles.length; i++) {
      const pdfFile = pdfFiles[i];
      const filePath = path.join(uploadsDir, pdfFile);
      
      console.log(`\n2️⃣ PDF Test ${i + 1}/${pdfFiles.length}: ${pdfFile}`);
      console.log(`📁 Dosya yolu: ${filePath}`);
      
      try {
        // Dosya bilgilerini kontrol et
        const stats = fs.statSync(filePath);
        console.log(`📊 Dosya boyutu: ${stats.size} bytes`);
        
        if (stats.size === 0) {
          console.log('❌ Dosya boş!');
          continue;
        }

        // Dosyayı oku
        const fileBuffer = fs.readFileSync(filePath);
        console.log(`📖 Dosya okundu: ${fileBuffer.length} bytes`);
        
        // PDF'i parse et
        console.log('🔄 PDF parse ediliyor...');
        const pdfData = await pdfParse(fileBuffer);
        
        console.log(`✅ PDF parse başarılı!`);
        console.log(`📄 Sayfa sayısı: ${pdfData.numpages}`);
        console.log(`📝 Metin uzunluğu: ${pdfData.text ? pdfData.text.length : 0} karakter`);
        
        if (pdfData.info) {
          console.log(`📋 Başlık: ${pdfData.info.Title || 'Belirtilmemiş'}`);
          console.log(`👤 Yazar: ${pdfData.info.Author || 'Belirtilmemiş'}`);
          console.log(`📅 Oluşturulma: ${pdfData.info.CreationDate || 'Belirtilmemiş'}`);
        }
        
        // Metin içeriğini kontrol et
        if (pdfData.text && pdfData.text.trim().length > 0) {
          const cleanText = pdfData.text.trim();
          console.log(`📝 Temizlenmiş metin uzunluğu: ${cleanText.length} karakter`);
          
          // İlk 200 karakteri göster
          if (cleanText.length > 200) {
            console.log(`📖 Metin örneği: "${cleanText.substring(0, 200)}..."`);
          } else {
            console.log(`📖 Tam metin: "${cleanText}"`);
          }
          
          // Boşlukları kontrol et
          const words = cleanText.split(/\s+/).filter(word => word.length > 0);
          console.log(`🔤 Kelime sayısı: ${words.length}`);
          
        } else {
          console.log('❌ Metin çıkarılamadı!');
          
          // PDF metadata'sını detaylı kontrol et
          console.log('🔍 PDF Metadata detayları:');
          console.log('   - Text:', pdfData.text ? 'Var' : 'Yok');
          console.log('   - Text length:', pdfData.text ? pdfData.text.length : 0);
          console.log('   - Raw text:', pdfData.text ? pdfData.text.substring(0, 100) : 'Yok');
        }
        
      } catch (error) {
        console.log(`❌ PDF test hatası: ${error.message}`);
        console.log(`   Stack: ${error.stack}`);
      }
    }

    console.log('\n🎉 PDF metin çıkarma testi tamamlandı!');

  } catch (error) {
    console.error('❌ Genel test hatası:', error.message);
  }
}

// Test'i çalıştır
testPDFExtraction();
