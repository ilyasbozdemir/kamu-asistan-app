import { FC } from 'react';
import { Cpu, Play, FileCode2, Plus, ShieldCheck, ShoppingBag, Monitor, HardDrive } from 'lucide-react';
import { SystemInfo } from '../types/electron';

interface NavbarProps {
  activeTab: 'overview' | 'store' | 'installed-apps' | 'plugins' | 'associations' | 'generator' | 'processes';
  setActiveTab: (tab: 'overview' | 'store' | 'installed-apps' | 'plugins' | 'associations' | 'generator' | 'processes') => void;
  onOpenRunner: () => void;
  onNewAssociation: () => void;
  onNewPlugin: () => void;
  runningCount: number;
  updatesCount: number;
  isElectron?: boolean;
  sysInfo?: SystemInfo | null;
  installedCount: number;
}

export const Navbar: FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenRunner,
  onNewAssociation,
  onNewPlugin,
  runningCount,
  updatesCount,
  isElectron,
  sysInfo,
  installedCount,
}) => {
  return (
    <header className="glass-panel" style={{ borderRadius: '0 0 16px 16px', marginBottom: '2rem' }}>
      <div style={{ maxWidth: '1440px', margin: '0 auto', padding: '1rem 2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        
        {/* Brand Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #6366f1 0%, #06b6d4 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 16px rgba(99, 102, 241, 0.4)'
          }}>
            <ShieldCheck size={24} color="#fff" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <h1 style={{ fontSize: '1.25rem', fontWeight: 700, letterSpacing: '-0.02em', background: 'linear-gradient(90deg, #fff 0%, #94a3b8 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Kamu Asistan
              </h1>
              <span className="badge badge-indigo" style={{ fontSize: '0.7rem' }}>
                Desktop Portal & Engine
              </span>
              {isElectron && (
                <span className="badge badge-emerald" style={{ fontSize: '0.7rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                  <Monitor size={12} /> Electron {sysInfo?.platform || 'Desktop'}
                </span>
              )}
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              @ilyasbozdemir GitHub Ekosistemi & Windows Registry Yöneticisi
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', background: 'rgba(15, 23, 42, 0.6)', padding: '0.3rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
          
          <button
            onClick={() => setActiveTab('overview')}
            style={{
              padding: '0.5rem 0.9rem',
              borderRadius: '8px',
              border: 'none',
              fontSize: '0.84rem',
              fontWeight: 500,
              cursor: 'pointer',
              background: activeTab === 'overview' ? 'var(--accent-primary)' : 'transparent',
              color: activeTab === 'overview' ? '#fff' : 'var(--text-muted)',
              transition: 'all 0.2s'
            }}
          >
            Genel Bakış
          </button>

          <button
            onClick={() => setActiveTab('store')}
            style={{
              padding: '0.5rem 0.9rem',
              borderRadius: '8px',
              border: 'none',
              fontSize: '0.84rem',
              fontWeight: 500,
              cursor: 'pointer',
              background: activeTab === 'store' ? 'var(--accent-primary)' : 'transparent',
              color: activeTab === 'store' ? '#fff' : 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              transition: 'all 0.2s'
            }}
          >
            <ShoppingBag size={15} />
            Uygulama Mağazası
            {updatesCount > 0 && (
              <span className="badge badge-amber" style={{ padding: '0.1rem 0.4rem', fontSize: '0.65rem' }}>
                {updatesCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('installed-apps')}
            style={{
              padding: '0.5rem 0.9rem',
              borderRadius: '8px',
              border: 'none',
              fontSize: '0.84rem',
              fontWeight: 500,
              cursor: 'pointer',
              background: activeTab === 'installed-apps' ? 'var(--accent-primary)' : 'transparent',
              color: activeTab === 'installed-apps' ? '#fff' : 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              transition: 'all 0.2s'
            }}
          >
            <HardDrive size={15} />
            Kurulu Windows Uygulamaları
            {installedCount > 0 && (
              <span className="badge badge-emerald" style={{ padding: '0.1rem 0.4rem', fontSize: '0.65rem' }}>
                {installedCount}
              </span>
            )}
          </button>
          
          <button
            onClick={() => setActiveTab('plugins')}
            style={{
              padding: '0.5rem 0.9rem',
              borderRadius: '8px',
              border: 'none',
              fontSize: '0.84rem',
              fontWeight: 500,
              cursor: 'pointer',
              background: activeTab === 'plugins' ? 'var(--accent-primary)' : 'transparent',
              color: activeTab === 'plugins' ? '#fff' : 'var(--text-muted)',
              transition: 'all 0.2s'
            }}
          >
            .Exe Kaydı
          </button>

          <button
            onClick={() => setActiveTab('associations')}
            style={{
              padding: '0.5rem 0.9rem',
              borderRadius: '8px',
              border: 'none',
              fontSize: '0.84rem',
              fontWeight: 500,
              cursor: 'pointer',
              background: activeTab === 'associations' ? 'var(--accent-primary)' : 'transparent',
              color: activeTab === 'associations' ? '#fff' : 'var(--text-muted)',
              transition: 'all 0.2s'
            }}
          >
            Dosya Uzantıları (.dtal)
          </button>

          <button
            onClick={() => setActiveTab('generator')}
            style={{
              padding: '0.5rem 0.9rem',
              borderRadius: '8px',
              border: 'none',
              fontSize: '0.84rem',
              fontWeight: 500,
              cursor: 'pointer',
              background: activeTab === 'generator' ? 'var(--accent-primary)' : 'transparent',
              color: activeTab === 'generator' ? '#fff' : 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              transition: 'all 0.2s'
            }}
          >
            <FileCode2 size={15} />
            NSIS / REG
          </button>

          <button
            onClick={() => setActiveTab('processes')}
            style={{
              padding: '0.5rem 0.9rem',
              borderRadius: '8px',
              border: 'none',
              fontSize: '0.84rem',
              fontWeight: 500,
              cursor: 'pointer',
              background: activeTab === 'processes' ? 'var(--accent-primary)' : 'transparent',
              color: activeTab === 'processes' ? '#fff' : 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              transition: 'all 0.2s'
            }}
          >
            <Cpu size={15} />
            Canlı Süreçler
            {runningCount > 0 && (
              <span className="badge badge-emerald" style={{ padding: '0.1rem 0.4rem', fontSize: '0.65rem' }}>
                {runningCount}
              </span>
            )}
          </button>
        </nav>

        {/* Action Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <button className="btn-secondary" onClick={onNewPlugin} title="Yeni Executable Tanımla">
            <Plus size={15} />
            Yeni Exe
          </button>

          <button className="btn-secondary" onClick={onNewAssociation} title="Yeni Uzantı İlişkisi Tanımla">
            <Plus size={15} />
            Yeni Uzantı
          </button>

          <button className="btn-primary" onClick={onOpenRunner}>
            <Play size={15} />
            Dosya / Process Aç
          </button>
        </div>

      </div>
    </header>
  );
};
