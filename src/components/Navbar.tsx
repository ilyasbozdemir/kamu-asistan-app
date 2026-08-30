import { FC } from 'react';
import { ShieldCheck, RefreshCw, Monitor, Github } from 'lucide-react';
import { SystemInfo } from '../types/electron';

interface NavbarProps {
  isElectron?: boolean;
  sysInfo?: SystemInfo | null;
  isCheckingGitHub?: boolean;
  onCheckUpdates?: () => void;
}

export const Navbar: FC<NavbarProps> = ({
  isElectron,
  sysInfo,
  isCheckingGitHub,
  onCheckUpdates,
}) => {
  return (
    <header className="glass-panel" style={{ borderRadius: '0 0 16px 16px', marginBottom: '2rem', borderBottom: '1px solid var(--border-highlight)' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '1rem 2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        
        {/* Brand Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <h1 style={{ fontSize: '1.3rem', fontWeight: 700, letterSpacing: '-0.02em', color: '#fff' }}>
                Kamu Asistan Portalı
              </h1>
              {isElectron && (
                <span className="badge badge-emerald" style={{ fontSize: '0.72rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                  <Monitor size={12} /> Electron {sysInfo?.platform || 'Desktop'}
                </span>
              )}
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              @ilyasbozdemir Masaüstü Ekosistem & Uygulama Yöneticisi
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
          <a
            href="https://github.com/ilyasbozdemir"
            target="_blank"
            rel="noreferrer"
            className="btn-secondary"
            style={{ fontSize: '0.82rem', padding: '0.5rem 0.9rem', textDecoration: 'none' }}
          >
            <Github size={15} /> GitHub Repo
          </a>

          <button
            className="btn-primary"
            onClick={onCheckUpdates}
            disabled={isCheckingGitHub}
            style={{ fontSize: '0.84rem', padding: '0.5rem 1rem' }}
          >
            <RefreshCw size={15} className={isCheckingGitHub ? 'pulse-glow' : ''} />
            {isCheckingGitHub ? 'Kontrol Ediliyor...' : 'Güncellemeleri Kontrol Et'}
          </button>
        </div>

      </div>
    </header>
  );
};
