import { useState, FC } from 'react';
import { EcosystemPlugin, FileAssociation } from '../types/registry';
import { WinregTestResult } from '../types/electron';
import { RegistryEngine } from '../services/RegistryEngine';
import { ShieldCheck, Play, CheckCircle2, XCircle, RefreshCw, Layers, FileCode2 } from 'lucide-react';

interface WinregTestLabViewProps {
  plugins: EcosystemPlugin[];
  associations: FileAssociation[];
}

export const WinregTestLabView: FC<WinregTestLabViewProps> = ({
  plugins,
  associations,
}) => {
  const [testResults, setTestResults] = useState<WinregTestResult[]>([]);
  const [isTesting, setIsTesting] = useState<boolean>(false);
  const [applyState, setApplyState] = useState<'idle' | 'applying' | 'success' | 'error'>('idle');
  const [applyMessage, setApplyMessage] = useState<string>('');

  const keysToTest = [
    // Extensions
    ...associations.map(a => a.extension),
    // ProgIDs
    ...plugins.map(p => p.progId),
  ];

  const handleRunWinregTest = async () => {
    setIsTesting(true);

    if (window.electronAPI?.testWinregKeys) {
      try {
        const results = await window.electronAPI.testWinregKeys(keysToTest);
        setTestResults(results);
      } catch (err: any) {
        console.error('Winreg test error:', err);
      }
    } else {
      // Browser fallback simulation
      setTimeout(() => {
        setTestResults(
          keysToTest.map((k, i) => ({
            key: k,
            exists: i % 2 === 0,
            value: i % 2 === 0 ? `Simulated Registry Value (${k})` : undefined,
          }))
        );
      }, 1000);
    }

    setIsTesting(false);
  };

  const handleApplyWinregFix = async () => {
    setApplyState('applying');
    const psScript = RegistryEngine.generatePowerShell(plugins, associations);

    if (window.electronAPI?.applyRegistryScript) {
      try {
        const res = await window.electronAPI.applyRegistryScript(psScript);
        if (res.success) {
          setApplyState('success');
          setApplyMessage('Eksik Winreg HKCU kayıtları başarıyla oluşturuldu ve ikon önbelleği yenilendi!');
          // Re-run test
          handleRunWinregTest();
        } else {
          setApplyState('error');
          setApplyMessage(res.error || 'Winreg yazma hatası.');
        }
      } catch (err: any) {
        setApplyState('error');
        setApplyMessage(err.message || 'PowerShell hatası.');
      }
    } else {
      setTimeout(() => {
        setApplyState('success');
        setApplyMessage('Simüle edilen Winreg kayıtları başarıyla işlendi.');
        handleRunWinregTest();
      }, 1200);
    }
  };

  const registeredCount = testResults.filter(r => r.exists).length;
  const missingCount = testResults.filter(r => !r.exists).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Hero / Header */}
      <div className="glass-panel" style={{ padding: '1.8rem 2rem', background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.8) 0%, rgba(99, 102, 241, 0.15) 100%)', border: '1px solid var(--border-highlight)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.5rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.4rem' }}>
              <span className="badge badge-indigo" style={{ fontSize: '0.75rem' }}>
                <ShieldCheck size={12} /> Winreg Engine (HKCU\\Software\\Classes)
              </span>
              <span className="badge badge-cyan" style={{ fontSize: '0.75rem' }}>
                {keysToTest.length} Ekosistem Anahtarı
              </span>
            </div>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 700, color: '#fff', letterSpacing: '-0.02em' }}>
              Winreg Kayıt Defteri Test & Doğrulama Laboratuvarı
            </h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: '0.3rem', maxWidth: '680px' }}>
              Kamu Asistan ekosistemindeki `.dtal`, `.dtm`, `.evr`, `.aks`, `.dsd` uzantılarını ve `DTAsistan.Document` ProgID kayıtlarını Windows HKCU Kayıt Defterinde canlı olarak test edin.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
            <button
              className="btn-primary"
              onClick={handleRunWinregTest}
              disabled={isTesting}
              style={{ padding: '0.65rem 1.2rem', fontSize: '0.9rem' }}
            >
              <Play size={16} className={isTesting ? 'pulse-glow' : ''} />
              {isTesting ? 'Winreg Taranıyor...' : 'Winreg İle Kayıt Defterini Test Et'}
            </button>

            {testResults.length > 0 && missingCount > 0 && (
              <button
                className="btn-secondary"
                style={{ borderColor: 'rgba(16, 185, 129, 0.4)', color: '#34d399' }}
                onClick={handleApplyWinregFix}
                disabled={applyState === 'applying'}
              >
                <RefreshCw size={16} className={applyState === 'applying' ? 'pulse-glow' : ''} />
                {applyState === 'applying' ? 'Winreg Kayıtları Yazılıyor...' : 'Eksik Kayıtları Otomatik Oluştur'}
              </button>
            )}
          </div>
        </div>

        {applyState === 'success' && (
          <div style={{ background: 'rgba(16, 185, 129, 0.15)', padding: '0.8rem 1rem', borderRadius: '10px', border: '1px solid rgba(16, 185, 129, 0.4)', color: '#34d399', fontSize: '0.85rem', marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CheckCircle2 size={16} />
            {applyMessage}
          </div>
        )}
      </div>

      {/* Test Stats summary */}
      {testResults.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
          <div className="glass-panel" style={{ padding: '1rem 1.25rem', borderLeft: '4px solid #10b981' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Kayıt Defterinde Doğrulanan</span>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#34d399', marginTop: '0.2rem' }}>
              {registeredCount} / {testResults.length}
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '1rem 1.25rem', borderLeft: '4px solid #f43f5e' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Kayıtsız / Eksik Anahtar</span>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#f43f5e', marginTop: '0.2rem' }}>
              {missingCount}
            </div>
          </div>
        </div>
      )}

      {/* Test Results Table */}
      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#fff', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Layers size={18} color="#818cf8" />
          Ekosistem Kayıt Defteri Anahtarları & Winreg Durumu
        </h3>

        {testResults.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <FileCode2 size={40} style={{ margin: '0 auto 0.8rem auto', display: 'block', opacity: 0.5 }} />
            <p style={{ fontSize: '0.95rem' }}>Testi başlatmak için yukarıdaki <strong>"Winreg İle Kayıt Defterini Test Et"</strong> butonuna basın.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1rem' }}>
            {testResults.map((item, idx) => (
              <div
                key={idx}
                style={{
                  background: 'rgba(15, 23, 42, 0.7)',
                  padding: '1rem',
                  borderRadius: '12px',
                  border: item.exists ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(244, 63, 94, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
              >
                <div>
                  <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#fff', fontFamily: 'var(--font-mono)' }}>
                    HKCU\\Software\\Classes\\{item.key}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                    {item.value || (item.exists ? 'Kayıt Defteri Anahtarı Aktif' : 'Anahtar Mevcut Değil')}
                  </div>
                </div>

                <div>
                  {item.exists ? (
                    <span className="badge badge-emerald" style={{ fontSize: '0.75rem' }}>
                      <CheckCircle2 size={12} /> Winreg Doğrulandı
                    </span>
                  ) : (
                    <span className="badge" style={{ background: 'rgba(244, 63, 94, 0.2)', color: '#f43f5e', border: '1px solid rgba(244, 63, 94, 0.4)', fontSize: '0.75rem' }}>
                      <XCircle size={12} /> Eksik Kayıt
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
