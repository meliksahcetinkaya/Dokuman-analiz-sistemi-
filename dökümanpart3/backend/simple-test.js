const ollamaService = require('./services/ollamaService');

async function simpleTest() {
  try {
    console.log('🧪 Basit Test Başlatılıyor...\n');
    
    // 1. Health check
    console.log('1️⃣ Health Check...');
    const health = await ollamaService.healthCheck();
    console.log('✅ Health:', health.status);
    console.log('');
    
    // 2. Basit soru
    console.log('2️⃣ Basit Soru...');
    const testContent = 'Bu bir test metnidir. Yapay zeka teknolojileri hakkında bilgi içerir.';
    const answer = await ollamaService.askQuestion('Bu metin ne hakkında?', testContent, 'Test Dökümanı');
    console.log('✅ Cevap:', answer.substring(0, 100) + '...');
    console.log('');
    
    console.log('🎉 Test başarılı!');
    
  } catch (error) {
    console.error('❌ Test hatası:', error.message);
    console.error('❌ Error stack:', error.stack);
  }
}

simpleTest();
