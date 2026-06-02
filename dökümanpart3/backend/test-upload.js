const fs = require('fs');
const path = require('path');

// Test dosyası oluştur
const testContent = `Bu bir test dökümanıdır.
Tarih: ${new Date().toISOString()}
Test içeriği: Döküman analiz sistemi test ediliyor.
Bu dosya PDF, Word veya Excel formatında olabilir.`;

const testFilePath = path.join(__dirname, 'uploads', 'test-document.txt');

// Uploads klasörünü oluştur
if (!fs.existsSync(path.join(__dirname, 'uploads'))) {
  fs.mkdirSync(path.join(__dirname, 'uploads'), { recursive: true });
}

// Test dosyasını yaz
fs.writeFileSync(testFilePath, testContent);

console.log('✅ Test dosyası oluşturuldu:', testFilePath);
console.log('📁 Uploads klasörü kontrol edildi');
console.log('🚀 Backend başlatılmaya hazır');

