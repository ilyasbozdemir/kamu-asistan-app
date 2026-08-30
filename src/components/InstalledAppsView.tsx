import { useState, FC } from 'react';
import { InstalledWindowsApp } from '../types/electron';
import { Search, ShieldCheck, RefreshCw, PackageCheck, CheckCircle2, Play, Folder } from 'lucide-react';

interface InstalledAppsViewProps {
  installedApps: InstalledWindowsApp[];
  isScanning: boolean;
  onRefreshScan: () => void;
  onLaunchApp: (app: InstalledWindowsApp) => void;
}

export const InstalledAppsView: FC<InstalledAppsViewProps> = ({
  installedApps,
  isScanning,
  onRefreshScan,
  onLaunchApp,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [lastScanTime, setLastScanTime] = useState<string>('');

  const handleScanClick = () => {
    onRefreshScan();
    setLastScanTime(new Date().toLocaleTimeString('tr-TR'));
  };

  const openFolder = (path?: string) => {
    if (!path) return;
    if (window.electronAPI?.openExternal) {
      window.electronAPI.openExternal(path);
    }
  };

  const filteredApps = installedApps.filter(app =>
    app.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (app.publisher && app.publisher.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Match ecosystem apps (DT Asistan, Evraktron, etc.)
  const ecosystemApps = installedApps.filter(app => {
    const n = app.name.toLowerCase();
    return n.includes('asistan') || n.includes('evraktron') || n.includes('su defteri') || n.includes('kanal') || n.includes('bozdemir') || n.includes('gravity');
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Top Banner */}
      <div className="glass-panel" style={{ padding: '1.8rem 2rem', background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.8) 0%, rgba(16, 185, 129, 0.12) 100%)', border: '1px solid var(--border-highlight)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.5rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.4rem' }}>
              <span className="badge badge-emerald" style={{ fontSize: '0.75rem' }}>
                <ShieldCheck size={12} /> Windows Registry Tarayıcı (HKCU & HKLM Uninstall)
              </span>
              <span className="badge badge-indigo" style={{ fontSize: '0.75rem' }}>
                Total: {installedApps.length} Uygulama Algılandı
              </span>
            </div>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 700, color: '#fff', letterSpacing: '-0.02em' }}>
              Kurulu Windows Uygulamaları & Exe Çalıştırma Merkezi
            </h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: '0.3rem', maxWidth: '680px' }}>
              Windows Kayıt Defterinde (winreg) tespit edilen `.exe` uygulamalarını doğrudan kurulu olduğu klasörden çalıştırın.
            </p>
          </div>

          <button
            className="btn-primary"
            style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}
            onClick={handleScanClick}
            disabled={isScanning}
          >
            <RefreshCw size={16} className={isScanning ? 'pulse-glow' : ''} />
            {isScanning ? 'Kayıt Defteri Taranıyor...' : 'Windows Registry Tekrar Tara'}
          </button>
        </div>

        {lastScanTime && (
          <div style={{ background: 'rgba(16, 185, 129, 0.15)', padding: '0.6rem 1rem', borderRadius: '8px', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#34d399', fontSize: '0.82rem', marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <CheckCircle2 size={16} />
            Windows Registry taranarak uygulama klasörleri güncellendi (Saat: {lastScanTime})
          </div>
        )}
      </div>

      {/* Ecosystem Apps Highlights if detected */}
      {ecosystemApps.length > 0 && (
        <div className="glass-panel" style={{ padding: '1.25rem 1.5rem', background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.3)' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#fff', marginBottom: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <PackageCheck size={18} color="#818cf8" />
            Algılanan Kamu & DT Asistan Ekosistem Uygulamaları ({ecosystemApps.length})
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1rem' }}>
            {ecosystemApps.map((app, idx) => (
              <div key={idx} style={{ background: 'rgba(15, 23, 42, 0.8)', padding: '1rem 1.2rem', borderRadius: '12px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.8rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <strong style={{ fontSize: '1.05rem', color: '#fff' }}>{app.name}</strong>
                    <span className="badge badge-emerald" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>
                      {app.version ? `v${app.version}` : 'Kurulu'}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#38bdf8', marginTop: '0.3rem', fontFamily: 'var(--font-mono)', wordBreak: 'break-all' }}>
                    Klasör: {app.installLocation || app.exePath || 'C:\\Program Files'}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', paddingTop: '0.5rem', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <button
                    className="btn-primary"
                    style={{ flex: 1, background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', fontSize: '0.82rem', padding: '0.45rem 0.8rem' }}
                    onClick={() => onLaunchApp(app)}
                  >
                    <Play size={14} /> Çalıştır (.exe)
                  </button>

                  <button
                    className="btn-secondary"
                    style={{ fontSize: '0.78rem', padding: '0.45rem 0.7rem' }}
                    onClick={() => openFolder(app.installLocation || app.exePath)}
                  >
                    <Folder size={14} /> Klasör
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search and Table */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#fff' }}>
          Tüm Kayıtlı Uygulama Klasörleri ({filteredApps.length})
        </h3>

        <div style={{ position: 'relative', width: '320px' }}>
          <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            className="input-field"
            style={{ paddingLeft: '2.4rem', fontSize: '0.85rem' }}
            placeholder="Uygulama adı veya klasör ara..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Apps Table */}
      <div className="glass-panel" style={{ padding: '0.5rem', overflowX: 'auto', maxHeight: '520px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
              <th style={{ padding: '0.8rem 1rem' }}>#</th>
              <th style={{ padding: '0.8rem 1rem' }}>Uygulama Adı</th>
              <th style={{ padding: '0.8rem 1rem' }}>Sürüm</th>
              <th style={{ padding: '0.8rem 1rem' }}>Kurulum Klasörü / Executable Path</th>
              <th style={{ padding: '0.8rem 1rem' }}>Yayıncı</th>
              <th style={{ padding: '0.8rem 1rem', textAlign: 'right' }}>Çalıştır / İşlem</th>
            </tr>
          </thead>
          <tbody>
            {filteredApps.slice(0, 100).map((app, idx) => (
              <tr key={app.key + idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', transition: 'background 0.2s' }}>
                <td style={{ padding: '0.75rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {idx + 1}
                </td>
                <td style={{ padding: '0.75rem 1rem' }}>
                  <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#fff' }}>
                    {app.name}
                  </div>
                </td>
                <td style={{ padding: '0.75rem 1rem' }}>
                  {app.version ? (
                    <code style={{ fontSize: '0.82rem', color: '#38bdf8' }}>v{app.version}</code>
                  ) : (
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>—</span>
                  )}
                </td>
                <td style={{ padding: '0.75rem 1rem' }}>
                  <code style={{ fontSize: '0.75rem', color: '#34d399', fontFamily: 'var(--font-mono)' }}>
                    {app.installLocation || app.exePath || app.key}
                  </code>
                </td>
                <td style={{ padding: '0.75rem 1rem', fontSize: '0.84rem', color: '#e2e8f0' }}>
                  {app.publisher || 'Bilinmiyor'}
                </td>
                <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                  <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                    <button
                      className="btn-primary"
                      style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', fontSize: '0.78rem', padding: '0.35rem 0.75rem' }}
                      onClick={() => onLaunchApp(app)}
                    >
                      <Play size={13} /> Çalıştır (.exe)
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredApps.length > 100 && (
          <div style={{ padding: '1rem', textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border-color)' }}>
            100/{filteredApps.length} uygulama gösteriliyor. Arama yaparak spesifik uygulamalara erişebilirsiniz.
          </div>
        )}
      </div>

    </div>
  );
};
