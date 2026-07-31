import { useState, FC, useEffect } from 'react';
import { EcosystemPlugin, FileAssociation } from '../types/registry';
import { GitHubService } from '../services/GitHubService';
import { Download, RefreshCw, CheckCircle2, Play, ExternalLink, Github, Search, Briefcase, Building2, FilePieChart, Compass, Sparkles, Layers, Droplets, BookOpen, FileText } from 'lucide-react';

interface EcosystemStoreProps {
  plugins: EcosystemPlugin[];
  associations: FileAssociation[];
  onInstallPlugin: (pluginId: string) => void;
  onUpdatePlugin: (pluginId: string) => void;
  onLaunchPlugin: (plugin: EcosystemPlugin) => void;
  onSelectPluginDetail: (plugin: EcosystemPlugin) => void;
  onSyncLiveReleases: (liveData: Record<string, { latestVersion: string; releaseTag: string; releaseDate: string; downloadUrl: string; sizeMb: number; releaseNotes: string }>) => void;
}

export const EcosystemStore: FC<EcosystemStoreProps> = ({
  plugins,
  associations,
  onInstallPlugin,
  onUpdatePlugin,
  onLaunchPlugin,
  onSelectPluginDetail,
  onSyncLiveReleases,
}) => {
  const [filter, setFilter] = useState<'all' | 'installed' | 'updates' | 'available'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isCheckingGitHub, setIsCheckingGitHub] = useState<boolean>(false);
  const [lastCheckTime, setLastCheckTime] = useState<string>('');

  const checkLiveGitHubReleases = async () => {
    setIsCheckingGitHub(true);
    const liveMap: Record<string, { latestVersion: string; releaseTag: string; releaseDate: string; downloadUrl: string; sizeMb: number; releaseNotes: string }> = {};

    for (const plugin of plugins) {
      const release = await GitHubService.fetchLatestRelease(plugin.repoOwner, plugin.repoName);
      if (release) {
        liveMap[plugin.id] = {
          latestVersion: release.tagName.replace(/^v/, ''),
          releaseTag: release.tagName,
          releaseDate: release.publishedAt,
          downloadUrl: release.assetUrl || release.htmlUrl,
          sizeMb: release.assetSizeMb || 35,
          releaseNotes: release.body,
        };
      }
    }

    onSyncLiveReleases(liveMap);
    setIsCheckingGitHub(false);
    setLastCheckTime(new Date().toLocaleTimeString('tr-TR'));
  };

  useEffect(() => {
    checkLiveGitHubReleases();
  }, []);

  const getIconComponent = (iconName: string) => {
    switch (iconName) {
      case 'Briefcase': return <Briefcase size={24} color="#818cf8" />;
      case 'Building2': return <Building2 size={24} color="#22d3ee" />;
      case 'FilePieChart': return <FilePieChart size={24} color="#34d399" />;
      case 'Compass': return <Compass size={24} color="#fbbf24" />;
      case 'Droplets': return <Droplets size={24} color="#38bdf8" />;
      case 'BookOpen': return <BookOpen size={24} color="#a78bfa" />;
      case 'FileText': return <FileText size={24} color="#f43f5e" />;
      default: return <Layers size={24} color="#818cf8" />;
    }
  };

  const filteredPlugins = plugins.filter(plugin => {
    const matchesSearch =
      plugin.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      plugin.exeFileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      plugin.repoName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      plugin.description.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (filter === 'installed') return plugin.installStatus === 'installed' || plugin.installStatus === 'update_available';
    if (filter === 'updates') return plugin.installStatus === 'update_available';
    if (filter === 'available') return plugin.installStatus === 'not_installed';
    return true;
  });

  const updatesCount = plugins.filter(p => p.installStatus === 'update_available').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Top Banner / Hero */}
      <div className="glass-panel" style={{ padding: '1.8rem 2rem', background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.8) 0%, rgba(99, 102, 241, 0.12) 100%)', border: '1px solid var(--border-highlight)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.5rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.4rem' }}>
              <span className="badge badge-indigo" style={{ fontSize: '0.75rem' }}>
                <Github size={12} /> GitHub Ecosystem Portal (@ilyasbozdemir)
              </span>
              {updatesCount > 0 && (
                <span className="badge badge-amber" style={{ fontSize: '0.75rem' }}>
                  <Sparkles size={12} /> {updatesCount} Yeni Güncelleme Algılandı
                </span>
              )}
            </div>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 700, color: '#fff', letterSpacing: '-0.02em' }}>
              Kamu Asistan Masaüstü Uygulama Mağazası (Marketplace)
            </h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: '0.3rem', maxWidth: '680px' }}>
              Kamu kurumları için geliştirilen DT Asistan, Evraktron, Arazi Kanal Suyu ve Dijital Su Defteri masaüstü uygulamalarını canlı GitHub yayınlarından indirin ve güncelleyin.
            </p>
          </div>

          {/* Quick stats and live check button */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
            <button
              className="btn-secondary"
              onClick={checkLiveGitHubReleases}
              disabled={isCheckingGitHub}
              style={{ padding: '0.6rem 1rem', fontSize: '0.82rem' }}
            >
              <RefreshCw size={14} className={isCheckingGitHub ? 'pulse-glow' : ''} />
              {isCheckingGitHub ? 'GitHub Taranıyor...' : 'Güncellemeleri Denetle'}
            </button>

            <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '0.6rem 1rem', borderRadius: '12px', border: '1px solid var(--border-color)', textAlign: 'center' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Toplam Uygulama</span>
              <strong style={{ fontSize: '1.2rem', color: '#fff' }}>{plugins.length}</strong>
            </div>
          </div>
        </div>

        {lastCheckTime && (
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.8rem', textAlign: 'right' }}>
            Son Canlı GitHub Kontrolü: {lastCheckTime}
          </div>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        
        {/* Filter buttons */}
        <div style={{ display: 'flex', gap: '0.4rem', background: 'rgba(15, 23, 42, 0.6)', padding: '0.3rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
          <button
            onClick={() => setFilter('all')}
            style={{
              padding: '0.45rem 0.9rem',
              borderRadius: '8px',
              border: 'none',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: 'pointer',
              background: filter === 'all' ? 'var(--accent-primary)' : 'transparent',
              color: filter === 'all' ? '#fff' : 'var(--text-muted)',
              transition: 'all 0.2s',
            }}
          >
            Tüm Kamu Uygulamaları ({plugins.length})
          </button>

          <button
            onClick={() => setFilter('installed')}
            style={{
              padding: '0.45rem 0.9rem',
              borderRadius: '8px',
              border: 'none',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: 'pointer',
              background: filter === 'installed' ? 'var(--accent-primary)' : 'transparent',
              color: filter === 'installed' ? '#fff' : 'var(--text-muted)',
              transition: 'all 0.2s',
            }}
          >
            Kurulu Olanlar
          </button>

          <button
            onClick={() => setFilter('updates')}
            style={{
              padding: '0.45rem 0.9rem',
              borderRadius: '8px',
              border: 'none',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: 'pointer',
              background: filter === 'updates' ? 'var(--accent-primary)' : 'transparent',
              color: filter === 'updates' ? '#fff' : 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              transition: 'all 0.2s',
            }}
          >
            Güncellemeler
            {updatesCount > 0 && (
              <span className="badge badge-amber" style={{ padding: '0.1rem 0.4rem', fontSize: '0.65rem' }}>
                {updatesCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setFilter('available')}
            style={{
              padding: '0.45rem 0.9rem',
              borderRadius: '8px',
              border: 'none',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: 'pointer',
              background: filter === 'available' ? 'var(--accent-primary)' : 'transparent',
              color: filter === 'available' ? '#fff' : 'var(--text-muted)',
              transition: 'all 0.2s',
            }}
          >
            İndirilebilir
          </button>
        </div>

        {/* Search Input */}
        <div style={{ position: 'relative', width: '280px' }}>
          <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            className="input-field"
            style={{ paddingLeft: '2.4rem', fontSize: '0.85rem' }}
            placeholder="Kamu asistan uygulaması veya uzantı ara..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>

      </div>

      {/* App Repository Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '1.25rem' }}>
        {filteredPlugins.map(plugin => {
          const boundAssocs = associations.filter(a => a.exeId === plugin.id);
          const isInstalling = plugin.installStatus === 'installing' || plugin.installStatus === 'updating';

          return (
            <div
              key={plugin.id}
              className="glass-panel"
              style={{
                padding: '1.5rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                border: plugin.installStatus === 'update_available' ? '1px solid rgba(245, 158, 11, 0.4)' : '1px solid var(--border-color)',
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              
              {/* Top Card Section */}
              <div>
                
                {/* Header: Icon, Name, GitHub Link */}
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                    <div style={{ padding: '0.75rem', borderRadius: '12px', background: 'rgba(15, 23, 42, 0.8)', border: '1px solid var(--border-color)' }}>
                      {getIconComponent(plugin.icon)}
                    </div>
                    <div>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff' }}>{plugin.name}</h3>
                      <a
                        href={`https://github.com/${plugin.repoOwner}/${plugin.repoName}`}
                        target="_blank"
                        rel="noreferrer"
                        style={{ fontSize: '0.78rem', color: '#818cf8', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.3rem', marginTop: '0.1rem' }}
                      >
                        <Github size={12} /> {plugin.repoOwner}/{plugin.repoName} <ExternalLink size={10} />
                      </a>
                    </div>
                  </div>

                  {/* Status Badge */}
                  <div>
                    {plugin.installStatus === 'installed' && (
                      <span className="badge badge-emerald" style={{ fontSize: '0.7rem' }}>
                        <CheckCircle2 size={12} /> Kurulu
                      </span>
                    )}
                    {plugin.installStatus === 'update_available' && (
                      <span className="badge badge-amber" style={{ fontSize: '0.7rem' }}>
                        <Sparkles size={12} /> Güncelleme Var
                      </span>
                    )}
                    {plugin.installStatus === 'not_installed' && (
                      <span className="badge badge-indigo" style={{ fontSize: '0.7rem' }}>
                        Yüklenmeye Hazır
                      </span>
                    )}
                  </div>
                </div>

                {/* Description */}
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5', marginBottom: '1rem' }}>
                  {plugin.description}
                </p>

                {/* File extension badges */}
                <div style={{ marginBottom: '1rem' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>
                    İlişkili Dosya Uzantıları:
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                    {boundAssocs.map(a => (
                      <span key={a.id} className="badge badge-cyan" style={{ fontSize: '0.72rem', fontFamily: 'var(--font-mono)' }}>
                        {a.extension}
                      </span>
                    ))}
                    {boundAssocs.length === 0 && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>Uzantı bağımsız executable</span>
                    )}
                  </div>
                </div>

                {/* Version & Release info box */}
                <div style={{ background: 'rgba(15, 23, 42, 0.6)', borderRadius: '10px', padding: '0.75rem 1rem', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '1rem' }}>
                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.72rem' }}>Mevcut Sürüm</span>
                    <strong style={{ color: plugin.currentVersion ? '#fff' : 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                      {plugin.currentVersion ? `v${plugin.currentVersion}` : 'Henüz Yok'}
                    </strong>
                  </div>

                  <div style={{ width: '1px', height: '24px', background: 'var(--border-color)' }}></div>

                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.72rem' }}>Canlı GitHub Release</span>
                    <strong style={{ color: '#34d399', fontFamily: 'var(--font-mono)' }}>
                      {plugin.releaseTag} ({plugin.sizeMb} MB)
                    </strong>
                  </div>
                </div>

                {/* Installation progress bar */}
                {isInstalling && (
                  <div style={{ marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#818cf8', marginBottom: '0.3rem' }}>
                      <span>GitHub Release asset indiriliyor & Kuruluyor...</span>
                      <span>%{plugin.downloadProgress || 45}</span>
                    </div>
                    <div style={{ width: '100%', height: '6px', background: 'rgba(15,23,42,0.8)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${plugin.downloadProgress || 45}%`,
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

              {/* Card Footer Action Buttons */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.6rem', paddingTop: '0.8rem', borderTop: '1px solid var(--border-color)' }}>
                <button
                  className="btn-secondary"
                  style={{ fontSize: '0.78rem', padding: '0.4rem 0.7rem' }}
                  onClick={() => onSelectPluginDetail(plugin)}
                >
                  Sürüm Notları
                </button>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {plugin.installStatus === 'not_installed' && (
                    <button
                      className="btn-primary"
                      style={{ fontSize: '0.82rem' }}
                      disabled={isInstalling}
                      onClick={() => onInstallPlugin(plugin.id)}
                    >
                      <Download size={14} /> Kur (.exe)
                    </button>
                  )}

                  {plugin.installStatus === 'update_available' && (
                    <button
                      className="btn-primary"
                      style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', fontSize: '0.82rem' }}
                      disabled={isInstalling}
                      onClick={() => onUpdatePlugin(plugin.id)}
                    >
                      <RefreshCw size={14} className={isInstalling ? 'pulse-glow' : ''} /> Güncelle ({plugin.latestVersion})
                    </button>
                  )}

                  {(plugin.installStatus === 'installed' || plugin.installStatus === 'update_available') && (
                    <button
                      className="btn-secondary"
                      style={{ fontSize: '0.82rem', color: '#34d399', borderColor: 'rgba(16, 185, 129, 0.3)' }}
                      onClick={() => onLaunchPlugin(plugin)}
                    >
                      <Play size={14} /> Çalıştır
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
