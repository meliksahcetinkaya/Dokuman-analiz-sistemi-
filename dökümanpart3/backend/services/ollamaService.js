const axios = require('axios');

class OllamaService {
  constructor() {
    this.baseURL = process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434';
    // Mevcut modeli kullan (daha sonra 7B modeli yüklenecek)
    this.model = process.env.OLLAMA_MODEL || 'llama2:latest';
    
    // IPv6/IPv4 uyumsuzluğunu önlemek için 127.0.0.1 kullan
    if (this.baseURL.includes('localhost')) {
      this.baseURL = this.baseURL.replace('localhost', '127.0.0.1');
    }
  }

  // Ollama API'ye istek gönderme
  async generateResponse(prompt, context = '', retryCount = 0) {
    const maxRetries = 2;
    
    try {
      console.log(`🤖 Ollama API'ye istek gönderiliyor: ${this.baseURL} (Deneme: ${retryCount + 1}/${maxRetries + 1})`);
      console.log(`📝 Prompt uzunluğu: ${prompt.length} karakter`);
      console.log(`🤖 Kullanılacak model: ${this.model}`);
      console.log(`🌐 Base URL: ${this.baseURL}`);
      console.log(`🔄 Retry count: ${retryCount}`);
      
      const fullPrompt = context ? `${context}\n\nSoru: ${prompt}\n\nCevap:` : prompt;
      
      const requestData = {
        model: this.model,
        prompt: fullPrompt,
        stream: false,
        options: {
          temperature: 0.2, // Daha düşük temperature = daha tutarlı yanıtlar
          top_p: 0.7, // Daha düşük top_p = daha odaklı yanıtlar
          max_tokens: 800, // Daha uzun yanıtlar = daha detaylı özet
          num_predict: 600, // Maksimum token sayısı
          repeat_penalty: 1.2, // Tekrarları önle
          stop: ["\n\n", "ÖZET:", "ANAHTAR KELİMELER:", "ANA KONULAR:", "DÖKÜMAN TÜRÜ:", "ÖNEMLİ BİLGİLER:", "Summary:", "Keywords:", "Topics:", "Document Type:", "Important Info:"] // Belirli kelimelerde dur
        }
      };
      
      console.log(`📤 Request data:`, JSON.stringify(requestData, null, 2));
      console.log(`🌐 Full URL: ${this.baseURL}/api/generate`);
      
      const response = await axios.post(`${this.baseURL}/api/generate`, requestData, {
        timeout: 60000, // 1 dakika timeout (daha hızlı yanıt için)
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });

      console.log(`✅ Ollama API yanıt verdi: ${response.data.response?.length || 0} karakter`);
      console.log(`📊 Response status: ${response.status}`);
      console.log(`📊 Response headers:`, response.headers);
      return response.data.response;
    } catch (error) {
      console.error(`❌ Ollama API Error (Deneme ${retryCount + 1}):`, error.message);
      console.error('❌ Error details:', {
        code: error.code,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        message: error.message,
        name: error.name,
        stack: error.stack
      });
      
      // Retry mekanizması
      if (retryCount < maxRetries && (error.code === 'ETIMEDOUT' || error.code === 'ECONNABORTED')) {
        console.log(`🔄 Timeout hatası, ${retryCount + 1}. kez tekrar deneniyor...`);
        await new Promise(resolve => setTimeout(resolve, 2000)); // 2 saniye bekle
        return this.generateResponse(prompt, context, retryCount + 1);
      }
      
      if (error.code === 'ECONNREFUSED') {
        console.error('🔍 ECONNREFUSED hatası tespit edildi');
        console.error('🔍 Ollama servisi çalışmıyor olabilir');
        console.error('🔍 Base URL:', this.baseURL);
        console.error('🔍 Error code:', error.code);
        console.error('🔍 Error message:', error.message);
        throw new Error('Ollama servisine bağlanılamıyor. Ollama çalışıyor mu?');
      } else if (error.code === 'ETIMEDOUT' || error.code === 'ECONNABORTED') {
        console.error('🔍 Timeout hatası tespit edildi');
        throw new Error('Ollama servisi yanıt vermiyor. Timeout hatası. Lütfen tekrar deneyin.');
      } else if (error.response?.status === 404) {
        console.error('🔍 404 hatası tespit edildi - Model bulunamadı');
        throw new Error('Ollama modeli bulunamadı. Lütfen modeli yükleyin.');
      } else if (error.response?.status === 500) {
        console.error('🔍 500 hatası tespit edildi - Ollama iç hatası');
        throw new Error('Ollama servisinde iç hata oluştu. Lütfen tekrar deneyin.');
      } else {
        console.error('🔍 Bilinmeyen hata türü');
        console.error('🔍 Error code:', error.code);
        console.error('🔍 Error status:', error.response?.status);
        throw new Error(`AI servisi hatası: ${error.message}`);
      }
    }
  }

  // Döküman analizi için özel prompt
  async analyzeDocument(content, documentType) {
    const analysisPrompt = `SEN BİR TÜRKÇE DOKÜMAN ANALİZ UZMANISIN!

Aşağıdaki ${documentType} dökümanını analiz et ve KESİNLİKLE SADECE TÜRKÇE olarak yanıt ver.

Lütfen şu formatta yanıt ver:

ÖZET: [Dökümanın tam ve kapsamlı özeti - SADECE TÜRKÇE - Metni kesme, üç nokta koyma, tam bir özet çıkar]

ANAHTAR KELİMELER: 
- [kelime1]
- [kelime2]
- [kelime3]
- [kelime4]
- [kelime5]

ANA KONULAR:
- [konu1]
- [konu2]
- [konu3]

DÖKÜMAN TÜRÜ: [Dökümanın türü ve amacı - SADECE TÜRKÇE]

ÖNEMLİ BİLGİLER:
- [önemli tarih/sayı/bilgi1]
- [önemli tarih/sayı/bilgi2]
- [önemli tarih/sayı/bilgi3]

ÖNEMLİ KURALLAR:
1. KESİNLİKLE SADECE TÜRKÇE yaz, İngilizce kelime kullanma!
2. ÖZET kısmında metni kesme, üç nokta (...) koyma, tam ve kapsamlı bir özet çıkar
3. Özet en az 4-5 cümle olmalı ve dökümanın ana fikrini tam olarak yansıtmalı
4. İngilizce yazarsan hata yapmış olursun!
5. Teknik terimler varsa Türkçe karşılığını bul veya açıkla
6. Hiçbir şekilde İngilizce kelime, cümle veya ifade kullanma!

Döküman içeriği:
${content}

Analiz (SADECE TÜRKÇE):`;

    try {
      const analysis = await this.generateResponse(analysisPrompt);
      return this.parseAnalysis(analysis);
    } catch (error) {
      throw error;
    }
  }

  // Döküman hakkında soru sorma
  async askQuestion(question, documentContent, documentTitle) {
    console.log(`🤖 AskQuestion fonksiyonu başlatılıyor...`);
    console.log(`📝 Soru: ${question}`);
    console.log(`📄 Döküman başlığı: ${documentTitle}`);
    console.log(`📝 Döküman içeriği uzunluğu: ${documentContent?.length || 0} karakter`);
    console.log(`🌐 Base URL: ${this.baseURL}`);
    console.log(`🤖 Model: ${this.model}`);
    
    const questionPrompt = `SEN BİR TÜRKÇE DOKÜMAN ANALİZ UZMANISIN! 

Aşağıdaki döküman hakkında sorulan soruyu KESİNLİKLE SADECE TÜRKÇE olarak cevapla.

DÖKÜMAN BAŞLIĞI: ${documentTitle}

DÖKÜMAN İÇERİĞİ:
${documentContent}

SORU: ${question}

ÖNEMLİ KURALLAR:
1. Sadece dökümanda bulunan bilgileri kullan
2. Eğer dökümanda cevap yoksa, "Bu bilgi dökümanda bulunmuyor" de
3. KESİNLİKLE SADECE TÜRKÇE yaz - İngilizce kelime kullanma!
4. Mümkünse dökümandan alıntı yap
5. Kısa ve öz cevap ver (maksimum 3-4 cümle)
6. İngilizce yazarsan hata yapmış olursun!
7. Cevabında hiçbir İngilizce kelime kullanma, tamamen Türkçe olmalı!
8. Eğer teknik terim varsa, Türkçe karşılığını bul veya açıkla
9. Hiçbir şekilde İngilizce kelime, cümle veya ifade kullanma!
10. Cevabın tamamen Türkçe olması zorunlu!

CEVAP (SADECE TÜRKÇE):`;

    console.log(`📤 Prompt hazırlandı, uzunluk: ${questionPrompt.length} karakter`);
    console.log(`🔄 generateResponse çağrılıyor...`);

    try {
      const answer = await this.generateResponse(questionPrompt);
      console.log(`✅ generateResponse başarılı, yanıt uzunluğu: ${answer?.length || 0} karakter`);
      return answer;
    } catch (error) {
      console.error('❌ generateResponse hatası:', error);
      console.error('❌ Error details:', {
        message: error.message,
        name: error.name,
        code: error.code,
        stack: error.stack
      });
      throw error;
    }
  }

  // Analiz sonucunu parse etme
  parseAnalysis(analysis) {
    try {
      const result = {
        summary: '',
        keywords: [],
        topics: [],
        documentType: '',
        importantInfo: []
      };

      // Daha gelişmiş parsing için regex kullan
      const lines = analysis.split('\n').map(line => line.trim()).filter(line => line.length > 0);
      
      let currentSection = '';
      
      for (const line of lines) {
        const lowerLine = line.toLowerCase();
        
        if (lowerLine.includes('özet:') || lowerLine.includes('summary:')) {
          currentSection = 'summary';
          result.summary = line.replace(/^.*?:/, '').trim();
        } else if (lowerLine.includes('anahtar kelimeler:') || lowerLine.includes('keywords:')) {
          currentSection = 'keywords';
        } else if (lowerLine.includes('ana konular:') || lowerLine.includes('topics:')) {
          currentSection = 'topics';
        } else if (lowerLine.includes('döküman türü:') || lowerLine.includes('document type:')) {
          currentSection = 'documentType';
          result.documentType = line.replace(/^.*?:/, '').trim();
        } else if (lowerLine.includes('önemli bilgiler:') || lowerLine.includes('important info:')) {
          currentSection = 'importantInfo';
        } else if (line.startsWith('-') || line.startsWith('•') || line.startsWith('*')) {
          const cleanItem = line.replace(/^[-•*]\s*/, '').trim();
          
          if (currentSection === 'keywords' && cleanItem) {
            result.keywords.push(cleanItem);
          } else if (currentSection === 'topics' && cleanItem) {
            result.topics.push(cleanItem);
          } else if (currentSection === 'importantInfo' && cleanItem) {
            result.importantInfo.push(cleanItem);
          }
        } else if (currentSection === 'summary' && !result.summary && line.length > 10) {
          // Özet bölümünde tek satır varsa
          result.summary = line;
        } else if (currentSection === 'documentType' && !result.documentType && line.length > 5) {
          // Döküman türü bölümünde tek satır varsa
          result.documentType = line;
        }
      }

      // Eğer parse edilemezse, ham metni özet olarak kullan
      if (!result.summary && analysis.length > 0) {
        const rawSummary = analysis.substring(0, 300);
        result.summary = this.cleanSummaryText(rawSummary);
        
        // Eğer özet çok kısaysa, daha fazla içerik ekle
        if (result.summary.length < 100) {
          const moreContent = this.cleanSummaryText(analysis.substring(300, 600));
          if (moreContent && moreContent.length > 30) {
            result.summary += ' ' + moreContent;
          }
        }
      }

      // Özet kısmında üç nokta varsa temizle
      if (result.summary) {
        result.summary = this.cleanSummaryText(result.summary);
        
        // Eğer özet çok kısaysa, daha fazla içerik ekle
        if (result.summary.length < 150) {
          const moreContent = this.cleanSummaryText(analysis.substring(200, 500));
          
          if (moreContent && moreContent.length > 20) {
            result.summary += ' ' + moreContent;
          }
        }
        
        // Özet sonunda nokta yoksa ekle
        if (result.summary && !result.summary.endsWith('.') && !result.summary.endsWith('!') && !result.summary.endsWith('?')) {
          result.summary += '.';
        }
        
        // Son kontrol: Özet hala çok kısaysa ve üç nokta içeriyorsa, daha fazla içerik ekle
        if (result.summary.length < 200 && (result.summary.includes('...') || result.summary.includes('…'))) {
          const additionalContent = this.cleanSummaryText(analysis.substring(500, 800));
          if (additionalContent && additionalContent.length > 40) {
            result.summary = result.summary.replace(/\.{3,}/g, '').replace(/…/g, '') + ' ' + additionalContent;
          }
        }
      }

      return result;
    } catch (error) {
      console.error('Analysis parsing error:', error);
      return {
        summary: analysis,
        keywords: [],
        topics: [],
        documentType: '',
        importantInfo: []
      };
    }
  }

  // Özet metnini temizleme yardımcı fonksiyonu
  cleanSummaryText(text) {
    if (!text) return '';
    
    return text
      .replace(/\.{3,}/g, '') // Üç veya daha fazla nokta
      .replace(/…/g, '') // Unicode üç nokta
      .replace(/\.\.\./g, '') // Üç nokta
      .replace(/\.\./g, '.') // İki nokta
      .replace(/\s+/g, ' ') // Fazla boşlukları temizle
      .trim();
  }

  // Ollama servisinin çalışıp çalışmadığını kontrol etme
  async healthCheck() {
    try {
      console.log(`🔍 Ollama servis kontrol ediliyor: ${this.baseURL}`);
      
      // Önce mevcut URL ile dene
      let response;
      try {
        response = await axios.get(`${this.baseURL}/api/tags`, {
          timeout: 10000,
          headers: {
            'Accept': 'application/json'
          }
        });
        console.log(`✅ Ollama servisi yanıt verdi: ${this.baseURL}`);
      } catch (error) {
        console.log(`⚠️ İlk URL başarısız: ${this.baseURL} - ${error.message}`);
        
        // Eğer localhost çalışmazsa, 127.0.0.1 ile dene
        if (this.baseURL.includes('localhost')) {
          const altURL = this.baseURL.replace('localhost', '127.0.0.1');
          console.log(`🔄 Alternatif URL deneniyor: ${altURL}`);
          try {
            response = await axios.get(`${altURL}/api/tags`, {
              timeout: 10000,
              headers: {
                'Accept': 'application/json'
              }
            });
            console.log(`✅ Alternatif URL başarılı: ${altURL}`);
            
            // Başarılı URL'i güncelle
            this.baseURL = altURL;
          } catch (altError) {
            console.log(`❌ Alternatif URL de başarısız: ${altURL} - ${altError.message}`);
            throw altError;
          }
        } else {
          throw error;
        }
      }
      
      // Model kontrolü
      const models = response.data.models || [];
      console.log(`📚 Kullanılabilir modeller: ${models.map(m => m.name).join(', ')}`);
      
      // Seçili model var mı kontrol et
      const selectedModel = models.find(m => m.name === this.model);
      if (!selectedModel) {
        console.log(`⚠️ Seçili model bulunamadı: ${this.model}`);
        console.log(`📚 Mevcut modeller: ${models.map(m => m.name).join(', ')}`);
        
        // İlk modeli seç
        if (models.length > 0) {
          this.model = models[0].name;
          console.log(`🔄 Model otomatik seçildi: ${this.model}`);
        }
      }
      
      return {
        status: 'healthy',
        models: models,
        selectedModel: this.model,
        message: 'Ollama servisi çalışıyor'
      };
    } catch (error) {
      console.error('❌ Ollama health check hatası:', error.message);
      return {
        status: 'unhealthy',
        error: error.message,
        message: 'Ollama servisine bağlanılamıyor'
      };
    }
  }
}

module.exports = new OllamaService();
