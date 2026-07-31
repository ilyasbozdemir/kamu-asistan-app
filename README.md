# Kamu Asistan - Ekosistem Masaüstü Portalı & Eklenti Yöneticisi

> **Owner / Geliştirici**: [İlyas Bozdemir](https://github.com/ilyasbozdemir)  
> **Lisans**: GNU Affero General Public License v3 (AGPL-3.0)  
> **Repository**: [ilyasbozdemir/kamu-asistan-app](https://github.com/ilyasbozdemir/kamu-asistan-app)

`Kamu Asistan`, DT Asistan ve Kamu Asistan ekosistemindeki tüm `.exe` uygulamalarını (`DTAsistan.exe`, `KamuAsistan.exe`, `DTRapor.exe`, `DTCizim.exe`), özel dosya uzantı ilişkilerini (`.dtal`, `.dtm`, `.dta`, `.dte`, `.kmp`, `.dtr`, `.dtc`) ve GitHub releases üzerinden otomatik indirme/güncelleme süreçlerini yöneten masaüstü portal sistemidir.

---

## 🚀 Öne Çıkan Özellikler

1. **GitHub Ecosystem App Store & Manager**:
   - `ilyasbozdemir/*` GitHub organizasyonu altındaki tüm ekosistem uygulamalarını listeleme.
   - GitHub Release etiketleri (`v3.5.0`, `v2.1.0`), sürüm notları (changelog) ve indirme boyutları takibi.
   - Tek tıkla indir, güncelle ve kur (.exe) canlı ilerleme çubuğu simülasyonu.

2. **Windows Registry & Shell Association Engine**:
   - `.dtal`, `.dtm`, `.dta`, `.dte` uzantılarının `DTAsistan.Document` ProgID ve `"$INSTDIR\DTAsistan.exe" "%1"` komutu ile otomatik eşleştirilmesi.
   - Windows Explorer sağ tık **"Yeni"** menü ilişkileri (`ShellNew\NullFile`).
   - Dinamik NSIS `!macro customInstall` & `!macro customUnInstall` script jeneratörü.
   - Windows `.reg` kayıt defteri ve PowerShell (`.ps1`) betik üreticisi.

3. **Canlı Process Router & Konsol İzleyici**:
   - Sürükle-bırak veya dosya seçimi ile `.dtal` / `.dtm` dosyalarının sorumlu `.exe` ile açılmasını test etme.
   - Çalışan süreçlerin PID, RAM (MB), CPU (%) tüketimi ve stdout/stderr IPC konsol günlüklerini izleme.

---

## 🛠 Kullanılan Teknolojiler

- **Core**: React 18, TypeScript, Vite
- **Tasarım System**: Dark Mode, Glassmorphism, Custom HSL Gradients, JetBrains Mono & Inter Google Fonts
- **İkonlar**: Lucide React Icons
- **Mimarî**: Executable Process Router, NSIS Registry Generator, GitHub Release Asset Tracker

---

## 📦 Kurulum ve Çalıştırma

### Geliştirici Ortamı (Development)
```bash
# Bağımlılıkları yükleyin
npm install

# Geliştirici sunucusunu başlatın
npm run dev
```

### Üretim Derlemesi (Production Build)
```bash
# TypeScript tür kontrolü ve Vite derlemesi
npm run build
```

---

## 📄 Lisans
Bu proje **GNU Affero General Public License v3.0 (AGPL-3.0)** altında lisanslanmıştır. Detaylar için [LICENSE](LICENSE) dosyasına bakabilirsiniz.
