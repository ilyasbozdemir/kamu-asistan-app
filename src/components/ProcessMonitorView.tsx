import { useState, FC } from 'react';
import { ActiveProcess } from '../types/registry';
import { Cpu, Terminal, Square, Trash2 } from 'lucide-react';

interface ProcessMonitorViewProps {
  processes: ActiveProcess[];
  onTerminate: (pid: number) => void;
  onClearTerminated: () => void;
}

export const ProcessMonitorView: FC<ProcessMonitorViewProps> = ({
  processes,
  onTerminate,
  onClearTerminated,
}) => {
  const [selectedPid, setSelectedPid] = useState<number | null>(processes[0]?.pid || null);

  const selectedProcess = processes.find(p => p.pid === selectedPid) || processes[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Top Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Cpu size={24} color="var(--accent-emerald)" />
            Canlı İşlem (Process) Monitörü
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Ekosistem .exe süreçlerinin bellek, işlemci ve konsol günlükleri (IPC stdout)
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
          <button className="btn-secondary" onClick={onClearTerminated}>
            <Trash2 size={16} /> Biten Süreçleri Temizle
          </button>
        </div>
      </div>

      {/* Main Grid: Left Process List, Right Log Inspector */}
      {processes.length === 0 ? (
        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
          <div style={{ background: 'rgba(99, 102, 241, 0.1)', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
            <Cpu size={32} color="var(--accent-primary)" />
          </div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#fff', marginBottom: '0.4rem' }}>
            Henüz Çalışan Bir Process Yok
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Üst menüden "Dosya / Process Aç" butonuna tıklayarak bir .dtal veya .exe sürecini başlatabilirsiniz.
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr', gap: '1.5rem' }}>
          
          {/* Left: Process List */}
          <div className="glass-panel" style={{ padding: '1.25rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#fff', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span>Aktif / Tamamlanan Süreçler</span>
              <span className="badge badge-emerald">{processes.length} Process</span>
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {processes.map(proc => {
                const isSelected = selectedProcess?.pid === proc.pid;
                return (
                  <div
                    key={proc.pid}
                    onClick={() => setSelectedPid(proc.pid)}
                    style={{
                      padding: '0.85rem 1rem',
                      borderRadius: '10px',
                      background: isSelected ? 'rgba(99, 102, 241, 0.18)' : 'rgba(15, 23, 42, 0.5)',
                      border: isSelected ? '1px solid var(--accent-primary)' : '1px solid var(--border-color)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      transition: 'all 0.2s'
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <strong style={{ fontSize: '0.92rem', color: '#fff' }}>{proc.exeName}</strong>
                        <span className="badge badge-indigo" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem' }}>
                          PID: {proc.pid}
                        </span>
                      </div>

                      {proc.targetFile && (
                        <div style={{ fontSize: '0.78rem', color: '#38bdf8', marginTop: '0.2rem', fontFamily: 'var(--font-mono)' }}>
                          {proc.targetFile}
                        </div>
                      )}

                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                        Başlangıç: {proc.startedAt} | RAM: {proc.memoryMb} MB | CPU: %{proc.cpuUsage}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      {proc.status === 'Running' ? (
                        <span className="badge badge-emerald" style={{ fontSize: '0.68rem' }}>Çalışıyor</span>
                      ) : (
                        <span className="badge badge-amber" style={{ fontSize: '0.68rem' }}>Durduruldu</span>
                      )}

                      {proc.status === 'Running' && (
                        <button
                          className="btn-secondary"
                          style={{ padding: '0.25rem 0.5rem', fontSize: '0.7rem', color: 'var(--accent-rose)' }}
                          onClick={(e) => {
                            e.stopPropagation();
                            onTerminate(proc.pid);
                          }}
                          title="Süreci Sonlandır"
                        >
                          <Square size={12} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Selected Process Console Log Inspector */}
          {selectedProcess && (
            <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column' }}>
              
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', paddingBottom: '0.8rem', borderBottom: '1px solid var(--border-color)' }}>
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#fff', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Terminal size={18} color="var(--accent-cyan)" />
                    Process stdout / Consoles (PID: {selectedProcess.pid})
                  </h3>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginTop: '0.2rem' }}>
                    {selectedProcess.commandLine}
                  </div>
                </div>

                {selectedProcess.status === 'Running' && (
                  <button className="btn-secondary" style={{ color: 'var(--accent-rose)', fontSize: '0.78rem' }} onClick={() => onTerminate(selectedProcess.pid)}>
                    <Square size={14} /> Süreci Sonlandır
                  </button>
                )}
              </div>

              {/* Logs box */}
              <div className="code-container" style={{ flex: 1, minHeight: '320px', maxHeight: '450px', fontSize: '0.82rem' }}>
                {selectedProcess.logs.map((log, idx) => (
                  <div key={idx} style={{ marginBottom: '0.3rem', color: log.includes('FILE_ROUTER') ? '#38bdf8' : log.includes('REGISTRY') ? '#a78bfa' : '#e2e8f0' }}>
                    {log}
                  </div>
                ))}
              </div>

            </div>
          )}

        </div>
      )}

    </div>
  );
};
