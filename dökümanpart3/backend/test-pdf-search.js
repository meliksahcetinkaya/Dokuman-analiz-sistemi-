const axios = require('axios');

// Test konfigürasyonu
const BASE_URL = 'http://localhost:5000';

async function testPDFSearch() {
  console.log('🧪 PDF Arama Detay Testi Başlatılıyor...\n');

  try {
    // 1. Sadece PDF dosyalarını getir
    console.log('1️⃣ PDF Dosyaları Testi...');
    try {
      const pdfResponse = await axios.get(`${BASE_URL}/api/analysis/search?type=pdf`);
      console.log('✅ PDF arama:', pdfResponse.status);
      console.log(`📊 ${pdfResponse.data.total} PDF döküman bulundu`);
      
      if (pdfResponse.data.results && pdfResponse.data.results.length > 0) {
        console.log('\n📄 PDF Döküman Detayları:');
        pdfResponse.data.results.forEach((doc, index) => {
          console.log(`  ${index + 1}. ${doc.title}`);
          console.log(`     Tür: ${doc.fileType}, Durum: ${doc.status}`);
          console.log(`     Boyut: ${doc.fileSize} bytes`);
          console.log(`     Analiz: ${doc.analysis ? 'Var' : 'Yok'}`);
          if (doc.analysis) {
            console.log(`     Özet: ${doc.analysis.summary ? 'Var' : 'Yok'}`);
            console.log(`     Anahtar Kelimeler: ${doc.analysis.keywords ? doc.analysis.keywords.length : 0}`);
          }
          console.log('');
        });
      }
    } catch (error) {
      console.log('❌ PDF arama hatası:', error.response?.status, error.response?.data?.error || error.message);
    }

    // 2. Tüm dökümanları getir ve PDF'leri say
    console.log('2️⃣ Tüm Dökümanlar Testi...');
    try {
      const allResponse = await axios.get(`${BASE_URL}/api/analysis/search`);
      console.log('✅ Tüm dökümanlar:', allResponse.status);
      console.log(`📊 Toplam ${allResponse.data.total} döküman bulundu`);
      
      const pdfCount = allResponse.data.results.filter(doc => doc.fileType === 'pdf').length;
      const docxCount = allResponse.data.results.filter(doc => doc.fileType === 'docx').length;
      const txtCount = allResponse.data.results.filter(doc => doc.fileType === 'txt').length;
      const xlsxCount = allResponse.data.results.filter(doc => doc.fileType === 'xlsx').length;
      
      console.log(`📊 Dosya Türleri:`);
      console.log(`   PDF: ${pdfCount}`);
      console.log(`   DOCX: ${docxCount}`);
      console.log(`   TXT: ${txtCount}`);
      console.log(`   XLSX: ${xlsxCount}`);
      
      // PDF'lerin durumlarını kontrol et
      const pdfDocs = allResponse.data.results.filter(doc => doc.fileType === 'pdf');
      if (pdfDocs.length > 0) {
        console.log('\n📄 PDF Durumları:');
        const statusCounts = {};
        pdfDocs.forEach(doc => {
          statusCounts[doc.status] = (statusCounts[doc.status] || 0) + 1;
        });
        Object.entries(statusCounts).forEach(([status, count]) => {
          console.log(`   ${status}: ${count}`);
        });
      }
      
    } catch (error) {
      console.log('❌ Tüm dökümanlar hatası:', error.response?.status, error.response?.data?.error || error.message);
    }

    // 3. MongoDB'den direkt PDF'leri kontrol et
    console.log('3️⃣ MongoDB Direkt Kontrol...');
    try {
      const mongoose = require('mongoose');
      const Document = require('./models/Document');
      
      // MongoDB'ye bağlan
      await mongoose.connect('mongodb://localhost:27017/dokuman-analiz');
      
      // PDF'leri say
      const pdfTotal = await Document.countDocuments({ fileType: 'pdf' });
      const pdfAnalyzed = await Document.countDocuments({ fileType: 'pdf', status: 'analyzed' });
      const pdfProcessing = await Document.countDocuments({ fileType: 'pdf', status: 'processing' });
      const pdfError = await Document.countDocuments({ fileType: 'pdf', status: 'error' });
      
      console.log(`📊 MongoDB PDF Sayıları:`);
      console.log(`   Toplam PDF: ${pdfTotal}`);
      console.log(`   Analiz Edildi: ${pdfAnalyzed}`);
      console.log(`   İşleniyor: ${pdfProcessing}`);
      console.log(`   Hata: ${pdfError}`);
      
      // Örnek PDF dökümanı getir
      const samplePDF = await Document.findOne({ fileType: 'pdf' });
      if (samplePDF) {
        console.log('\n📄 Örnek PDF Döküman:');
        console.log(`   ID: ${samplePDF._id}`);
        console.log(`   Başlık: ${samplePDF.title}`);
        console.log(`   Durum: ${samplePDF.status}`);
        console.log(`   Analiz: ${samplePDF.analysis ? 'Var' : 'Yok'}`);
      }
      
      await mongoose.disconnect();
      
    } catch (error) {
      console.log('❌ MongoDB kontrol hatası:', error.message);
    }

    console.log('\n🎉 PDF arama testi tamamlandı!');

  } catch (error) {
    console.error('❌ Genel test hatası:', error.message);
  }
}

// Test'i çalıştır
testPDFSearch();
