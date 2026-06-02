import React, { useState, useEffect } from 'react';
import './DocumentAnalysis.css';

const DocumentAnalysis = ({ document, onClose }) => {
  const [analysis, setAnalysis] = useState(null);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isAsking, setIsAsking] = useState(false);
  const [error, setError] = useState('');
  const [analysisHistory, setAnalysisHistory] = useState([]);

  // Özet metnini temizleme yardımcı fonksiyonu
  const cleanSummaryText = (text) => {
    if (!text) return '';
    
    return text
      .replace(/\.{3,}/g, '') // Üç veya daha fazla nokta
      .replace(/…/g, '') // Unicode üç nokta
      .replace(/\.\.\./g, '') // Üç nokta
      .replace(/\.\./g, '.') // İki nokta
      .replace(/\s+/g, ' ') // Fazla boşlukları temizle
      .trim();
  };

  // Döküman analiz etme
  const analyzeDocument = async () => {
    if (!document) return;
    
    setIsAnalyzing(true);
    setError('');
    
    try {
      console.log('🔍 Analiz başlatılıyor...');
      console.log('📄 Döküman ID:', document._id);
      console.log('🔐 Token:', localStorage.getItem('token'));
      
      const response = await fetch(`/api/analysis/analyze/${document._id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      console.log('📡 Response status:', response.status);
      console.log('📡 Response ok:', response.ok);

      if (!response.ok) {
        const errorData = await response.json();
        console.error('❌ API Hatası:', errorData);
        console.error('❌ Response Status:', response.status);
        console.error('❌ Response Headers:', response.headers);
        console.error('❌ Request URL:', response.url);
        
        // Hata mesajını daha iyi parse et
        let errorMessage = 'Analiz sırasında hata oluştu';
        if (errorData && typeof errorData === 'object') {
          if (errorData.error) {
            errorMessage = errorData.error;
          } else if (errorData.message) {
            errorMessage = errorData.message;
          } else if (errorData.details) {
            errorMessage = errorData.details;
          }
        } else if (typeof errorData === 'string') {
          errorMessage = errorData;
        }
        
        throw new Error(errorMessage);
      }

      const data = await response.json();
      console.log('✅ Analiz başarılı:', data);
      setAnalysis(data.analysis);
      
      // Analiz geçmişine ekle
      setAnalysisHistory(prev => [...prev, {
        timestamp: new Date(),
        summary: cleanSummaryText(data.analysis.summary)
      }]);
      
    } catch (err) {
      console.error('❌ Analiz hatası:', err);
      setError(err.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Soru sorma
  const askQuestion = async () => {
    if (!question.trim() || !document) return;
    
    setIsAsking(true);
    setError('');
    
    try {
      console.log('❓ Soru soruluyor...');
      console.log('📄 Döküman ID:', document._id);
      console.log('❓ Soru:', question.trim());
      console.log('🔐 Token:', localStorage.getItem('token'));
      
      const response = await fetch(`/api/analysis/ask/${document._id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ question: question.trim() })
      });

      console.log('📡 Response status:', response.status);
      console.log('📡 Response ok:', response.ok);

      if (!response.ok) {
        const errorData = await response.json();
        console.error('❌ API Hatası:', errorData);
        console.error('❌ Response Status:', response.status);
        console.error('❌ Response Headers:', response.headers);
        console.error('❌ Request URL:', response.url);
        
        // Hata mesajını daha iyi parse et
        let errorMessage = 'Soru cevaplanırken hata oluştu';
        if (errorData && typeof errorData === 'object') {
          if (errorData.error) {
            errorMessage = errorData.error;
          } else if (errorData.message) {
            errorMessage = errorData.message;
          } else if (errorData.details) {
            errorMessage = errorData.details;
          }
        } else if (typeof errorData === 'string') {
          errorMessage = errorData;
        }
        
        throw new Error(errorMessage);
      }

      const data = await response.json();
      console.log('✅ Soru cevaplandı:', data);
      setAnswer(data.answer);
      
      // Soru geçmişine ekle
      setAnalysisHistory(prev => [...prev, {
        timestamp: new Date(),
        question: question.trim(),
        answer: data.answer
      }]);
      
      // Soru input'unu temizle
      setQuestion('');
      
    } catch (err) {
      console.error('❌ Soru hatası:', err);
      setError(err.message);
    } finally {
      setIsAsking(false);
    }
  };

  // Döküman yüklendiğinde otomatik analiz
  useEffect(() => {
    if (document && document.status === 'analyzed' && document.analysis) {
      setAnalysis(document.analysis);
    }
  }, [document]);

  if (!document) return null;

  return (
    <div className="document-analysis">
      <div className="analysis-header">
        <h2>📚 {document.title}</h2>
        <button className="close-btn" onClick={onClose}>✕</button>
      </div>

      <div className="analysis-content">
        {/* Döküman Bilgileri */}
        <div className="document-info">
          <h3>📄 Döküman Bilgileri</h3>
          <div className="info-grid">
            <div className="info-item">
              <span className="label">Dosya Türü:</span>
              <span className="value">{document.fileType.toUpperCase()}</span>
            </div>
            <div className="info-item">
              <span className="label">Boyut:</span>
              <span className="value">{(document.fileSize / 1024 / 1024).toFixed(2)} MB</span>
            </div>
            <div className="info-item">
              <span className="label">Durum:</span>
              <span className={`status ${document.status}`}>
                {document.status === 'analyzed' ? '✅ Analiz Edildi' : 
                 document.status === 'processing' ? '⏳ İşleniyor' : '❌ Hata'}
              </span>
            </div>
            {document.uploadedAt && (
              <div className="info-item">
                <span className="label">Yüklenme:</span>
                <span className="value">{new Date(document.uploadedAt).toLocaleDateString('tr-TR')}</span>
              </div>
            )}
          </div>
        </div>

        {/* Analiz Bölümü */}
        <div className="analysis-section">
          <div className="section-header">
            <h3>🤖 AI Analizi</h3>
            {!analysis && (
              <button 
                className="analyze-btn"
                onClick={analyzeDocument}
                disabled={isAnalyzing}
              >
                {isAnalyzing ? '⏳ Analiz Ediliyor...' : '🔍 Analiz Et'}
              </button>
            )}
          </div>

          {error && (
            <div className="error-message">
              ❌ {error}
            </div>
          )}

          {isAnalyzing && (
            <div className="loading-message">
              <div className="loading-spinner"></div>
              <p>AI dökümanınızı analiz ediyor...</p>
            </div>
          )}

          {analysis && (
            <div className="analysis-results">
              <div className="analysis-item summary-item">
                <h4>📝 Özet</h4>
                <div className="summary-content">
                  <p>{analysis.summary ? cleanSummaryText(analysis.summary) : 'Özet bulunamadı'}</p>
                  <div className="summary-info">
                    <small>💡 Bu özet AI tarafından hazırlanmıştır.</small>
                  </div>
                </div>
              </div>

              {analysis.keywords && analysis.keywords.length > 0 && (
                <div className="analysis-item">
                  <h4>🏷️ Anahtar Kelimeler</h4>
                  <div className="keywords">
                    {analysis.keywords.map((keyword, index) => (
                      <span key={index} className="keyword-tag">{keyword}</span>
                    ))}
                  </div>
                </div>
              )}

              {analysis.topics && analysis.topics.length > 0 && (
                <div className="analysis-item">
                  <h4>📌 Ana Konular</h4>
                  <ul>
                    {analysis.topics.map((topic, index) => (
                      <li key={index}>{topic}</li>
                    ))}
                  </ul>
                </div>
              )}

              {analysis.documentType && (
                <div className="analysis-item">
                  <h4>📋 Döküman Türü</h4>
                  <p>{analysis.documentType}</p>
                </div>
              )}

              {analysis.importantInfo && analysis.importantInfo.length > 0 && (
                <div className="analysis-item">
                  <h4>💡 Önemli Bilgiler</h4>
                  <ul>
                    {analysis.importantInfo.map((info, index) => (
                      <li key={index}>{info}</li>
                    ))}
                  </ul>
                </div>
              )}

              {analysis.analyzedAt && (
                <div className="analysis-item">
                  <h4>⏰ Analiz Zamanı</h4>
                  <p>{new Date(analysis.analyzedAt).toLocaleString('tr-TR')}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Soru-Cevap Bölümü */}
        <div className="qa-section">
          <h3>❓ Döküman Hakkında Soru Sor</h3>
          <div className="qa-input">
            <input
              type="text"
              placeholder="Döküman hakkında bir soru sorun... (örn: Bu dökümanda hangi tarihler geçiyor?)"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && askQuestion()}
            />
            <button 
              className="ask-btn"
              onClick={askQuestion}
              disabled={!question.trim() || isAsking}
            >
              {isAsking ? '⏳ Cevaplanıyor...' : '❓ Soru Sor'}
            </button>
          </div>

          {isAsking && (
            <div className="loading-message">
              <div className="loading-spinner"></div>
              <p>AI sorunuzu cevaplıyor...</p>
            </div>
          )}

          {answer && (
            <div className="answer">
              <h4>💬 Cevap:</h4>
              <p>{answer}</p>
            </div>
          )}
        </div>

        {/* Analiz Geçmişi */}
        {analysisHistory.length > 0 && (
          <div className="history-section">
            <h3>📚 Analiz Geçmişi</h3>
            <div className="history-list">
              {analysisHistory.map((item, index) => (
                <div key={index} className="history-item">
                  <div className="history-time">
                    {item.timestamp.toLocaleTimeString('tr-TR')}
                  </div>
                  <div className="history-content">
                    {item.question && (
                      <div className="history-question">
                        <strong>Soru:</strong> {item.question}
                      </div>
                    )}
                    {item.answer && (
                      <div className="history-answer">
                        <strong>Cevap:</strong> {item.answer}
                      </div>
                    )}
                    {item.summary && (
                      <div className="history-summary">
                        <strong>Özet:</strong> 
                        <div className="summary-content">
                          {cleanSummaryText(item.summary)}
                          <div className="summary-info">
                            <small>💡 AI özeti - Metin kesilmeden sunulmuştur.</small>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DocumentAnalysis;
