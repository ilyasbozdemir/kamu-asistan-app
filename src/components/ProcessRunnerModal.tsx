import { useState, FC } from 'react';
import { EcosystemPlugin, FileAssociation, ActiveProcess } from '../types/registry';
import { ProcessRouter } from '../services/ProcessRouter';
import { Play, FileCheck, CheckCircle2, AlertCircle, X } from 'lucide-react';

interface ProcessRunnerModalProps {
  plugins: EcosystemPlugin[];
  associations: FileAssociation[];
  onLaunch: (process: ActiveProcess) => void;
  onClose: () => void;
}

export const ProcessRunnerModal: FC<ProcessRunnerModalProps> = ({
  plugins,
  associations,
  onLaunch,
  onClose,
}) => {
  const [mode, setMode] = useState<'file' | 'exe'>('file');
  
  // File mode states
  const [selectedFileName, setSelectedFileName] = useState<string>('proje_dosyasi.dtal');
  const [customFileText, setCustomFileText] = useState<string>('ornek_hakedis.dtal');
  
  // Exe mode states
  const [selectedExeId, setSelectedExeId] = useState<string>(plugins[0]?.id || '');
  const [extraArgs, setExtraArgs] = useState<string>('');

  const resolved = ProcessRouter.resolveExecutableForFile(selectedFileName, associations, plugins);

  const sampleFiles = [
    { name: 'ornek_proje.dtal', desc: 'DT Asistan Lite Proje Dosyası (.dtal)' },
    { name: 'metraj_tablosu.dtm', desc: 'DT Asistan Metraj Şablonu (.dtm)' },
    { name: 'birim_analiz.dta', desc: 'DT Asistan Analiz Verisi (.dta)' },
    { name: 'sartname.dte', desc: 'DT Asistan Ek Dosyası (.dte)' },
    { name: 'mevzuat_paketi.kmp', desc: 'Kamu Asistan Mevzuat Paketi (.kmp)' },
  ];

  const handleLaunchFile = (fileNameToLaunch: string) => {
    const res = ProcessRouter.resolveExecutableForFile(fileNameToLaunch, associations, plugins);
    if (!res) return;

    const newProc = ProcessRouter.launchProcess(res.plugin, fileNameToLaunch, extraArgs);
    onLaunch(newProc);
    onClose();
  };

  const handleLaunchExeDirect = () => {
    const plugin = plugins.find(p => p.id === selectedExeId);
    if (!plugin) return;

    const newProc = ProcessRouter.launchProcess(plugin, undefined, extraArgs);
    onLaunch(newProc);
    onClose();
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '620px', padding: '2rem', borderRadius: '16px', position: 'relative' }}>
        
        {/* Close Button */}
        <button
          onClick={onClose}
          style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
        >
          <X size={20} />
        </button>

        {/* Modal Header */}
        <div style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Play size={20} color="var(--accent-emerald)" />
            Dosya & Process Başlatıcı Simülatörü
          </h3>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
            Windows Registry Shell Open komutunu ve ilişkili .exe uygulamasını simüle edin
          </p>
        </div>

        {/* Mode Selector Tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', background: 'rgba(15, 23, 42, 0.6)', padding: '0.3rem', borderRadius: '10px', marginBottom: '1.5rem', border: '1px solid var(--border-color)' }}>
          <button
            onClick={() => setMode('file')}
            style={{
              flex: 1,
              padding: '0.5rem',
              borderRadius: '8px',
              border: 'none',
              fontSize: '0.85rem',
              fontWeight: 600,
              cursor: 'pointer',
              background: mode === 'file' ? 'var(--accent-primary)' : 'transparent',
              color: mode === 'file' ? '#fff' : 'var(--text-muted)',
            }}
          >
            Dosya İlişkisi İle Aç (.dtal / .dtm ...)
          </button>
          <button
            onClick={() => setMode('exe')}
            style={{
              flex: 1,
              padding: '0.5rem',
              borderRadius: '8px',
              border: 'none',
              fontSize: '0.85rem',
              fontWeight: 600,
              cursor: 'pointer',
              background: mode === 'exe' ? 'var(--accent-primary)' : 'transparent',
              color: mode === 'exe' ? '#fff' : 'var(--text-muted)',
            }}
          >
            Doğrudan .Exe Başlat
          </button>
        </div>

        {/* Mode File */}
        {mode === 'file' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
            
            {/* Quick Sample Files */}
            <div>
              <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>
                Örnek Ekosistem Dosyası Seçin:
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                {sampleFiles.map(file => (
                  <div
                    key={file.name}
                    onClick={() => setSelectedFileName(file.name)}
                    style={{
                      padding: '0.65rem 0.9rem',
                      borderRadius: '8px',
                      background: selectedFileName === file.name ? 'rgba(99, 102, 241, 0.2)' : 'rgba(15, 23, 42, 0.5)',
                      border: selectedFileName === file.name ? '1px solid var(--accent-primary)' : '1px solid var(--border-color)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      transition: 'all 0.2s'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      <FileCheck size={16} color={selectedFileName === file.name ? '#818cf8' : 'var(--text-muted)'} />
                      <span style={{ fontSize: '0.88rem', fontWeight: 600, color: '#fff', fontFamily: 'var(--font-mono)' }}>
                        {file.name}
                      </span>
                    </div>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{file.desc}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Custom file name input */}
            <div>
              <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>
                Veya Özel Dosya Adı Girin:
              </label>
              <div style={{ display: 'flex', gap: '0.6rem' }}>
                <input
                  type="text"
                  className="input-field"
                  value={customFileText}
                  onChange={e => {
                    setCustomFileText(e.target.value);
                    setSelectedFileName(e.target.value);
                  }}
                  placeholder="proje_dosyasi.dtal"
                />
              </div>
            </div>

            {/* Resolution Box */}
            <div style={{ background: 'rgba(15, 23, 42, 0.8)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-highlight)' }}>
              {resolved ? (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <CheckCircle2 size={16} color="#34d399" />
                    <strong style={{ fontSize: '0.88rem', color: '#fff' }}>Yönlendirilen .Exe Algılandı!</strong>
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                    <div>İlişkili Uygulama: <span style={{ color: '#38bdf8', fontWeight: 600 }}>{resolved.plugin.name} ({resolved.plugin.exeFileName})</span></div>
                    <div>ProgID: <span style={{ color: '#a78bfa', fontFamily: 'var(--font-mono)' }}>{resolved.plugin.progId}</span></div>
                    <div>Shell Open Komutu: <code style={{ color: '#e2e8f0', background: 'rgba(0,0,0,0.5)', padding: '0.2rem 0.4rem', borderRadius: '4px' }}>"{resolved.plugin.defaultInstDir}\{resolved.plugin.exeFileName}" "{selectedFileName}"</code></div>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-rose)' }}>
                  <AlertCircle size={16} />
                  <span style={{ fontSize: '0.85rem' }}>Bu dosya uzantısı için tanımlı .exe ilişkisi bulunamadı!</span>
                </div>
              )}
            </div>

            {/* Submit */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.8rem', marginTop: '0.5rem' }}>
              <button className="btn-secondary" onClick={onClose}>İptal</button>
              <button
                className="btn-primary"
                disabled={!resolved}
                onClick={() => handleLaunchFile(selectedFileName)}
                style={{ opacity: resolved ? 1 : 0.5 }}
              >
                <Play size={16} /> Process İşlemini Başlat
              </button>
            </div>

          </div>
        )}

        {/* Mode Exe Direct */}
        {mode === 'exe' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
            
            <div>
              <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>
                Çalıştırılacak Executable Dosyası
              </label>
              <select
                className="input-field"
                value={selectedExeId}
                onChange={e => setSelectedExeId(e.target.value)}
              >
                {plugins.map(p => (
                  <option key={p.id} value={p.id} style={{ background: '#0f172a' }}>
                    {p.exeFileName} - {p.name} ({p.progId})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>
                Komut Satırı Ek Argümanları (Opsiyonel)
              </label>
              <input
                type="text"
                className="input-field"
                placeholder="Örn: --mode=quiet --config=default"
                value={extraArgs}
                onChange={e => setExtraArgs(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.8rem', marginTop: '1rem' }}>
              <button className="btn-secondary" onClick={onClose}>İptal</button>
              <button className="btn-primary" onClick={handleLaunchExeDirect}>
                <Play size={16} /> Exe Sürecini Başlat
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
