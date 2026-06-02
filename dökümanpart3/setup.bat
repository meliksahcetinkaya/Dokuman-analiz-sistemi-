@echo off
echo ========================================
echo    Dokuman Analiz Sistemi Kurulumu
echo ========================================
echo.

echo 1. Ana proje bağımlılıkları yükleniyor...
call npm install

echo.
echo 2. Backend bağımlılıkları yükleniyor...
cd backend
call npm install
cd ..

echo.
echo 3. Frontend bağımlılıkları yükleniyor...
cd frontend
call npm install
cd ..

echo.
echo 4. Gerekli klasörler oluşturuluyor...
if not exist "backend\uploads" mkdir backend\uploads
if not exist "backend\logs" mkdir backend\logs

echo.
echo 5. Environment dosyası kopyalanıyor...
copy "backend\env.example" "backend\.env"

echo.
echo ========================================
echo           Kurulum Tamamlandı!
echo ========================================
echo.
echo Sonraki adımlar:
echo 1. MongoDB'yi başlatın
echo 2. Ollama'yı kurun ve model yükleyin
echo 3. backend\.env dosyasını düzenleyin
echo 4. npm run dev ile projeyi başlatın
echo.
pause 