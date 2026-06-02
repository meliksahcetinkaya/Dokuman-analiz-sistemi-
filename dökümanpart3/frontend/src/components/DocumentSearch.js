import React, { useState, useEffect } from 'react';
import './DocumentSearch.css';

const DocumentSearch = ({ onDocumentSelect }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [fileType, setFileType] = useState('all');
  const [status, setStatus] = useState('all');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState('');
  const [showAllResults, setShowAllResults] = useState(false);

  // Sayfa yüklendiğinde tüm dökümanları getir
  useEffect(() => {
    performSearch();
  }, []);

  // Arama yapma
  const performSearch = async () => {
    setIsSearching(true);
    setError('');

    try {
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.append('q', searchQuery.trim());
      if (fileType !== 'all') params.append('type', fileType);
      if (status !== 'all') params.append('status', status);
      params.append('limit', showAllResults ? '50' : '20');

      console.log('🔍 Arama parametreleri:', params.toString());

      const response = await fetch(`/api/analysis/search?${params}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      console.log('📡 Arama response status:', response.status);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('❌ Arama hatası:', errorData);
        throw new Error(errorData.error || `HTTP ${response.status}: Arama sırasında hata oluştu`);
      }

      const data = await response.json();
      console.log('📊 Arama sonuçları:', data);
      
      setSearchResults(data.results || []);
      setError('');

    } catch (err) {
      console.error('❌ Arama hatası:', err);
      setError(err.message);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  // Enter tuşu ile arama
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      performSearch();
    }
  };

  // Döküman seçme
  const handleDocumentSelect = (document) => {
    console.log('📄 Seçilen döküman:', document);
    if (onDocumentSelect) {
      onDocumentSelect(document);
    }
  };

  // Döküman durumunu göster
  const getStatusDisplay = (status) => {
    switch (status) {
      case 'analyzed':
        return '✅ Analiz Edildi';
      case 'processing':
        return '⏳ İşleniyor';
      case 'error':
        return '❌ Hata';
      case 'pending':
        return '⏸️ Bekliyor';
      default:
        return '❓ Bilinmiyor';
    }
  };

  // Dosya boyutunu formatla
  const formatFileSize = (bytes) => {
    if (!bytes || bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Tarihi formatla
  const formatDate = (dateString) => {
    if (!dateString) return 'Tarih yok';
    try {
      return new Date(dateString).toLocaleDateString('tr-TR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return 'Geçersiz tarih';
    }
  };

  // Anahtar kelimeleri güvenli şekilde göster
  const renderKeywords = (keywords) => {
    if (!keywords || !Array.isArray(keywords) || keywords.length === 0) {
      return null;
    }

    return (
      <div className="result-keywords">
        {keywords.slice(0, 5).map((keyword, index) => (
          <span key={index} className="keyword-tag">
            {typeof keyword === 'string' ? keyword : 'Anahtar kelime'}
          </span>
        ))}
        {keywords.length > 5 && (
          <span className="keyword-more">+{keywords.length - 5} daha</span>
        )}
      </div>
    );
  };

  // Özeti güvenli şekilde göster
  const renderSummary = (summary) => {
    if (!summary || typeof summary !== 'string') {
      return null;
    }

    const cleanSummary = summary.replace(/\s+/g, ' ').trim();
    if (cleanSummary.length === 0) return null;

    return (
      <div className="result-summary">
        {cleanSummary.length > 200 
          ? `${cleanSummary.substring(0, 200)}...` 
          : cleanSummary
        }
      </div>
    );
  };

  return (
    <div className="document-search">
      <div className="search-header">
        <h3>🔍 Döküman Ara</h3>
        <button 
          className="close-search-btn"
          onClick={() => onDocumentSelect && onDocumentSelect(null)}
        >
          ❌ Kapat
        </button>
      </div>

      <div className="search-controls">
        {/* Arama kutusu */}
        <div className="search-input-group">
          <input
            type="text"
            placeholder="Döküman adı, içerik veya anahtar kelime ara..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={handleKeyPress}
            className="search-input"
          />
          <button 
            className="search-btn"
            onClick={performSearch}
            disabled={isSearching}
          >
            {isSearching ? '⏳ Aranıyor...' : '🔍 Ara'}
          </button>
        </div>

        {/* Filtreler */}
        <div className="search-filters">
          <select 
            value={fileType} 
            onChange={(e) => setFileType(e.target.value)}
            className="filter-select"
          >
            <option value="all">Tüm Dosya Türleri</option>
            <option value="pdf">PDF</option>
            <option value="docx">DOCX</option>
            <option value="txt">TXT</option>
            <option value="xlsx">XLSX</option>
          </select>

          <select 
            value={status} 
            onChange={(e) => setStatus(e.target.value)}
            className="filter-select"
          >
            <option value="all">Tüm Durumlar</option>
            <option value="analyzed">Analiz Edildi</option>
            <option value="processing">İşleniyor</option>
            <option value="error">Hata</option>
            <option value="pending">Bekliyor</option>
          </select>

          <button 
            className="toggle-results-btn"
            onClick={() => setShowAllResults(!showAllResults)}
          >
            {showAllResults ? '📋 20 Sonuç' : '📋 Tüm Sonuçlar'}
          </button>
        </div>
      </div>

      {/* Hata mesajı */}
      {error && (
        <div className="error-message">
          ❌ {error}
          <button 
            className="retry-btn"
            onClick={performSearch}
          >
            🔄 Tekrar Dene
          </button>
        </div>
      )}

      {/* Arama sonuçları */}
      <div className="search-results">
        {searchResults.length > 0 ? (
          <div className="results-info">
            <p>🔍 <strong>{searchResults.length}</strong> döküman bulundu</p>
          </div>
        ) : null}
        
        {searchResults.length > 0 ? (
          <div className="results-list">
            {searchResults.map((doc) => (
              <div 
                key={doc._id} 
                className="result-item"
                onClick={() => handleDocumentSelect(doc)}
              >
                <div className="result-header">
                  <h4 className="result-title">{doc.title || 'Başlıksız Döküman'}</h4>
                  <span className={`result-status ${doc.status || 'unknown'}`}>
                    {getStatusDisplay(doc.status)}
                  </span>
                </div>
                
                <div className="result-details">
                  <span className="result-type">
                    {doc.fileType ? doc.fileType.toUpperCase() : 'Bilinmiyor'}
                  </span>
                  <span className="result-size">
                    {formatFileSize(doc.fileSize)}
                  </span>
                  <span className="result-date">
                    {formatDate(doc.uploadedAt)}
                  </span>
                </div>

                {renderSummary(doc.analysis?.summary)}
                {renderKeywords(doc.analysis?.keywords)}

                {/* Analiz detayları */}
                {doc.analysis && (
                  <div className="analysis-details">
                    {doc.analysis.topics && doc.analysis.topics.length > 0 && (
                      <div className="result-topics">
                        <strong>Konular:</strong> {doc.analysis.topics.slice(0, 3).join(', ')}
                        {doc.analysis.topics.length > 3 && ` +${doc.analysis.topics.length - 3} daha`}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : searchQuery.trim() && !isSearching ? (
          <div className="no-results">
            <p>🔍 Arama kriterlerine uygun döküman bulunamadı.</p>
            <p>Farklı anahtar kelimeler veya filtreler deneyin.</p>
            <button 
              className="retry-btn"
              onClick={() => {
                setSearchQuery('');
                setFileType('all');
                setStatus('all');
                performSearch();
              }}
            >
              🔄 Tüm Dökümanları Göster
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default DocumentSearch;
