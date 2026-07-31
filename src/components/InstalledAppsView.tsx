import { useState, FC } from 'react';
import { InstalledWindowsApp } from '../types/electron';
import { Search, ShieldCheck, RefreshCw, PackageCheck } from 'lucide-react';

interface InstalledAppsViewProps {
  installedApps: InstalledWindowsApp[];
  isScanning: boolean;
  onRefreshScan: () => void;
}

export const InstalledAppsView: FC<InstalledAppsViewProps> = ({
  installedApps,
  isScanning,
  onRefreshScan,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');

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
                Total: {installedApps.length} Uygulama
              </span>
            </div>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 700, color: '#fff', letterSpacing: '-0.02em' }}>
              Kurulu Windows Uygulamaları & Lisans Yönetimi
            </h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: '0.3rem', maxWidth: '680px' }}>
              Bilgisayarınızın Windows Kayıt Defterinde (HKCU/HKLM Uninstall) kayıtlı tüm uygulamaları tarar ve sürüm numaralarını gösterir.
            </p>
          </div>

          <button
            className="btn-primary"
            style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}
            onClick={onRefreshScan}
            disabled={isScanning}
          >
            <RefreshCw size={16} className={isScanning ? 'pulse-glow' : ''} />
            {isScanning ? 'Kayıt Defteri Taranıyor...' : 'Windows Registry Tekrar Tara'}
          </button>
        </div>
      </div>

      {/* Ecosystem Apps Highlights if detected */}
      {ecosystemApps.length > 0 && (
        <div className="glass-panel" style={{ padding: '1.25rem 1.5rem', background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.3)' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#fff', marginBottom: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <PackageCheck size={18} color="#818cf8" />
            Algılanan Kamu & DT Asistan Ekosistem Uygulamaları ({ecosystemApps.length})
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '0.8rem' }}>
            {ecosystemApps.map((app, idx) => (
              <div key={idx} style={{ background: 'rgba(15, 23, 42, 0.7)', padding: '0.8rem 1rem', borderRadius: '10px', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <strong style={{ fontSize: '0.9rem', color: '#fff' }}>{app.name}</strong>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>
                    Yayıncı: {app.publisher || 'İlyas Bozdemir'} | Tarih: {app.installDate || 'Bilinmiyor'}
                  </div>
                </div>
                <span className="badge badge-emerald" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>
                  {app.version ? `v${app.version}` : 'Kurulu'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search and Table */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#fff' }}>
          Tüm Kayıtlı Windows Uygulamaları ({filteredApps.length})
        </h3>

        <div style={{ position: 'relative', width: '320px' }}>
          <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            className="input-field"
            style={{ paddingLeft: '2.4rem', fontSize: '0.85rem' }}
            placeholder="Uygulama adı veya yayıncı ara..."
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
              <th style={{ padding: '0.8rem 1rem' }}>Uygulama Adı (DisplayName)</th>
              <th style={{ padding: '0.8rem 1rem' }}>Sürüm (DisplayVersion)</th>
              <th style={{ padding: '0.8rem 1rem' }}>Yayıncı (Publisher)</th>
              <th style={{ padding: '0.8rem 1rem' }}>Kurulum Tarihi</th>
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
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                    HKCU/HKLM: {app.key}
                  </div>
                </td>
                <td style={{ padding: '0.75rem 1rem' }}>
                  {app.version ? (
                    <code style={{ fontSize: '0.82rem', color: '#38bdf8' }}>v{app.version}</code>
                  ) : (
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>—</span>
                  )}
                </td>
                <td style={{ padding: '0.75rem 1rem', fontSize: '0.84rem', color: '#e2e8f0' }}>
                  {app.publisher || 'Bilinmiyor'}
                </td>
                <td style={{ padding: '0.75rem 1rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {app.installDate || '—'}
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
