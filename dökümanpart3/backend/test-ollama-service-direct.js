const ollamaService = require('./services/ollamaService');

async function testOllamaServiceDirect() {
  console.log('🧪 Ollama Servis Doğrudan Testi Başlatılıyor...\n');

  try {
    // 1. Ollama servis instance'ı kontrol et
    console.log('1️⃣ Ollama Servis Instance Kontrol Ediliyor...');
    
    console.log(`🌐 Base URL: ${ollamaService.baseURL}`);
    console.log(`🤖 Model: ${ollamaService.model}`);

    // 2. Basit generateResponse testi
    console.log('\n2️⃣ GenerateResponse Testi...');
    try {
      const simplePrompt = 'Merhaba, bu bir test mesajıdır. Lütfen "Test başarılı" yanıtını ver.';
      console.log(`📝 Test prompt: ${simplePrompt}`);
      
      const response = await ollamaService.generateResponse(simplePrompt);
      console.log(`✅ GenerateResponse başarılı!`);
      console.log(`📝 Yanıt: ${response}`);
      
    } catch (error) {
      console.log('❌ GenerateResponse hatası:', error.message);
      console.log('❌ Error details:', {
        name: error.name,
        code: error.code,
        stack: error.stack
      });
    }

    // 3. AskQuestion testi
    console.log('\n3️⃣ AskQuestion Testi...');
    try {
      const question = 'Bu test ne hakkında?';
      const documentContent = 'Bu bir test dökümanıdır. Test içeriği burada yer almaktadır.';
      const documentTitle = 'Test Dökümanı';
      
      console.log(`📝 Soru: ${question}`);
      console.log(`📄 Döküman başlığı: ${documentTitle}`);
      console.log(`📝 Döküman içeriği: ${documentContent}`);
      
      const answer = await ollamaService.askQuestion(question, documentContent, documentTitle);
      console.log(`✅ AskQuestion başarılı!`);
      console.log(`💬 Cevap: ${answer}`);
      
    } catch (error) {
      console.log('❌ AskQuestion hatası:', error.message);
      console.log('❌ Error details:', {
        name: error.name,
        code: error.code,
        stack: error.stack
      });
    }

    console.log('\n🎉 Ollama servis doğrudan testi tamamlandı!');

  } catch (error) {
    console.error('❌ Genel test hatası:', error.message);
  }
}

// Test'i çalıştır
testOllamaServiceDirect();
