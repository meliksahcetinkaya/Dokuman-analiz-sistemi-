import React, { useState, useEffect, useCallback } from 'react';
import './App.css';
import logo from './images/logo.png';
import aiAnalysisIcon from './images/ai-analysis.png';
import DocumentAnalysis from './components/DocumentAnalysis';
import DocumentSearch from './components/DocumentSearch';
import ConfirmDialog from './components/ConfirmDialog';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Users, MonitorSmartphone, MessageSquare, Search as SearchIcon, Filter, Zap, FolderOpen, Plug } from 'lucide-react';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [documents, setDocuments] = useState([]);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [uploadForm, setUploadForm] = useState({
    title: '',
    category: '',
    department: '',
    tags: ''
  });
  const [isUploading, setIsUploading] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [documentToDelete, setDocumentToDelete] = useState(null);
  const navigate = useNavigate();

  const fetchDocuments = async () => {
    try {
      const response = await fetch('/api/documents', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setDocuments(data.documents || []);
      }
    } catch (error) {
      console.error('Dökümanlar getirilemedi:', error);
    }
  };

  const handleDeleteClick = (documentId, documentTitle) => {
    setDocumentToDelete({ id: documentId, title: documentTitle });
    setShowConfirmDialog(true);
  };

  const handleDeleteDocument = async () => {
    if (!documentToDelete) return;
    try {
      const response = await fetch(`/api/documents/${documentToDelete.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (response.ok) {
        alert('Döküman başarıyla silindi!');
        fetchDocuments();
        setShowConfirmDialog(false);
        setDocumentToDelete(null);
      } else {
        const errorData = await response.json();
        alert(`Silme hatası: ${errorData.error}`);
      }
    } catch (error) {
      console.error('Delete error:', error);
      alert('Döküman silinirken hata oluştu: ' + error.message);
    }
  };

  const handleCancelDelete = () => {
    setShowConfirmDialog(false);
    setDocumentToDelete(null);
  };



  const handleUpload = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    const fileInput = document.getElementById('document-file');
    
    if (!fileInput.files[0]) {
      alert('Lütfen bir dosya seçin');
      return;
    }
    
    formData.append('document', fileInput.files[0]);
    formData.append('title', uploadForm.title);
    formData.append('category', uploadForm.category);
    formData.append('department', uploadForm.department);
    formData.append('tags', uploadForm.tags);
    formData.append('userId', localStorage.getItem('userId'));
    
    setIsUploading(true);
    try {
      const response = await fetch('/api/documents/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });
      if (response.ok) {
        const data = await response.json();
        alert('Döküman başarıyla yüklendi!');
        setUploadForm({ title: '', category: '', department: '', tags: '' });
        fetchDocuments();
        navigate('/documents');
      } else {
        const errorData = await response.json();
        alert(`Yükleme hatası: ${errorData.error}`);
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Yükleme sırasında hata oluştu: ' + error.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: username + '@zorlu.com',
          password: password
        })
      });
      if (response.ok) {
        const data = await response.json();
        setIsLoggedIn(true);
        localStorage.setItem('token', data.token);
        localStorage.setItem('userId', data.user.id);
        fetchDocuments();
        navigate('/');
      } else {
        const errorData = await response.json();
        alert(`Giriş hatası: ${errorData.error}`);
      }
    } catch (error) {
      console.error('Login error:', error);
      alert('Giriş sırasında hata oluştu: ' + error.message);
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUsername('');
    setPassword('');
    localStorage.removeItem('token');
    setDocuments([]);
    setSelectedDocument(null);
    navigate('/login');
  };

  useEffect(() => {
    // Otomatik giriş kapatıldı: uygulama her açılışta giriş ekranıyla başlar
  }, []);

  if (!isLoggedIn) {
    return (
      <div className="App app-dark">
        <div className="login-container login-dark">
          <div className="login-box login-box-dark">
            <div className="login-header">
              <div className="logo-container">
                <img src={logo} alt="Logo" className="company-logo" />
              </div>
              <h2>MindCore</h2>
              <p>Giriş yaparak sisteme erişim sağlayın</p>
            </div>
            <form onSubmit={handleLogin} className="login-form">
              <div className="form-group">
                <label>Kullanıcı Adı:</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Kullanıcı adınızı girin"
                  required
                />
              </div>
              <div className="form-group">
                <label>Şifre:</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Şifrenizi girin"
                  required
                />
              </div>
              <button type="submit" className="login-btn">
                🔐 Giriş Yap
              </button>
            </form>
            <div className="login-info">
              <p><strong>Test Kullanıcısı:</strong></p>
              <p>Kullanıcı Adı: <code>admin</code></p>
              <p>Şifre: <code>admin123</code></p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const Layout = ({ children }) => (
    <div className="App app-dark">
      <header className="App-header header-dark">
        <div className="header-content">
          <div className="header-left">
            <img src={logo} alt="Logo" className="company-logo" />
          </div>
          <div className="header-center">
            <h2>MindCore</h2>
            <p>AI destekli belge analizi</p>
          </div>
          <div className="header-right">
            <button onClick={handleLogout} className="logout-btn">🚪 Çıkış Yap</button>
          </div>
        </div>
      </header>
      <div className="app-body">
        <aside className="sidebar">
          <nav className="nav">
            <Link className="nav-link" to="/">🏠 Ana Sayfa</Link>
            <Link className="nav-link" to="/upload">📄 Yükle</Link>
            <Link className="nav-link" to="/search">🔍 Ara</Link>
            <Link className="nav-link" to="/documents">📚 Dökümanlar</Link>
          </nav>
        </aside>
        <main className="main-content">
          {children}
        </main>
      </div>
    </div>
  );

  const Dashboard = () => (
    <div className="dashboard">
      <section className="hero card-dark">
        <div className="hero-layout no-visual">
          <div className="hero-content">
            <h1>MindCore: Bilgiye Anında Erişimin Anahtarı</h1>
            <p>Belgelerinizi yükleyin, arayın, analiz edin ve sorularınıza anında yanıt alın. Modern, sade ve erişilebilir tasarımla her cihazda kusursuz deneyim.</p>
            <div className="hero-actions">
              <button className="btn btn-primary" onClick={() => navigate('/upload')}>📄 Belgeleri Yükle</button>
              <button className="btn" onClick={() => navigate('/search')}>🔍 Belgelerde Ara</button>
            </div>
          </div>
        </div>
      </section>

      <section className="qa card-dark">
        <div className="qa-grid no-visual">
          <div className="qa-text">
            <div className="feature-head">
              <span className="icon-badge icon-indigo"><MessageSquare size={20} /></span>
              <h2>Soru-Cevap Modülü ile Anında Bilgi Edinin</h2>
            </div>
            <h4>Doğal Dil Anlayışı</h4>
            <p>Belgelerinizle ilgili sorularınızı doğal dilde sorun, MindCore size doğrudan ve doğru yanıtlar versin.</p>
            <h4>Örnek Sorgu</h4>
            <p>"Bu raporda geçen en önemli finansal risk nedir?" gibi sorularınıza anında detaylı cevaplar alın.</p>
            <h4>Gelişmiş Kullanıcı Deneyimi</h4>
            <p>Soru-cevap penceresi, önerilen sorular ve geçmiş sorgularla daha verimli bir deneyim yaşayın.</p>
            <div className="qa-cta-inline">
              <button className="btn btn-secondary" onClick={() => navigate('/search')}>
                <img src={aiAnalysisIcon} alt="AI Analiz" className="btn-icon" /> Soru Sor
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="features-grid">
        <div className="feature card-dark">
          <div className="feature-head">
            <span className="icon-badge icon-blue"><MonitorSmartphone size={20} /></span>
            <h3>Kullanıcı Dostu ve Güvenli Arayüz</h3>
          </div>
          <p>Modern, sade ve erişilebilir tasarımımızla masaüstü ve mobil cihazlarda kusursuz performansın keyfini çıkarın.</p>
          <ul>
            <li>Minimal ve profesyonel arayüz</li>
            <li>Koyu tema ve yüksek okunabilirlik</li>
            <li>Sade geçiş animasyonları</li>
          </ul>
        </div>
        <div className="feature card-dark">
          <div className="feature-head">
            <span className="icon-badge icon-green"><ShieldCheck size={20} /></span>
            <h3>Endüstriyel Güvenlik</h3>
          </div>
          <p>Belgelerinizin gizliliği ve güvenliği için endüstri standartlarında şifreleme ve erişim kontrolleri.</p>
          <ul>
            <li>JWT tabanlı yetkilendirme</li>
            <li>Erişim kontrolü ve loglama</li>
            <li>Gizlilik odaklı mimari</li>
          </ul>
        </div>
        <div className="feature card-dark">
          <div className="feature-head">
            <span className="icon-badge icon-purple"><Users size={20} /></span>
            <h3>Çoklu Kullanıcı Desteği</h3>
          </div>
          <p>Rol bazlı erişim ve ekipler arası iş birliğiyle yönetim kolaylığı.</p>
          <ul>
            <li>Rol bazlı yetkilendirme</li>
            <li>Takım ve departman filtreleri</li>
            <li>Paylaşım ve iş akışı</li>
          </ul>
        </div>
      </section>

      <section className="section card-dark">
        <div className="feature-head">
          <span className="icon-badge icon-cyan"><Plug size={20} /></span>
          <h2>İş Akışınızı Kolaylaştıran Entegrasyonlar</h2>
        </div>
        <p>Popüler iş araçları ile entegre olarak belge yönetimini hızlandırın.</p>
      </section>

      <section className="search-highlights card-dark">
        <div className="feature-head">
          <span className="icon-badge icon-blue"><SearchIcon size={20} /></span>
          <h2>Güçlü ve Hızlı Arama Motoru</h2>
        </div>
        <div className="highlight-grid">
          <div className="highlight">
            <div className="feature-head small">
              <span className="icon-badge icon-blue"><SearchIcon size={18} /></span>
              <h4>Anahtar Kelime Araması</h4>
            </div>
            <p>Yüklediğiniz belgeler arasında saniyeler içinde anahtar kelime, konu veya tarih bazlı arama yapın.</p>
          </div>
          <div className="highlight">
            <div className="feature-head small">
              <span className="icon-badge icon-cyan"><Filter size={18} /></span>
              <h4>Akıllı Filtreleme</h4>
            </div>
            <p>Akıllı filtrelerle sonuçları daraltın, en alakalı dokümanlara anında ulaşın.</p>
          </div>
          <div className="highlight">
            <div className="feature-head small">
              <span className="icon-badge icon-amber"><Zap size={18} /></span>
              <h4>Hızlı Sonuçlar</h4>
            </div>
            <p>Örneğin, "2025 raporları" araması 0.5 saniyede 150+ belgeyi listeleyebilir.</p>
          </div>
        </div>
      </section>

      <section className="manage card-dark">
        <div className="feature-head">
          <span className="icon-badge icon-slate"><FolderOpen size={20} /></span>
          <h2>Belgelerinizi Tek Noktada Yönetin</h2>
        </div>
        <p>MindCore ile tüm dokümanlarınızı yükleyin, organize edin ve güvenle saklayın. Desteklenen formatlar: PDF, Word, Excel, TXT.</p>
        <div className="hero-actions">
          <button className="btn btn-primary" onClick={() => navigate('/upload')}>📤 Yüklemeye Başla</button>
          <button className="btn" onClick={() => navigate('/documents')}>📚 Dökümanlarım</button>
        </div>
      </section>
    </div>
  );

  const UploadPage = () => {
    // Her input için ayrı state'ler
    const [title, setTitle] = useState(uploadForm.title);
    const [category, setCategory] = useState(uploadForm.category);
    const [department, setDepartment] = useState(uploadForm.department);
    const [tags, setTags] = useState(uploadForm.tags);

    // Form submit edildiğinde ana state'i güncelle
    const handleFormSubmit = (e) => {
      e.preventDefault();
      setUploadForm({ title, category, department, tags });
      handleUpload(e);
    };

    return (
      <div className="upload-section card-dark">
        <h3>📄 Yeni Döküman Yükle</h3>
        <form onSubmit={handleFormSubmit} className="upload-form">
          <div className="form-row">
            <div className="form-group">
              <label>Döküman Başlığı *</label>
              <input 
                type="text" 
                value={title} 
                onChange={(e) => setTitle(e.target.value)} 
                placeholder="Döküman başlığını girin" 
                required 
              />
            </div>
            <div className="form-group">
              <label>Kategori</label>
              <input 
                type="text" 
                value={category} 
                onChange={(e) => setCategory(e.target.value)} 
                placeholder="Kategori (örn: Rapor, Sözleşme)" 
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Departman</label>
              <input 
                type="text" 
                value={department} 
                onChange={(e) => setDepartment(e.target.value)} 
                placeholder="Departman (örn: İK, Finans)" 
              />
            </div>
            <div className="form-group">
              <label>Etiketler</label>
              <input 
                type="text" 
                value={tags} 
                onChange={(e) => setTags(e.target.value)} 
                placeholder="Etiketler (virgülle ayırın)" 
              />
            </div>
          </div>
          <div className="form-group">
            <label>Dosya Seçin *</label>
            <input 
              type="file" 
              id="document-file" 
              accept=".pdf,.docx,.xlsx,.txt,.PDF,.DOCX,.XLSX,.TXT" 
              required 
            />
            <small>Desteklenen formatlar: PDF, Word, Excel, TXT (Max: 50MB)</small>
          </div>
          <div className="form-actions">
            <button type="submit" className="submit-btn" disabled={isUploading}>{isUploading ? 'Yükleniyor...' : '📤 Yükle'}</button>
            <button type="button" className="cancel-btn" onClick={() => navigate('/')}>❌ İptal</button>
          </div>
        </form>
      </div>
    );
  };

  const SearchPage = () => (
    <DocumentSearch onDocumentSelect={(doc) => {
      if (doc) {
        setSelectedDocument(doc);
        navigate('/documents');
      }
    }} />
  );

  const DocumentsPage = () => (
    <div className="documents-section card-dark">
      <h3>📚 Dökümanlarım</h3>
      {documents.length === 0 ? (
        <p className="no-documents">Henüz döküman yüklenmemiş.</p>
      ) : (
        <div className="documents-grid">
          {documents.map((doc) => (
            <div key={doc._id} className="document-card card-dark">
              <div className="document-icon-container">
                <div className="document-icon">
                  {doc.fileType === 'pdf' ? '📄' : 
                   doc.fileType === 'docx' ? '📝' : 
                   doc.fileType === 'xlsx' ? '📊' : '📄'}
                </div>
                <h4 className="document-title">{doc.title}</h4>
                <p className="document-status">
                  {doc.status === 'analyzed' ? '✅ Analiz Edildi' : 
                   doc.status === 'processing' ? '⏳ İşleniyor' : '❌ Hata'}
                </p>
              </div>
              <div className="document-info">
                <p className="document-meta">
                  {doc.fileType.toUpperCase()} • {(doc.fileSize / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
              <div className="document-actions">
                <button className="analyze-doc-btn" onClick={() => setSelectedDocument(doc)}>
                  <img src={aiAnalysisIcon} alt="AI Analiz" className="btn-icon" />
                  Analiz Et
                </button>
                <button className="delete-doc-btn" onClick={() => handleDeleteClick(doc._id, doc.title)}>
                  🗑️ Sil
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedDocument && (
        <div className="analysis-modal">
          <DocumentAnalysis document={selectedDocument} onClose={() => setSelectedDocument(null)} />
        </div>
      )}

      <ConfirmDialog
        isOpen={showConfirmDialog}
        title="Döküman Silme Onayı"
        message={`"${documentToDelete?.title}" dökümanını silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.`}
        onConfirm={handleDeleteDocument}
        onCancel={handleCancelDelete}
      />
    </div>
  );

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/upload" element={<UploadPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/documents" element={<DocumentsPage />} />
      </Routes>
    </Layout>
  );
}

export default App; 