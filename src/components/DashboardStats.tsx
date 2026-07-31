import { FC } from 'react';
import { EcosystemPlugin, FileAssociation, ActiveProcess } from '../types/registry';
import { Cpu, FileText, CheckCircle2, Play, ArrowRight, ShieldCheck, Terminal, ShoppingBag, Github } from 'lucide-react';

interface DashboardStatsProps {
  plugins: EcosystemPlugin[];
  associations: FileAssociation[];
  processes: ActiveProcess[];
  onNavigate: (tab: 'overview' | 'store' | 'plugins' | 'associations' | 'generator' | 'processes') => void;
  onOpenRunner: () => void;
}

export const DashboardStats: FC<DashboardStatsProps> = ({
  plugins,
  associations,
  processes,
  onNavigate,
  onOpenRunner,
}) => {
  const activeProcesses = processes.filter(p => p.status === 'Running');
  const updatesCount = plugins.filter(p => p.installStatus === 'update_available').length;
  const installedCount = plugins.filter(p => p.installStatus === 'installed' || p.installStatus === 'update_available').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Metric Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem' }}>
        
        {/* Card 1: Installed Plugins */}
        <div className="glass-panel glass-card-interactive" onClick={() => onNavigate('store')} style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
            <div>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 500 }}>KURULU EKLENTİ & EXE SAYISI</span>
              <h3 style={{ fontSize: '2rem', fontWeight: 700, marginTop: '0.2rem', color: '#fff' }}>
                {installedCount} / {plugins.length}
              </h3>
            </div>
            <div style={{ padding: '0.75rem', borderRadius: '12px', background: 'rgba(99, 102, 241, 0.15)', color: '#818cf8' }}>
              <ShoppingBag size={24} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--accent-emerald)' }}>
            <CheckCircle2 size={14} />
            <span>DTAsistan.exe & KamuAsistan.exe (Aktif)</span>
          </div>
        </div>

        {/* Card 2: File Associations */}
        <div className="glass-panel glass-card-interactive" onClick={() => onNavigate('associations')} style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
            <div>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 500 }}>İLİŞKİLİ DOSYA UZANTILARI</span>
              <h3 style={{ fontSize: '2rem', fontWeight: 700, marginTop: '0.2rem', color: '#fff' }}>
                {associations.length}
              </h3>
            </div>
            <div style={{ padding: '0.75rem', borderRadius: '12px', background: 'rgba(6, 182, 212, 0.15)', color: '#22d3ee' }}>
              <FileText size={24} />
            </div>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
            {associations.slice(0, 5).map(a => (
              <span key={a.id} className="badge badge-cyan" style={{ fontSize: '0.7rem' }}>
                {a.extension}
              </span>
            ))}
          </div>
        </div>

        {/* Card 3: Active Processes */}
        <div className="glass-panel glass-card-interactive" onClick={() => onNavigate('processes')} style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
            <div>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 500 }}>CANLI PROCESS SAYISI</span>
              <h3 style={{ fontSize: '2rem', fontWeight: 700, marginTop: '0.2rem', color: '#fff' }}>
                {activeProcesses.length}
              </h3>
            </div>
            <div style={{ padding: '0.75rem', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.15)', color: '#34d399' }}>
              <Cpu size={24} />
            </div>
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            {activeProcesses.length > 0
              ? `${activeProcesses[0].exeName} (PID ${activeProcesses[0].pid}) çalışıyor`
              : 'Şu an çalışan process bulunmuyor'}
          </div>
        </div>

        {/* Card 4: GitHub Ecosystem Updates */}
        <div className="glass-panel glass-card-interactive" onClick={() => onNavigate('store')} style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
            <div>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 500 }}>GITHUB RELEASE DURUMU</span>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginTop: '0.4rem', color: updatesCount > 0 ? '#fbbf24' : '#34d399' }}>
                {updatesCount > 0 ? `${updatesCount} Güncelleme Var` : 'Tüm Ekosistem Güncel'}
              </h3>
            </div>
            <div style={{ padding: '0.75rem', borderRadius: '12px', background: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24' }}>
              <Github size={24} />
            </div>
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            @ilyasbozdemir GitHub Repoları Entegre
          </div>
        </div>

      </div>

      {/* System Flow Diagram & File Association Matrix */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        
        {/* Left Column: Registry Architecture Flow */}
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.2rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShieldCheck size={18} color="var(--accent-primary)" />
              Windows Explorer & Registry Mimarisi
            </h3>
            <span className="badge badge-indigo">HKCU\Software\Classes</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            
            {/* Step 1 */}
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.8rem', background: 'rgba(15, 23, 42, 0.5)', padding: '0.8rem', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
              <div style={{ background: 'var(--accent-primary)', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                1
              </div>
              <div>
                <strong style={{ fontSize: '0.88rem', color: '#fff' }}>GitHub Release'ten Exe Kurulumu</strong>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                  <code style={{ color: '#818cf8' }}>ilyasbozdemir/dt-asistan-app</code> vb. repolardan en son `.exe` yayınları çekilip yüklenir.
                </p>
              </div>
            </div>

            {/* Step 2 */}
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.8rem', background: 'rgba(15, 23, 42, 0.5)', padding: '0.8rem', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
              <div style={{ background: 'var(--accent-cyan)', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700, color: '#1e293b', flexShrink: 0 }}>
                2
              </div>
              <div>
                <strong style={{ fontSize: '0.88rem', color: '#fff' }}>Uzantı Kaydı (.dtal, .dtm, .dta, .dte)</strong>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                  <code style={{ color: '#e2e8f0' }}>"DTAsistan.exe" "%1"</code> komutu ile Windows Explorer üzerinden tıklanan dosya doğrudan ilgili `.exe` sürecine iletilir.
                </p>
              </div>
            </div>

            {/* Step 3 */}
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.8rem', background: 'rgba(15, 23, 42, 0.5)', padding: '0.8rem', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
              <div style={{ background: 'var(--accent-emerald)', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700, color: '#1e293b', flexShrink: 0 }}>
                3
              </div>
              <div>
                <strong style={{ fontSize: '0.88rem', color: '#fff' }}>NSIS Installer Macro & Explorer Refresh</strong>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                  Kurulum sonunda <code style={{ color: '#34d399' }}>Shell32::SHChangeNotify</code> çağrılarak ikon önbelleği yenilenir ve uzantı simgeleri anında güncellenir.
                </p>
              </div>
            </div>

          </div>

          <div style={{ marginTop: '1.2rem', display: 'flex', justifyContent: 'flex-end' }}>
            <button className="btn-secondary" style={{ fontSize: '0.82rem' }} onClick={() => onNavigate('generator')}>
              NSIS Kodunu İncele <ArrowRight size={14} />
            </button>
          </div>
        </div>

        {/* Right Column: Active Extensions & Quick Test */}
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.2rem' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Terminal size={18} color="var(--accent-cyan)" />
                Kayıtlı Ekosistem Uzantıları
              </h3>
              <button className="btn-secondary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }} onClick={() => onNavigate('associations')}>
                Tümünü Yönet
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {associations.slice(0, 5).map(assoc => {
                const plugin = plugins.find(p => p.id === assoc.exeId);
                return (
                  <div key={assoc.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(15, 23, 42, 0.4)', padding: '0.6rem 0.9rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                      <span className="badge badge-indigo" style={{ fontSize: '0.8rem', minWidth: '60px', justifyContent: 'center' }}>
                        {assoc.extension}
                      </span>
                      <div>
                        <div style={{ fontSize: '0.84rem', fontWeight: 500, color: '#fff' }}>
                          {assoc.itemName || assoc.contentType}
                        </div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                          {plugin ? plugin.exeFileName : 'Bilinmeyen Exe'} &rarr; {plugin?.progId}
                        </div>
                      </div>
                    </div>
                    {assoc.isDefaultExtension && (
                      <span className="badge badge-emerald" style={{ fontSize: '0.65rem' }}>Varsayılan</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ marginTop: '1.5rem', background: 'rgba(99, 102, 241, 0.1)', padding: '1rem', borderRadius: '12px', border: '1px dashed rgba(99, 102, 241, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <strong style={{ fontSize: '0.88rem', color: '#fff' }}>Dosya Açma Simülasyonu</strong>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>.dtal / .dtm dosyasını seçip ilişkili exe ile başlatın</p>
            </div>
            <button className="btn-primary" onClick={onOpenRunner}>
              <Play size={14} /> Test Et
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};
