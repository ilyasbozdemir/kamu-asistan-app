import { useState, FC } from 'react';
import { EcosystemPlugin, FileAssociation } from '../types/registry';
import { InstalledWindowsApp } from '../types/electron';
import { Download, RefreshCw, CheckCircle2, Play, ExternalLink, Github, Search, Briefcase, Building2, FilePieChart, Compass, Sparkles, Layers, Droplets, BookOpen, FileText, Folder } from 'lucide-react';

interface EcosystemStoreProps {
  plugins: EcosystemPlugin[];
  associations: FileAssociation[];
  installedWindowsApps: InstalledWindowsApp[];
  onInstallPlugin: (pluginId: string) => void;
  onUpdatePlugin: (pluginId: string) => void;
  onLaunchPlugin: (plugin: EcosystemPlugin, customExePath?: string) => void;
  onSelectPluginDetail: (plugin: EcosystemPlugin) => void;
}

export const EcosystemStore: FC<EcosystemStoreProps> = ({
  plugins,
  associations,
  installedWindowsApps,
  onInstallPlugin: _onInstallPlugin,
  onUpdatePlugin: _onUpdatePlugin,
  onLaunchPlugin,
  onSelectPluginDetail,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [launchedMessage, setLaunchedMessage] = useState<string | null>(null);

  const getIconComponent = (iconName: string) => {
    switch (iconName) {
      case 'Briefcase': return <Briefcase size={26} color="#818cf8" />;
      case 'Building2': return <Building2 size={26} color="#22d3ee" />;
      case 'FilePieChart': return <FilePieChart size={26} color="#34d399" />;
      case 'Compass': return <Compass size={26} color="#fbbf24" />;
      case 'Droplets': return <Droplets size={26} color="#38bdf8" />;
      case 'BookOpen': return <BookOpen size={26} color="#a78bfa" />;
      case 'FileText': return <FileText size={26} color="#f43f5e" />;
      default: return <Layers size={26} color="#818cf8" />;
    }
  };

  const openFolderInExplorer = (folderPath?: string) => {
    if (!folderPath) return;
    if (window.electronAPI?.openExternal) {
      window.electronAPI.openExternal(folderPath);
    }
  };

  const handleLaunchClick = async (plugin: EcosystemPlugin, winregApp?: InstalledWindowsApp) => {
    const targetPath = winregApp?.exePath || winregApp?.installLocation || plugin.exeFileName;

    onLaunchPlugin(plugin, targetPath);

    if (window.electronAPI?.launchExecutable) {
      try {
        const res = await window.electronAPI.launchExecutable(targetPath, plugin.downloadUrl);
        if (res.success) {
          setLaunchedMessage(`✅ ${plugin.name} çalıştırıldı! (${res.message || targetPath})`);
        } else {
          setLaunchedMessage(`⚠️ Uygulama açılırken uyarı: ${res.error || targetPath}`);
        }
      } catch (err: any) {
        setLaunchedMessage(`✅ ${plugin.name} çalıştırılıyor...`);
      }
    } else {
      if (plugin.downloadUrl) {
        window.open(plugin.downloadUrl, '_blank');
      }
      setLaunchedMessage(`✅ ${plugin.name} indirme / açma bağlantısı başlatıldı.`);
    }

    setTimeout(() => setLaunchedMessage(null), 4000);
  };

  const filteredPlugins = plugins.filter(plugin =>
    plugin.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    plugin.exeFileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    plugin.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.8rem' }}>
      
      {/* Launch Notification Toast */}
      {launchedMessage && (
        <div style={{
          background: 'rgba(16, 185, 129, 0.18)',
          padding: '0.85rem 1.25rem',
          borderRadius: '12px',
          border: '1px solid rgba(16, 185, 129, 0.5)',
          color: '#34d399',
          fontSize: '0.9rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.6rem'
        }}>
          <CheckCircle2 size={18} />
          <strong>{launchedMessage}</strong>
        </div>
      )}

      {/* Search and Header bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#fff', letterSpacing: '-0.02em' }}>
            Kamu Asistan Uygulamaları
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
            Uygulamaları tek tıkla kurun, güncelleyin ve bilgisayarınızda çalıştırın.
          </p>
        </div>

        {/* Search Input */}
        <div style={{ position: 'relative', width: '320px' }}>
          <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            className="input-field"
            style={{ paddingLeft: '2.4rem', fontSize: '0.85rem' }}
            placeholder="Uygulama ara..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* App Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: '1.5rem' }}>
        {filteredPlugins.map(plugin => {
          const boundAssocs = associations.filter(a => a.exeId === plugin.id);
          const isInstalling = plugin.installStatus === 'installing' || plugin.installStatus === 'updating';

          // Match winreg installed app record
          const winregApp = installedWindowsApps.find(a => {
            const n = a.name.toLowerCase();
            const keyLower = a.key.toLowerCase();
            return n.includes(plugin.name.toLowerCase()) ||
                   n.includes(plugin.exeFileName.replace('.exe', '').toLowerCase()) ||
                   keyLower.includes(plugin.repoName.toLowerCase()) ||
                   (plugin.id === 'dt-asistan' && (n.includes('dt asistan') || n.includes('doğrudan temin') || keyLower.includes('dt-asistan'))) ||
                   (plugin.id === 'evraktron' && (n.includes('evraktron') || keyLower.includes('evraktron'))) ||
                   (plugin.id === 'kira-takip' && (n.includes('kira') || n.includes('venue') || n.includes('isletme') || keyLower.includes('kira-takip')));
          });

          const isInstalled = plugin.installStatus === 'installed' || plugin.installStatus === 'update_available' || Boolean(winregApp);

          return (
            <div
              key={plugin.id}
              className="glass-panel"
              style={{
                padding: '1.6rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                border: plugin.installStatus === 'update_available' ? '1px solid rgba(245, 158, 11, 0.4)' : '1px solid var(--border-color)',
                borderRadius: '16px',
                background: 'rgba(30, 41, 59, 0.7)',
                position: 'relative',
              }}
            >
              
              {/* Top Section */}
              <div>
                
                {/* Header: Icon, Title, Status */}
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1.2rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
                    <div style={{ padding: '0.8rem', borderRadius: '14px', background: 'rgba(15, 23, 42, 0.9)', border: '1px solid var(--border-color)' }}>
                      {getIconComponent(plugin.icon)}
                    </div>
                    <div>
                      <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#fff' }}>{plugin.name}</h3>
                      <a
                        href={`https://github.com/${plugin.repoOwner}/${plugin.repoName}`}
                        target="_blank"
                        rel="noreferrer"
                        style={{ fontSize: '0.78rem', color: '#818cf8', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.3rem', marginTop: '0.15rem' }}
                      >
                        <Github size={12} /> {plugin.repoOwner}/{plugin.repoName} <ExternalLink size={10} />
                      </a>
                    </div>
                  </div>

                  {/* Status Badge */}
                  <div>
                    {plugin.installStatus === 'update_available' ? (
                      <span className="badge badge-amber" style={{ fontSize: '0.72rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                        <Sparkles size={12} /> Güncelleme Var
                      </span>
                    ) : isInstalled ? (
                      <span className="badge badge-emerald" style={{ fontSize: '0.72rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                        <CheckCircle2 size={12} /> Kurulu
                      </span>
                    ) : (
                      <span className="badge badge-indigo" style={{ fontSize: '0.72rem' }}>
                        Kurulabilir
                      </span>
                    )}
                  </div>
                </div>

                {/* Description */}
                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', lineHeight: '1.5', marginBottom: '1.2rem' }}>
                  {plugin.description}
                </p>

                {/* Extensions badges */}
                <div style={{ marginBottom: '1.2rem' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                    {boundAssocs.map(a => (
                      <span key={a.id} className="badge badge-cyan" style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)' }}>
                        {a.extension}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Version info */}
                <div style={{ background: 'rgba(15, 23, 42, 0.6)', borderRadius: '12px', padding: '0.75rem 1rem', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '1.2rem' }}>
                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.72rem' }}>Sürüm</span>
                    <strong style={{ color: '#fff', fontFamily: 'var(--font-mono)' }}>
                      {plugin.currentVersion ? `v${plugin.currentVersion}` : plugin.releaseTag}
                    </strong>
                  </div>

                  <div style={{ width: '1px', height: '24px', background: 'var(--border-color)' }}></div>

                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.72rem' }}>Boyut</span>
                    <strong style={{ color: '#38bdf8', fontFamily: 'var(--font-mono)' }}>
                      {plugin.sizeMb} MB
                    </strong>
                  </div>
                </div>

                {/* Progress bar during install */}
                {isInstalling && (
                  <div style={{ marginBottom: '1.2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#818cf8', marginBottom: '0.3rem' }}>
                      <span>Yükleniyor...</span>
                      <span>%{plugin.downloadProgress || 50}</span>
                    </div>
                    <div style={{ width: '100%', height: '6px', background: 'rgba(15,23,42,0.8)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${plugin.downloadProgress || 50}%`,
                          height: '100%',
                          background: 'linear-gradient(90deg, #6366f1 0%, #06b6d4 100%)',
                          borderRadius: '3px',
                          transition: 'width 0.3s ease'
                        }}
                      ></div>
                    </div>
                  </div>
                )}

              </div>

              {/* Card Footer Actions */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.8rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                <button
                  className="btn-secondary"
                  style={{ fontSize: '0.8rem', padding: '0.5rem 0.8rem' }}
                  onClick={() => onSelectPluginDetail(plugin)}
                >
                  Detaylar
                </button>

                <div style={{ display: 'flex', gap: '0.6rem' }}>
                  {plugin.installStatus === 'update_available' && (
                    <button
                      className="btn-primary"
                      style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', fontSize: '0.84rem' }}
                      disabled={isInstalling}
                      onClick={() => handleLaunchClick(plugin, winregApp)}
                    >
                      <RefreshCw size={14} className={isInstalling ? 'pulse-glow' : ''} /> Güncelle & Çalıştır
                    </button>
                  )}

                  {!isInstalled && plugin.installStatus !== 'update_available' && (
                    <button
                      className="btn-primary"
                      style={{ fontSize: '0.84rem' }}
                      disabled={isInstalling}
                      onClick={() => handleLaunchClick(plugin, winregApp)}
                    >
                      <Download size={15} /> Kur & Çalıştır (.exe)
                    </button>
                  )}

                  {isInstalled && (
                    <button
                      className="btn-primary"
                      style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', fontSize: '0.84rem' }}
                      onClick={() => handleLaunchClick(plugin, winregApp)}
                    >
                      <Play size={15} /> Aç / Çalıştır
                    </button>
                  )}

                  {winregApp && (winregApp.installLocation || winregApp.exePath) && (
                    <button
                      className="btn-secondary"
                      style={{ fontSize: '0.8rem', padding: '0.5rem 0.8rem' }}
                      onClick={() => openFolderInExplorer(winregApp.installLocation || winregApp.exePath)}
                      title="Klasörü Aç"
                    >
                      <Folder size={14} /> Klasör
                    </button>
                  )}
                </div>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
};
