const ollamaService = require('./services/ollamaService');

async function testAI() {
  console.log('🧪 AI Servis Testi Başlatılıyor...\n');

  try {
    // 1. Health Check
    console.log('1️⃣ Health Check Testi...');
    const health = await ollamaService.healthCheck();
    console.log('✅ Health Check Sonucu:', health);
    console.log('');

    if (health.status !== 'healthy') {
      console.log('❌ Ollama servisi çalışmıyor! Lütfen Ollama\'yı başlatın.');
      return;
    }

    // 2. Döküman Analizi Testi
    console.log('2️⃣ Döküman Analizi Testi...');
    const testContent = `
    Bu bir test dökümanıdır. Bu dökümanda yapay zeka teknolojileri hakkında bilgiler bulunmaktadır.
    
    Ana konular:
    - Makine öğrenmesi
    - Derin öğrenme
    - Doğal dil işleme
    - Bilgisayarlı görü
    
    Önemli tarihler:
    - 1950: İlk AI araştırmaları
    - 1997: Deep Blue satranç oyunu
    - 2012: Derin öğrenme devrimi
    - 2023: ChatGPT yayınlandı
    
    Bu teknolojiler günümüzde birçok alanda kullanılmaktadır.
    `;

    const analysis = await ollamaService.analyzeDocument(testContent, 'txt');
    console.log('✅ Analiz Sonucu:', JSON.stringify(analysis, null, 2));
    console.log('');

    // 3. Soru-Cevap Testi
    console.log('3️⃣ Soru-Cevap Testi...');
    
    const questions = [
      'Bu dökümanda hangi teknolojilerden bahsediliyor?',
      'Hangi önemli tarihler geçiyor?',
      'AI teknolojileri hangi alanlarda kullanılıyor?',
      'ChatGPT ne zaman yayınlandı?'
    ];

    for (const question of questions) {
      console.log(`❓ Soru: ${question}`);
      const answer = await ollamaService.askQuestion(question, testContent, 'AI Teknolojileri Test Dökümanı');
      console.log(`💬 Cevap: ${answer}`);
      console.log('');
    }

    console.log('🎉 Tüm testler başarıyla tamamlandı!');

  } catch (error) {
    console.error('❌ Test hatası:', error.message);
  }
}

// Test'i çalıştır
if (require.main === module) {
  testAI();
}

module.exports = { testAI };
