const axios = require('axios');

async function testAuth() {
  try {
    console.log('🧪 Auth endpoint testi başlatılıyor...\n');
    
    const BASE_URL = 'http://localhost:5000';
    
    // 1. Test endpoint testi
    console.log('1️⃣ Test endpoint testi...');
    const testResponse = await axios.get(`${BASE_URL}/test`);
    console.log('✅ Test endpoint başarılı:', testResponse.status);
    console.log('📄 Response:', testResponse.data);
    
    // 2. Auth login testi
    console.log('\n2️⃣ Auth login testi...');
    const loginResponse = await axios.post(`${BASE_URL}/api/auth/login`, {
      email: 'admin@zorlu.com',
      password: 'admin123'
    });
    console.log('✅ Login başarılı:', loginResponse.status);
    console.log('📄 Response:', loginResponse.data);
    
  } catch (error) {
    console.error('❌ Hata:', error.message);
    if (error.response) {
      console.error('📊 Status:', error.response.status);
      console.error('📄 Data:', error.response.data);
    }
  }
}

testAuth();
