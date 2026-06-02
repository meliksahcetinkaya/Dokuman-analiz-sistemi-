const express = require('express');
const router = express.Router();
const Document = require('../models/Document');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Multer konfigürasyonu
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = './uploads';
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /pdf|docx|xlsx|txt/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    
    // MIME type kontrolünü daha esnek yap
    let mimetype = false;
    
    // Dosya uzantısına göre MIME type kontrolü
    const extension = path.extname(file.originalname).toLowerCase();
    switch (extension) {
      case '.pdf':
        mimetype = file.mimetype === 'application/pdf' || file.mimetype === 'application/octet-stream';
        break;
      case '.docx':
        mimetype = file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || 
                  file.mimetype === 'application/octet-stream';
        break;
      case '.xlsx':
        mimetype = file.mimetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || 
                  file.mimetype === 'application/octet-stream';
        break;
      case '.txt':
        mimetype = file.mimetype === 'text/plain' || file.mimetype === 'application/octet-stream';
        break;
      default:
        mimetype = false;
    }

    if (extname && mimetype) {
      return cb(null, true);
    } else {
      cb(new Error('Sadece PDF, Word, Excel ve TXT dosyaları yüklenebilir'));
    }
  }
});

// Multer hata yakalama middleware
const handleMulterError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'Dosya boyutu 50MB\'dan büyük olamaz' });
    }
    return res.status(400).json({ error: 'Dosya yükleme hatası: ' + error.message });
  } else if (error) {
    return res.status(400).json({ error: error.message });
  }
  next();
};

// GET /api/documents - Doküman listesi
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, search, category, department, tags } = req.query;
    
    let query = {};
    
    // Arama filtresi
    if (search) {
      query.$text = { $search: search };
    }
    
    // Kategori filtresi
    if (category) {
      query.category = category;
    }
    
    // Departman filtresi
    if (department) {
      query.department = department;
    }
    
    // Etiket filtresi
    if (tags) {
      query.tags = { $in: tags.split(',') };
    }

    const documents = await Document.find(query)
      .populate('uploadedBy', 'username fullName')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Document.countDocuments(query);

    res.json({
      documents,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });

  } catch (error) {
    console.error('Get documents error:', error);
    res.status(500).json({ error: 'Dokümanlar getirilirken hata oluştu' });
  }
});

// GET /api/documents/:id - Tek doküman detayı
router.get('/:id', async (req, res) => {
  try {
    const document = await Document.findById(req.params.id)
      .populate('uploadedBy', 'username fullName department');

    if (!document) {
      return res.status(404).json({ error: 'Doküman bulunamadı' });
    }

    // Görüntüleme sayısını artır
    document.incrementViewCount();

    res.json({ document });

  } catch (error) {
    console.error('Get document error:', error);
    res.status(500).json({ error: 'Doküman getirilirken hata oluştu' });
  }
});

// POST /api/documents/upload - Doküman yükleme
router.post('/upload', upload.single('document'), handleMulterError, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Dosya yüklenmedi' });
    }

    console.log('Uploaded file:', req.file);
    console.log('Request body:', req.body);

    // Basit dosya tipi belirleme
    const fileType = path.extname(req.file.originalname).toLowerCase().substring(1);
    
    // Dosya türü kontrolü
    if (!['pdf', 'docx', 'xlsx', 'txt'].includes(fileType)) {
      return res.status(400).json({ error: 'Desteklenmeyen dosya türü' });
    }

    const document = new Document({
      title: req.body.title || req.file.originalname,
      originalName: req.file.originalname,
      fileName: req.file.filename,
      filePath: req.file.path,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      fileType: fileType,
      uploadedBy: req.body.userId || 'admin', // Geçici olarak admin
      category: req.body.category || '',
      department: req.body.department || '',
      tags: req.body.tags ? req.body.tags.split(',').filter(tag => tag.trim()) : []
    });

    await document.save();

    console.log('Document saved:', document);

    res.status(201).json({
      message: 'Doküman başarıyla yüklendi',
      document
    });

  } catch (error) {
    console.error('Upload error:', error);
    
    // Dosya yüklendiyse ama kayıt hatası olduysa, dosyayı sil
    if (req.file && req.file.path && fs.existsSync(req.file.path)) {
      try {
        fs.unlinkSync(req.file.path);
        console.log('Uploaded file deleted due to error');
      } catch (deleteError) {
        console.error('Error deleting uploaded file:', deleteError);
      }
    }

    // MongoDB bağlantı hatası kontrolü
    if (error.name === 'MongoNetworkError' || error.name === 'MongoServerSelectionError') {
      return res.status(503).json({ error: 'Veritabanı bağlantısı kurulamadı' });
    }

    // Validation hatası kontrolü
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: 'Döküman verileri geçersiz: ' + error.message });
    }

    res.status(500).json({ error: 'Döküman yüklenirken hata oluştu: ' + error.message });
  }
});

// PUT /api/documents/:id - Doküman güncelleme
router.put('/:id', async (req, res) => {
  try {
    const { title, category, department, tags } = req.body;
    
    const document = await Document.findById(req.params.id);
    
    if (!document) {
      return res.status(404).json({ error: 'Doküman bulunamadı' });
    }

    // Sadece belirli alanları güncelle
    if (title) document.title = title;
    if (category) document.category = category;
    if (department) document.department = department;
    if (tags) document.tags = tags.split(',');

    await document.save();

    res.json({
      message: 'Doküman başarıyla güncellendi',
      document
    });

  } catch (error) {
    console.error('Update document error:', error);
    res.status(500).json({ error: 'Doküman güncellenirken hata oluştu' });
  }
});

// DELETE /api/documents/:id - Doküman silme
router.delete('/:id', async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);
    
    if (!document) {
      return res.status(404).json({ error: 'Doküman bulunamadı' });
    }

    // Dosyayı fiziksel olarak sil
    if (fs.existsSync(document.filePath)) {
      fs.unlinkSync(document.filePath);
    }

    await Document.findByIdAndDelete(req.params.id);

    res.json({ message: 'Doküman başarıyla silindi' });

  } catch (error) {
    console.error('Delete document error:', error);
    res.status(500).json({ error: 'Doküman silinirken hata oluştu' });
  }
});

// POST /api/documents/:id/download - Doküman indirme
router.post('/:id/download', async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);
    
    if (!document) {
      return res.status(404).json({ error: 'Doküman bulunamadı' });
    }

    // İndirme sayısını artır
    document.incrementDownloadCount();

    // Dosya var mı kontrol et
    if (!fs.existsSync(document.filePath)) {
      return res.status(404).json({ error: 'Dosya bulunamadı' });
    }

    res.download(document.filePath, document.originalName);

  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({ error: 'Doküman indirilirken hata oluştu' });
  }
});

module.exports = router; 