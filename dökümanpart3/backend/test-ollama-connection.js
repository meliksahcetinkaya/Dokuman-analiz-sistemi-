const axios = require('axios');

// Test konfigürasyonu
const OLLAMA_URL = 'http://127.0.0.1:11434';

async function testOllamaConnection() {
  console.log('🧪 Ollama Bağlantı Testi Başlatılıyor...\n');

  try {
    // 1. Basit health check
    console.log('1️⃣ Health Check Testi...');
    try {
      const healthResponse = await axios.get(`${OLLAMA_URL}/api/tags`, { timeout: 10000 });
      console.log('✅ Health check başarılı:', healthResponse.status);
      console.log('📊 Modeller:', healthResponse.data.models?.length || 0);
    } catch (error) {
      console.log('❌ Health check hatası:', error.message);
    }

    // 2. Generate API testi
    console.log('\n2️⃣ Generate API Testi...');
    try {
      const generateResponse = await axios.post(`${OLLAMA_URL}/api/generate`, {
        model: 'llama2:latest',
        prompt: 'Merhaba, bu bir test mesajıdır. Lütfen "Test başarılı" yanıtını ver.',
        stream: false,
        options: {
          temperature: 0.7,
          top_p: 0.9,
          max_tokens: 100
        }
      }, {
        timeout: 30000,
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });

      console.log('✅ Generate API başarılı:', generateResponse.status);
      console.log('📝 Yanıt:', generateResponse.data.response);
      
    } catch (error) {
      console.log('❌ Generate API hatası:', error.message);
      console.log('❌ Error code:', error.code);
      console.log('❌ Error status:', error.response?.status);
      console.log('❌ Error data:', error.response?.data);
      
      if (error.code === 'ECONNREFUSED') {
        console.log('🔍 ECONNREFUSED hatası - Ollama servisi çalışmıyor olabilir');
      } else if (error.code === 'ETIMEDOUT') {
        console.log('🔍 ETIMEDOUT hatası - Ollama servisi yanıt vermiyor');
      }
    }

    // 3. Model listesi testi
    console.log('\n3️⃣ Model Listesi Testi...');
    try {
      const modelsResponse = await axios.get(`${OLLAMA_URL}/api/tags`, { timeout: 10000 });
      console.log('✅ Model listesi başarılı:', modelsResponse.status);
      
      if (modelsResponse.data.models && modelsResponse.data.models.length > 0) {
        console.log('📚 Mevcut modeller:');
        modelsResponse.data.models.forEach((model, index) => {
          console.log(`   ${index + 1}. ${model.name} (${model.size} bytes)`);
        });
      } else {
        console.log('⚠️ Hiç model bulunamadı!');
      }
      
    } catch (error) {
      console.log('❌ Model listesi hatası:', error.message);
    }

    // 4. Ping testi
    console.log('\n4️⃣ Ping Testi...');
    try {
      const pingResponse = await axios.get(`${OLLAMA_URL}/api/version`, { timeout: 10000 });
      console.log('✅ Ping başarılı:', pingResponse.status);
      console.log('📊 Ollama versiyonu:', pingResponse.data.version);
      
    } catch (error) {
      console.log('❌ Ping hatası:', error.message);
    }

    console.log('\n🎉 Ollama bağlantı testi tamamlandı!');

  } catch (error) {
    console.error('❌ Genel test hatası:', error.message);
  }
}

// Test'i çalıştır
testOllamaConnection();
