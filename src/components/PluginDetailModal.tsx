import { FC } from 'react';
import { EcosystemPlugin, FileAssociation } from '../types/registry';
import { X, Github, ExternalLink, Download, RefreshCw, Play, FileText } from 'lucide-react';

interface PluginDetailModalProps {
  plugin: EcosystemPlugin;
  associations: FileAssociation[];
  onClose: () => void;
  onInstall: (pluginId: string) => void;
  onUpdate: (pluginId: string) => void;
  onLaunch: (plugin: EcosystemPlugin) => void;
}

export const PluginDetailModal: FC<PluginDetailModalProps> = ({
  plugin,
  associations,
  onClose,
  onInstall,
  onUpdate,
  onLaunch,
}) => {
  const boundAssocs = associations.filter(a => a.exeId === plugin.id);

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '640px', padding: '2rem', borderRadius: '18px', position: 'relative', border: '1px solid var(--border-highlight)' }}>
        
        {/* Close button */}
        <button
          onClick={onClose}
          style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
        >
          <X size={20} />
        </button>

        {/* Modal Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#fff' }}>{plugin.name}</h2>
              <span className="badge badge-indigo">{plugin.releaseTag}</span>
            </div>
            <a
              href={`https://github.com/${plugin.repoOwner}/${plugin.repoName}`}
              target="_blank"
              rel="noreferrer"
              style={{ fontSize: '0.82rem', color: '#818cf8', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.3rem', marginTop: '0.2rem' }}
            >
              <Github size={14} /> {plugin.repoOwner}/{plugin.repoName} <ExternalLink size={12} />
            </a>
          </div>
        </div>

        {/* Release Specs Box */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.8rem', background: 'rgba(15, 23, 42, 0.6)', padding: '0.8rem 1rem', borderRadius: '12px', border: '1px solid var(--border-color)', marginBottom: '1.5rem', fontSize: '0.82rem' }}>
          <div>
            <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.72rem' }}>Yayın Tarihi</span>
            <strong style={{ color: '#fff' }}>{plugin.releaseDate}</strong>
          </div>

          <div>
            <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.72rem' }}>Kurulum Dosya Boyutu</span>
            <strong style={{ color: '#fff' }}>{plugin.sizeMb} MB</strong>
          </div>

          <div>
            <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.72rem' }}>ProgID Tanımı</span>
            <strong style={{ color: '#a78bfa', fontFamily: 'var(--font-mono)' }}>{plugin.progId}</strong>
          </div>
        </div>

        {/* GitHub Release Notes */}
        <div style={{ marginBottom: '1.5rem' }}>
          <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: '#fff', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <FileText size={16} color="var(--accent-primary)" />
            GitHub Release Sürüm Notları (Changelog)
          </h4>
          <div style={{ background: '#090d16', padding: '1rem', borderRadius: '10px', border: '1px solid var(--border-color)', fontSize: '0.85rem', color: '#e2e8f0', whiteSpace: 'pre-line', lineHeight: '1.6' }}>
            {plugin.releaseNotes}
          </div>
        </div>

        {/* Associated Extensions */}
        <div style={{ marginBottom: '1.5rem' }}>
          <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: '#fff', marginBottom: '0.5rem' }}>
            Kurulacak Windows Dosya İlişkileri
          </h4>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            {boundAssocs.map(a => (
              <div key={a.id} style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '0.4rem 0.8rem', borderRadius: '8px', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem' }}>
                <span className="badge badge-cyan" style={{ fontFamily: 'var(--font-mono)' }}>{a.extension}</span>
                <span style={{ color: 'var(--text-muted)' }}>{a.itemName || a.contentType}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.8rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
          <button className="btn-secondary" onClick={onClose}>
            Kapat
          </button>

          {plugin.installStatus === 'not_installed' && (
            <button className="btn-primary" onClick={() => { onInstall(plugin.id); onClose(); }}>
              <Download size={16} /> GitHub'dan İndir & Kur
            </button>
          )}

          {plugin.installStatus === 'update_available' && (
            <button className="btn-primary" style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' }} onClick={() => { onUpdate(plugin.id); onClose(); }}>
              <RefreshCw size={16} /> Güncellemeyi Yükle ({plugin.latestVersion})
            </button>
          )}

          {(plugin.installStatus === 'installed' || plugin.installStatus === 'update_available') && (
            <button className="btn-primary" onClick={() => { onLaunch(plugin); onClose(); }}>
              <Play size={16} /> Uygulamayı Çalıştır
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
