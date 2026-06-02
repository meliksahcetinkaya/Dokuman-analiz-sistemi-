const express = require('express');
const router = express.Router();
const Document = require('../models/Document');
const ollamaService = require('../services/ollamaService');
const { authenticateToken, optionalAuth } = require('../middleware/auth');
const fs = require('fs');
const path = require('path');
const mammoth = require('mammoth');
const pdfParse = require('pdf-parse');
const xlsx = require('xlsx');
const iconv = require('iconv-lite');

// Alternatif PDF metin çıkarma fonksiyonu
async function extractTextFromPDFAlternative(fileBuffer) {
  try {
    console.log('🔄 Alternatif PDF işleme deneniyor...');
    
    // PDF.js kullanarak metin çıkar
    const pdfjsLib = require('pdfjs-dist/legacy/build/pdf.js');
    
    // PDF'i yükle
    const loadingTask = pdfjsLib.getDocument({ data: fileBuffer });
    const pdf = await loadingTask.promise;
    
    console.log(`📄 PDF yüklendi: ${pdf.numPages} sayfa`);
    
    let fullText = '';
    
    // Her sayfadan metin çıkar
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      
      const pageText = textContent.items
        .map(item => item.str)
        .join(' ');
      
      fullText += pageText + '\n';
      console.log(`📝 Sayfa ${pageNum}: ${pageText.length} karakter`);
    }
    
    console.log(`✅ Alternatif yöntemle toplam ${fullText.length} karakter çıkarıldı`);
    return fullText;
    
  } catch (error) {
    console.error('❌ Alternatif PDF işleme hatası:', error);
    throw error;
  }
}

// Basit PDF metin çıkarma fonksiyonu (fallback)
async function extractTextFromPDFSimple(fileBuffer) {
  try {
    console.log('🔄 Basit PDF işleme deneniyor...');
    
    // pdf-parse ile tekrar dene
    const pdfData = await pdfParse(fileBuffer);
    
    if (pdfData.text && pdfData.text.trim().length > 0) {
      console.log(`✅ Basit yöntemle metin çıkarıldı: ${pdfData.text.length} karakter`);
      return pdfData.text;
    }
    
    throw new Error('Metin çıkarılamadı');
  } catch (error) {
    console.error('❌ Basit PDF işleme hatası:', error);
    throw error;
  }
}

// POST /api/analysis/analyze/:id - Döküman analizi
router.post('/analyze/:id', optionalAuth, async (req, res) => {
  try {
    console.log(`🔍 Analiz başlatılıyor: ${req.params.id}`);
    console.log(`📋 Request headers:`, req.headers);
    console.log(`🔐 Authorization header:`, req.headers.authorization);
    console.log(`📋 Request body:`, req.body);
    
    const document = await Document.findById(req.params.id);
    
    if (!document) {
      console.log(`❌ Döküman bulunamadı: ${req.params.id}`);
      return res.status(404).json({ error: 'Döküman bulunamadı' });
    }

    console.log(`📄 Döküman bulundu: ${document.title}`);
    console.log(`📊 Mevcut durum: ${document.status}`);
    console.log(`📊 Mevcut analiz:`, document.analysis);
    console.log(`📁 Dosya yolu: ${document.filePath}`);
    console.log(`📁 Dosya türü: ${document.fileType}`);

    // Döküman zaten analiz edilmişse, mevcut analizi döndür
    if (document.status === 'analyzed' && document.analysis && document.analysis.summary) {
      console.log(`✅ Döküman zaten analiz edilmiş: ${document.title}`);
      return res.json({
        message: 'Döküman zaten analiz edilmiş',
        analysis: document.analysis
      });
    }

    console.log(`📄 Döküman analiz ediliyor: ${document.title} (${document.fileType})`);

    // Döküman içeriğini çıkar
    let content = '';
    
    if (document.extractedText && document.extractedText.trim().length > 50) {
      content = document.extractedText;
      console.log(`📝 Mevcut metin kullanılıyor (${content.length} karakter)`);
    } else {
      // Eğer metin çok kısaysa veya yoksa, dosyadan yeniden çıkar
      console.log(`🔧 Mevcut metin çok kısa (${document.extractedText?.length || 0} karakter), dosyadan yeniden çıkarılıyor...`);
      
      try {
        content = await extractTextFromFile(document.filePath, document.fileType);
        console.log(`✅ Metin çıkarma başarılı: ${content.length} karakter`);
        
        // Çıkarılan metni kaydet
        document.extractedText = content;
        await document.save();
        console.log(`💾 Yeni metin kaydedildi (${content.length} karakter)`);
        
      } catch (extractError) {
        console.error('❌ Metin çıkarma hatası:', extractError);
        console.error('❌ Extract error stack:', extractError.stack);
        
        // Hata durumunda dökümanı error olarak işaretle
        document.status = 'error';
        document.analysis = {
          error: extractError.message,
          errorType: extractError.name,
          errorAt: new Date()
        };
        await document.save();
        
        return res.status(400).json({ 
          error: 'Dökümandan metin çıkarılamadı',
          details: extractError.message,
          type: extractError.name
        });
      }
    }

    if (!content || content.trim().length === 0) {
      console.log(`❌ Metin çıkarılamadı: ${document.title}`);
      
      // Hata durumunda dökümanı error olarak işaretle
      document.status = 'error';
      document.analysis = {
        error: 'Metin çıkarılamadı',
        errorType: 'TextExtractionError',
        errorAt: new Date()
      };
      await document.save();
      
      return res.status(400).json({ 
        error: 'Dökümandan metin çıkarılamadı',
        details: 'Çıkarılan metin boş veya çok kısa',
        type: 'EmptyTextError'
      });
    }

    // AI ile analiz
    console.log(`🤖 AI analizi başlatılıyor...`);
    console.log(`📝 Analiz edilecek metin uzunluğu: ${content.length} karakter`);
    console.log(`📝 Metin örneği: "${content.substring(0, Math.min(200, content.length))}..."`);
    
    try {
      const analysis = await ollamaService.analyzeDocument(content, document.fileType);
      console.log(`✅ AI analizi tamamlandı:`, analysis);
      
      // Analiz sonucunu kaydet - Özet kısmında üç nokta varsa temizle
      const cleanSummary = analysis.summary ? ollamaService.cleanSummaryText(analysis.summary) : '';
      
      document.analysis = {
        summary: cleanSummary,
        keywords: analysis.keywords,
        topics: analysis.topics,
        documentType: analysis.documentType,
        importantInfo: analysis.importantInfo,
        analyzedAt: new Date(),
        confidence: 0.8
      };
      
      document.status = 'analyzed';
      await document.save();
      console.log(`💾 Analiz sonucu kaydedildi: ${document.title}`);

      res.json({
        message: 'Döküman başarıyla analiz edildi',
        analysis: document.analysis
      });
      
    } catch (aiError) {
      console.error('❌ AI analiz hatası:', aiError);
      console.error('❌ AI error stack:', aiError.stack);
      console.error('❌ AI error message:', aiError.message);
      console.error('❌ AI error name:', aiError.name);
      console.error('❌ AI error code:', aiError.code);
      
      // AI hatası durumunda dökümanı error olarak işaretle
      document.status = 'error';
      document.analysis = {
        error: aiError.message,
        errorType: aiError.name,
        errorCode: aiError.code,
        errorAt: new Date()
      };
      await document.save();
      
      return res.status(500).json({ 
        error: 'AI analizi sırasında hata oluştu',
        details: aiError.message,
        type: aiError.name,
        code: aiError.code
      });
    }

  } catch (error) {
    console.error('❌ Genel analiz hatası:', error);
    console.error('❌ Error stack:', error.stack);
    
    res.status(500).json({ 
      error: 'Döküman analiz edilirken hata oluştu',
      details: error.message,
      type: error.name,
      timestamp: new Date().toISOString()
    });
  }
});

// POST /api/analysis/ask/:id - Döküman hakkında soru sorma
router.post('/ask/:id', optionalAuth, async (req, res) => {
  try {
    const { question } = req.body;
    
    console.log(`❓ Soru soruluyor: "${question}" - Döküman: ${req.params.id}`);
    console.log(`📋 Request headers:`, req.headers);
    console.log(`🔐 Authorization header:`, req.headers.authorization);
    console.log(`📋 Request body:`, req.body);
    
    if (!question || question.trim().length === 0) {
      console.log(`❌ Soru boş: "${question}"`);
      return res.status(400).json({ error: 'Soru boş olamaz' });
    }

    const document = await Document.findById(req.params.id);
    
    if (!document) {
      console.log(`❌ Döküman bulunamadı: ${req.params.id}`);
      return res.status(404).json({ error: 'Döküman bulunamadı' });
    }

    console.log(`📄 Döküman bulundu: ${document.title}`);
    console.log(`📊 Döküman durumu: ${document.status}`);

    // Döküman içeriğini al
    let content = document.extractedText;
    
    if (!content || content.trim().length < 50) {
      // Eğer metin çok kısaysa veya yoksa, çıkar
      console.log(`🔧 Metin çok kısa (${content?.length || 0} karakter), dosyadan yeniden çıkarılıyor: ${document.title}`);
      content = await extractTextFromFile(document.filePath, document.fileType);
      
      if (!content) {
        console.log(`❌ Metin çıkarılamadı: ${document.title}`);
        return res.status(400).json({ error: 'Dökümandan metin çıkarılamadı' });
      }
      
      // Metni kaydet
      document.extractedText = content;
      await document.save();
      console.log(`💾 Yeni metin kaydedildi (${content.length} karakter)`);
    }

    console.log(`📝 Kullanılacak metin uzunluğu: ${content.length} karakter`);

    // AI ile soruyu cevapla
    console.log(`🤖 AI soruyu cevaplıyor...`);
    console.log(`📝 Soru: ${question}`);
    console.log(`📄 Döküman başlığı: ${document.title}`);
    console.log(`📝 Metin örneği: "${content.substring(0, Math.min(200, content.length))}..."`);
    
    try {
      console.log(`🔄 Ollama servis çağrılıyor...`);
      const answer = await ollamaService.askQuestion(question, content, document.title);
      console.log(`✅ Soru cevaplandı: ${answer.substring(0, 100)}...`);

      res.json({
        question,
        answer,
        documentTitle: document.title,
        documentId: document._id,
        timestamp: new Date()
      });
      
    } catch (ollamaError) {
      console.error('❌ Ollama servis hatası:', ollamaError);
      console.error('❌ Ollama error stack:', ollamaError.stack);
      console.error('❌ Ollama error message:', ollamaError.message);
      console.error('❌ Ollama error name:', ollamaError.name);
      console.error('❌ Ollama error code:', ollamaError.code);
      
      // Ollama hatası durumunda özel hata mesajı
      throw new Error(`Ollama servis hatası: ${ollamaError.message}`);
    }

  } catch (error) {
    console.error('❌ Soru cevaplama hatası:', error);
    console.error('❌ Error stack:', error.stack);
    console.error('❌ Error name:', error.name);
    console.error('❌ Error message:', error.message);
    
    // Ollama servis hatası mı kontrol et
    if (error.message.includes('Ollama')) {
      console.error('❌ Ollama servis hatası tespit edildi');
    }
    
    // Daha detaylı hata bilgisi döndür
    res.status(500).json({ 
      error: 'Soru cevaplanırken hata oluştu',
      details: error.message,
      type: error.name,
      timestamp: new Date().toISOString()
    });
  }
});

// GET /api/analysis/debug/:id - Döküman debug bilgileri
router.get('/debug/:id', optionalAuth, async (req, res) => {
  try {
    console.log(`🔍 Debug başlatılıyor: ${req.params.id}`);
    console.log(`📋 Request headers:`, req.headers);
    console.log(`🔐 Authorization header:`, req.headers.authorization);
    
    const document = await Document.findById(req.params.id);
    
    if (!document) {
      console.log(`❌ Döküman bulunamadı: ${req.params.id}`);
      return res.status(404).json({ error: 'Döküman bulunamadı' });
    }

    console.log(`📄 Döküman bulundu: ${document.title}`);
    console.log(`📁 Dosya yolu: ${document.filePath}`);
    console.log(`📋 Dosya türü: ${document.fileType}`);
    console.log(`📊 Dosya boyutu: ${document.fileSize}`);
    console.log(`📊 Döküman durumu: ${document.status}`);
    console.log(`📊 Analiz durumu:`, document.analysis);

    // Dosya varlık kontrolü
    const fileExists = fs.existsSync(document.filePath);
    console.log(`✅ Dosya var mı: ${fileExists}`);

    let fileStats = null;
    if (fileExists) {
      fileStats = fs.statSync(document.filePath);
      console.log(`📊 Dosya istatistikleri:`, fileStats);
    }

    // Metin çıkarma testi
    let extractedText = null;
    let extractionError = null;
    
    if (fileExists) {
      try {
        extractedText = await extractTextFromFile(document.filePath, document.fileType);
        console.log(`✅ Metin çıkarma başarılı: ${extractedText.length} karakter`);
      } catch (error) {
        extractionError = error.message;
        console.log(`❌ Metin çıkarma hatası: ${extractionError}`);
      }
    }

    res.json({
      document: {
        id: document._id,
        title: document.title,
        filePath: document.filePath,
        fileType: document.fileType,
        fileSize: document.fileSize,
        status: document.status,
        analysis: document.analysis
      },
      fileInfo: {
        exists: fileExists,
        stats: fileStats,
        absolutePath: path.resolve(document.filePath)
      },
      extraction: {
        success: !extractionError,
        textLength: extractedText ? extractedText.length : 0,
        error: extractionError,
        sampleText: extractedText ? extractedText.substring(0, 200) + '...' : null
      },
      request: {
        headers: req.headers,
        authorization: req.headers.authorization ? 'Present' : 'Missing'
      }
    });

  } catch (error) {
    console.error('❌ Debug hatası:', error);
    res.status(500).json({ 
      error: 'Debug sırasında hata oluştu',
      details: error.message 
    });
  }
});

// GET /api/analysis/search - Döküman arama
router.get('/search', optionalAuth, async (req, res) => {
  try {
    const { q, type, status, limit = 10 } = req.query;
    
    console.log(`🔍 Arama yapılıyor: "${q}" - Tür: ${type} - Durum: ${status}`);
    
    // Arama filtresi oluştur
    let filter = {};
    
    // Metin araması
    if (q && q.trim().length > 0) {
      filter.$or = [
        { title: { $regex: q, $options: 'i' } },
        { extractedText: { $regex: q, $options: 'i' } },
        { 'analysis.summary': { $regex: q, $options: 'i' } },
        { 'analysis.keywords': { $regex: q, $options: 'i' } },
        { 'analysis.topics': { $regex: q, $options: 'i' } }
      ];
    }
    
    // Dosya türü filtresi
    if (type && type !== 'all') {
      filter.fileType = type;
    }
    
    // Durum filtresi
    if (status && status !== 'all') {
      filter.status = status;
    }
    
    console.log('🔍 Filtre:', filter);
    
    // Dökümanları ara - daha detaylı bilgi ile
    const documents = await Document.find(filter)
      .select('title fileType fileSize status analysis uploadedAt extractedText')
      .sort({ uploadedAt: -1 })
      .limit(parseInt(limit));
    
    console.log(`✅ ${documents.length} döküman bulundu`);
    
    // Her döküman için analiz bilgilerini kontrol et
    const enrichedResults = documents.map(doc => {
      const result = {
        _id: doc._id,
        title: doc.title || 'Başlıksız Döküman',
        fileType: doc.fileType || 'unknown',
        fileSize: doc.fileSize || 0,
        status: doc.status || 'unknown',
        uploadedAt: doc.uploadedAt,
        analysis: null
      };
      
      // Analiz bilgilerini güvenli şekilde ekle
      if (doc.analysis) {
        // Özet kısmında üç nokta varsa temizle
        const cleanSummary = doc.analysis.summary ? ollamaService.cleanSummaryText(doc.analysis.summary) : null;
        
        result.analysis = {
          summary: cleanSummary,
          keywords: Array.isArray(doc.analysis.keywords) ? doc.analysis.keywords : [],
          topics: Array.isArray(doc.analysis.topics) ? doc.analysis.topics : [],
          createdAt: doc.analysis.createdAt || null
        };
      }
      
      return result;
    });
    
    res.json({
      query: q,
      filters: { type, status, limit },
      results: enrichedResults,
      total: enrichedResults.length,
      timestamp: new Date()
    });
    
  } catch (error) {
    console.error('❌ Arama hatası:', error);
    res.status(500).json({ 
      error: 'Arama sırasında hata oluştu',
      details: error.message,
      type: error.name,
      timestamp: new Date().toISOString()
    });
  }
});

// GET /api/analysis/health - Ollama servis durumu
router.get('/health', async (req, res) => {
  try {
    const health = await ollamaService.healthCheck();
    res.json(health);
  } catch (error) {
    res.status(500).json({ 
      status: 'error',
      error: error.message 
    });
  }
});

// GET /api/analysis/models - Kullanılabilir modeller
router.get('/models', async (req, res) => {
  try {
    const health = await ollamaService.healthCheck();
    if (health.status === 'healthy') {
      res.json({
        status: 'success',
        models: health.models
      });
    } else {
      res.status(503).json({
        status: 'error',
        message: 'Ollama servisi kullanılamıyor'
      });
    }
  } catch (error) {
    res.status(500).json({ 
      status: 'error',
      error: error.message 
    });
  }
});

// Dosyadan metin çıkarma fonksiyonu
async function extractTextFromFile(filePath, fileType) {
  try {
    console.log(`🔍 Dosya yolu kontrol ediliyor: ${filePath}`);
    console.log(`📁 Dosya türü: ${fileType}`);
    
    // Dosya yolu kontrolü
    if (!filePath) {
      throw new Error('Dosya yolu tanımlanmamış');
    }
    
    // Dosya var mı kontrol et
    if (!fs.existsSync(filePath)) {
      console.log(`❌ Dosya bulunamadı: ${filePath}`);
      throw new Error(`Dosya bulunamadı: ${filePath}`);
    }
    
    // Dosya boyutu kontrolü
    const stats = fs.statSync(filePath);
    console.log(`📊 Dosya boyutu: ${stats.size} bytes`);
    
    if (stats.size === 0) {
      throw new Error('Dosya boş');
    }

    const fileBuffer = fs.readFileSync(filePath);
    console.log(`📖 Dosya okundu: ${fileBuffer.length} bytes`);

    switch (fileType) {
      case 'pdf':
        console.log('🔍 PDF dosyası işleniyor...');
        let pdfText = '';
        
        try {
          // İlk olarak pdf-parse ile dene
          console.log('🔄 pdf-parse ile deneniyor...');
          const pdfData = await pdfParse(fileBuffer);
          
          if (pdfData.text && pdfData.text.trim().length > 0) {
            pdfText = pdfData.text.trim();
            console.log(`✅ PDF metin çıkarıldı: ${pdfText.length} karakter`);
            console.log(`📄 Sayfa sayısı: ${pdfData.numpages || 'Bilinmiyor'}`);
            
            // Metin çok kısaysa uyarı ver
            if (pdfText.length < 100) {
              console.log(`⚠️ PDF metni çok kısa (${pdfText.length} karakter)`);
              console.log(`📝 Metin örneği: "${pdfText.substring(0, Math.min(200, pdfText.length))}"`);
            }
            
            return pdfText;
          } else {
            console.log('⚠️ pdf-parse metin döndürmedi, alternatif yöntem deneniyor...');
            throw new Error('pdf-parse metin döndürmedi');
          }
          
        } catch (pdfError) {
          console.error('❌ pdf-parse hatası:', pdfError.message);
          
          // Alternatif yöntemleri dene
          try {
            console.log('🔄 Alternatif PDF yöntemi deneniyor...');
            const alternativeText = await extractTextFromPDFAlternative(fileBuffer);
            
            if (alternativeText && alternativeText.trim().length > 0) {
              console.log(`✅ Alternatif yöntemle metin çıkarıldı: ${alternativeText.trim().length} karakter`);
              return alternativeText;
            } else {
              throw new Error('Alternatif yöntem metin döndürmedi');
            }
            
          } catch (altError) {
            console.error('❌ Alternatif yöntem hatası:', altError.message);
            
            // Son çare olarak basit yöntemi dene
            try {
              console.log('🔄 Son çare yöntemi deneniyor...');
              const simpleText = await extractTextFromPDFSimple(fileBuffer);
              
              if (simpleText && simpleText.trim().length > 0) {
                console.log(`✅ Son çare yöntemiyle metin çıkarıldı: ${simpleText.trim().length} karakter`);
                return simpleText;
              } else {
                throw new Error('Son çare yöntemi metin döndürmedi');
              }
              
            } catch (simpleError) {
              console.error('❌ Tüm yöntemler başarısız:', simpleError.message);
              
              // PDF metadata'sını kontrol et
              try {
                const pdfData = await pdfParse(fileBuffer);
                console.log('📋 PDF Metadata bilgileri:');
                console.log('   - Sayfa sayısı:', pdfData.numpages || 'Bilinmiyor');
                console.log('   - Başlık:', pdfData.info?.Title || 'Belirtilmemiş');
                console.log('   - Yazar:', pdfData.info?.Author || 'Belirtilmemiş');
                console.log('   - Oluşturulma:', pdfData.info?.CreationDate || 'Belirtilmemiş');
                
                // Eğer metadata varsa ama metin yoksa, bu bilgileri kullan
                if (pdfData.info && (pdfData.info.Title || pdfData.info.Author)) {
                  const metadataText = `PDF Dökümanı - Başlık: ${pdfData.info.Title || 'Belirtilmemiş'}, Yazar: ${pdfData.info.Author || 'Belirtilmemiş'}, Sayfa Sayısı: ${pdfData.numpages || 'Bilinmiyor'}`;
                  console.log(`📝 Metadata'dan metin oluşturuldu: ${metadataText}`);
                  return metadataText;
                }
              } catch (metaError) {
                console.log('⚠️ Metadata da okunamadı:', metaError.message);
              }
              
              throw new Error(`PDF işlenirken hata oluştu. Tüm yöntemler başarısız oldu. Son hata: ${simpleError.message}`);
            }
          }
        }
        
      case 'docx':
        console.log('🔍 DOCX dosyası işleniyor...');
        const docxResult = await mammoth.extractRawText({ buffer: fileBuffer });
        console.log(`✅ DOCX metin çıkarıldı: ${docxResult.value.length} karakter`);
        return docxResult.value;
        
      case 'xlsx':
        console.log('🔍 XLSX dosyası işleniyor...');
        const workbook = xlsx.read(fileBuffer, { type: 'buffer' });
        let xlsxText = '';
        
        workbook.SheetNames.forEach(sheetName => {
          const sheet = workbook.Sheets[sheetName];
          const sheetData = xlsx.utils.sheet_to_txt(sheet);
          xlsxText += `\n--- ${sheetName} ---\n${sheetData}`;
        });
        
        console.log(`✅ XLSX metin çıkarıldı: ${xlsxText.length} karakter`);
        return xlsxText;
        
      case 'txt':
        console.log('🔍 TXT dosyası işleniyor...');
        // Encoding tespiti ve dönüşümü
        let txtContent = '';
        
        // UTF-8 ile dene
        try {
          txtContent = fileBuffer.toString('utf8');
          if (txtContent.includes('') || txtContent.trim().length === 0) {
            throw new Error('UTF-8 encoding başarısız');
          }
        } catch (utf8Error) {
          console.log('⚠️ UTF-8 encoding başarısız, diğer encodingler deneniyor...');
          
          // Windows-1254 (Turkish) ile dene
          try {
            txtContent = iconv.decode(fileBuffer, 'windows-1254');
            if (txtContent.trim().length === 0) {
              throw new Error('Windows-1254 encoding başarısız');
            }
          } catch (win1254Error) {
            // ISO-8859-9 (Latin-5) ile dene
            try {
              txtContent = iconv.decode(fileBuffer, 'iso-8859-9');
              if (txtContent.trim().length === 0) {
                throw new Error('ISO-8859-9 encoding başarısız');
              }
            } catch (isoError) {
              // Son çare olarak ASCII ile dene
              txtContent = fileBuffer.toString('ascii');
            }
          }
        }
        
        console.log(`✅ TXT metin çıkarıldı: ${txtContent.length} karakter`);
        return txtContent;
        
      default:
        throw new Error(`Desteklenmeyen dosya türü: ${fileType}`);
    }
    
  } catch (error) {
    console.error('❌ Metin çıkarma hatası:', error);
    throw error;
  }
}

module.exports = router; 