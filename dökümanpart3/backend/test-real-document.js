const mongoose = require('mongoose');
const Document = require('./models/Document');

// MongoDB bağlantısı
mongoose.connect('mongodb://127.0.0.1:27017/dokuman-analiz-yeni', {
  family: 4,
  dbName: 'dokuman-analiz-yeni',
  directConnection: true,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000
});

async function testRealDocument() {
  try {
    console.log('🔍 Mevcut dökümanlar kontrol ediliyor...\n');
    
    // Tüm dökümanları listele
    const documents = await Document.find({}).limit(5);
    
    if (documents.length === 0) {
      console.log('❌ Hiç döküman bulunamadı!');
      return;
    }
    
    console.log(`📚 ${documents.length} döküman bulundu:\n`);
    
    documents.forEach((doc, index) => {
      console.log(`${index + 1}. ID: ${doc._id}`);
      console.log(`   Başlık: ${doc.title}`);
      console.log(`   Tür: ${doc.fileType}`);
      console.log(`   Durum: ${doc.status}`);
      console.log(`   Boyut: ${doc.fileSize} bytes`);
      console.log(`   Metin uzunluğu: ${doc.extractedText?.length || 0} karakter`);
      console.log(`   Analiz: ${doc.analysis ? 'Var' : 'Yok'}`);
      console.log('');
    });
    
    // İlk dökümanı seç
    const testDocument = documents[0];
    console.log(`🧪 Test için seçilen döküman: ${testDocument.title} (${testDocument._id})`);
    
    // Döküman durumunu kontrol et
    console.log(`📊 Döküman durumu: ${testDocument.status}`);
    if (testDocument.analysis) {
      console.log(`📊 Analiz durumu:`, testDocument.analysis);
    }
    
    // Dosya varlık kontrolü
    const fs = require('fs');
    const fileExists = fs.existsSync(testDocument.filePath);
    console.log(`📁 Dosya var mı: ${fileExists}`);
    if (fileExists) {
      const stats = fs.statSync(testDocument.filePath);
      console.log(`📊 Dosya boyutu: ${stats.size} bytes`);
    }
    
    console.log('\n🎯 Bu döküman ID\'si ile test yapabilirsiniz:');
    console.log(`ID: ${testDocument._id}`);
    
  } catch (error) {
    console.error('❌ Test hatası:', error);
  } finally {
    mongoose.connection.close();
  }
}

// Test'i çalıştır
if (require.main === module) {
  testRealDocument();
}

module.exports = { testRealDocument };
