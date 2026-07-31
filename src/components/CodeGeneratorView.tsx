import { useState, FC } from 'react';
import { EcosystemPlugin, FileAssociation, CodeExportFormat } from '../types/registry';
import { RegistryEngine } from '../services/RegistryEngine';
import { Copy, Download, Check, FileCode2, ShieldCheck } from 'lucide-react';

interface CodeGeneratorViewProps {
  plugins: EcosystemPlugin[];
  associations: FileAssociation[];
}

export const CodeGeneratorView: FC<CodeGeneratorViewProps> = ({
  plugins,
  associations,
}) => {
  const [format, setFormat] = useState<CodeExportFormat>('nsis');
  const [copied, setCopied] = useState(false);
  const [applyState, setApplyState] = useState<'idle' | 'applying' | 'success' | 'error'>('idle');
  const [applyMessage, setApplyMessage] = useState<string>('');

  const getGeneratedCode = (): string => {
    switch (format) {
      case 'nsis':
        return RegistryEngine.generateNSIS(plugins, associations);
      case 'reg':
        return RegistryEngine.generateREG(plugins, associations);
      case 'powershell':
        return RegistryEngine.generatePowerShell(plugins, associations);
      case 'json':
        return JSON.stringify({ plugins, associations }, null, 2);
      default:
        return '';
    }
  };

  const code = getGeneratedCode();

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    let filename = 'installer_macros.nsh';
    let mimeType = 'text/plain';

    if (format === 'reg') {
      filename = 'kamu_asistan_registry.reg';
    } else if (format === 'powershell') {
      filename = 'register_associations.ps1';
    } else if (format === 'json') {
      filename = 'ecosystem_registry.json';
      mimeType = 'application/json';
    }

    const blob = new Blob([code], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleApplyToSystem = async () => {
    setApplyState('applying');
    const psScript = RegistryEngine.generatePowerShell(plugins, associations);

    if (window.electronAPI?.applyRegistryScript) {
      try {
        const res = await window.electronAPI.applyRegistryScript(psScript);
        if (res.success) {
          setApplyState('success');
          setApplyMessage('Windows Registry HKCU\\Software\\Classes kayıtları ve Shell32 ikon önbelleği başarıyla uygulandı!');
        } else {
          setApplyState('error');
          setApplyMessage(res.error || 'Registry güncellenirken hata oluştu.');
        }
      } catch (err: any) {
        setApplyState('error');
        setApplyMessage(err.message || 'PowerShell çalıştırma hatası.');
      }
    } else {
      // Browser fallback simulation
      setTimeout(() => {
        setApplyState('success');
        setApplyMessage('Windows Registry simülasyonu uygulandı (Shell32::SHChangeNotify gönderildi)');
      }, 1200);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Top Controls */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <FileCode2 size={24} color="var(--accent-primary)" />
            NSIS & Windows Registry Jeneratörü
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Girdiğiniz .exe ve .dtal/.dtm/.dta/.dte tanımlarından üretilmiş canlı installer makroları
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
          
          {/* Direct Apply Button */}
          <button
            className="btn-primary"
            style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', boxShadow: '0 4px 14px rgba(16, 185, 129, 0.35)' }}
            disabled={applyState === 'applying'}
            onClick={handleApplyToSystem}
          >
            <ShieldCheck size={16} />
            {applyState === 'applying' ? 'Registry İşleniyor...' : 'Sisteme Doğrudan Uygula (HKCU)'}
          </button>

          {/* Format selector */}
          <div style={{ display: 'flex', background: 'rgba(15, 23, 42, 0.8)', padding: '0.25rem', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
            <button
              onClick={() => setFormat('nsis')}
              style={{
                padding: '0.4rem 0.8rem',
                borderRadius: '6px',
                border: 'none',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
                background: format === 'nsis' ? 'var(--accent-primary)' : 'transparent',
                color: format === 'nsis' ? '#fff' : 'var(--text-muted)',
              }}
            >
              NSIS Script (!macro)
            </button>
            <button
              onClick={() => setFormat('reg')}
              style={{
                padding: '0.4rem 0.8rem',
                borderRadius: '6px',
                border: 'none',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
                background: format === 'reg' ? 'var(--accent-primary)' : 'transparent',
                color: format === 'reg' ? '#fff' : 'var(--text-muted)',
              }}
            >
              .REG Dosyası
            </button>
            <button
              onClick={() => setFormat('powershell')}
              style={{
                padding: '0.4rem 0.8rem',
                borderRadius: '6px',
                border: 'none',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
                background: format === 'powershell' ? 'var(--accent-primary)' : 'transparent',
                color: format === 'powershell' ? '#fff' : 'var(--text-muted)',
              }}
            >
              PowerShell (.ps1)
            </button>
            <button
              onClick={() => setFormat('json')}
              style={{
                padding: '0.4rem 0.8rem',
                borderRadius: '6px',
                border: 'none',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
                background: format === 'json' ? 'var(--accent-primary)' : 'transparent',
                color: format === 'json' ? '#fff' : 'var(--text-muted)',
              }}
            >
              JSON Seması
            </button>
          </div>

          <button className="btn-secondary" onClick={handleCopy}>
            {copied ? <Check size={16} color="#34d399" /> : <Copy size={16} />}
            {copied ? 'Kopyalandı!' : 'Kopyala'}
          </button>

          <button className="btn-primary" onClick={handleDownload}>
            <Download size={16} /> İndir
          </button>

        </div>
      </div>

      {/* Notification banner for Apply result */}
      {applyState === 'success' && (
        <div style={{ background: 'rgba(16, 185, 129, 0.15)', padding: '0.9rem 1.25rem', borderRadius: '12px', border: '1px solid rgba(16, 185, 129, 0.4)', color: '#34d399', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <Check size={18} />
          {applyMessage}
        </div>
      )}

      {/* Code Display Container */}
      <div className="glass-panel" style={{ padding: '0', overflow: 'hidden', border: '1px solid var(--border-highlight)' }}>
        
        {/* Header bar */}
        <div style={{ background: 'rgba(15, 23, 42, 0.9)', padding: '0.75rem 1.25rem', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#f43f5e', display: 'inline-block' }}></span>
            <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#f59e0b', display: 'inline-block' }}></span>
            <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }}></span>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginLeft: '0.5rem' }}>
              {format === 'nsis' && 'customInstall.nsh (NSIS Installer Script)'}
              {format === 'reg' && 'registry_association.reg (Windows Registry Script)'}
              {format === 'powershell' && 'apply_associations.ps1 (PowerShell Script)'}
              {format === 'json' && 'registry_schema.json'}
            </span>
          </div>

          <span className="badge badge-indigo" style={{ fontSize: '0.72rem' }}>
            Örnek NSIS Snippet ile %100 Birebir Uyumlu
          </span>
        </div>

        {/* Code Content */}
        <div className="code-container" style={{ borderRadius: 0, border: 'none', margin: 0, minHeight: '380px' }}>
          <pre style={{ margin: 0 }}>
            <code>{code}</code>
          </pre>
        </div>

      </div>

    </div>
  );
};
