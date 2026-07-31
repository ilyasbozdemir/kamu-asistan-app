import { useState, FC } from 'react';
import { EcosystemPlugin } from '../types/registry';
import { Plus, Trash2, Edit3, Cpu, Building2, Briefcase, FilePieChart, Droplets, BookOpen, FileText } from 'lucide-react';

interface PluginManagerProps {
  plugins: EcosystemPlugin[];
  onAddPlugin: (plugin: EcosystemPlugin) => void;
  onUpdatePlugin: (plugin: EcosystemPlugin) => void;
  onDeletePlugin: (id: string) => void;
  showAddModal: boolean;
  setShowAddModal: (show: boolean) => void;
}

export const PluginManager: FC<PluginManagerProps> = ({
  plugins,
  onAddPlugin,
  onUpdatePlugin,
  onDeletePlugin,
  showAddModal,
  setShowAddModal,
}) => {
  const [editingPlugin, setEditingPlugin] = useState<EcosystemPlugin | null>(null);

  const [formData, setFormData] = useState<{
    name: string;
    exeFileName: string;
    defaultInstDir: string;
    description: string;
    version: string;
    progId: string;
    progIdTitle: string;
    isPrimary: boolean;
  }>({
    name: '',
    exeFileName: '',
    defaultInstDir: '$INSTDIR',
    description: '',
    version: '1.0.0',
    progId: '',
    progIdTitle: '',
    isPrimary: false,
  });

  const handleOpenAdd = () => {
    setEditingPlugin(null);
    setFormData({
      name: '',
      exeFileName: '',
      defaultInstDir: '$INSTDIR',
      description: '',
      version: '1.0.0',
      progId: '',
      progIdTitle: '',
      isPrimary: false,
    });
    setShowAddModal(true);
  };

  const handleOpenEdit = (plugin: EcosystemPlugin) => {
    setEditingPlugin(plugin);
    setFormData({
      name: plugin.name,
      exeFileName: plugin.exeFileName,
      defaultInstDir: plugin.defaultInstDir,
      description: plugin.description,
      version: plugin.latestVersion,
      progId: plugin.progId,
      progIdTitle: plugin.progIdTitle,
      isPrimary: plugin.isPrimary,
    });
    setShowAddModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.exeFileName || !formData.progId) return;

    if (editingPlugin) {
      onUpdatePlugin({
        ...editingPlugin,
        name: formData.name,
        exeFileName: formData.exeFileName,
        defaultInstDir: formData.defaultInstDir,
        description: formData.description,
        latestVersion: formData.version,
        progId: formData.progId,
        progIdTitle: formData.progIdTitle,
        isPrimary: formData.isPrimary,
      });
    } else {
      const newPlugin: EcosystemPlugin = {
        id: `plugin-${Date.now()}`,
        name: formData.name,
        repoOwner: 'ilyasbozdemir',
        repoName: `${formData.exeFileName.toLowerCase().replace('.exe', '')}-app`,
        exeFileName: formData.exeFileName.endsWith('.exe') ? formData.exeFileName : `${formData.exeFileName}.exe`,
        defaultInstDir: formData.defaultInstDir,
        description: formData.description,
        currentVersion: formData.version,
        latestVersion: formData.version,
        releaseTag: `v${formData.version}`,
        releaseDate: new Date().toISOString().split('T')[0],
        releaseNotes: 'Yeni eklenen eklenti.',
        downloadUrl: `https://github.com/ilyasbozdemir/${formData.exeFileName}/releases`,
        sizeMb: 25.0,
        icon: 'Cpu',
        progId: formData.progId,
        progIdTitle: formData.progIdTitle || formData.name,
        isPrimary: formData.isPrimary,
        installStatus: 'installed',
      };
      onAddPlugin(newPlugin);
    }

    setShowAddModal(false);
  };

  const getIconComponent = (iconName: string) => {
    switch (iconName) {
      case 'Briefcase': return <Briefcase size={22} color="#818cf8" />;
      case 'Building2': return <Building2 size={22} color="#22d3ee" />;
      case 'FilePieChart': return <FilePieChart size={22} color="#34d399" />;
      case 'Droplets': return <Droplets size={22} color="#38bdf8" />;
      case 'BookOpen': return <BookOpen size={22} color="#a78bfa" />;
      case 'FileText': return <FileText size={22} color="#f43f5e" />;
      default: return <Cpu size={22} color="#818cf8" />;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fff' }}>
            Ekosistem .Exe Uygulama Kayıt Defteri
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Kamu Asistan ve DT Asistan ekosistemindeki executable ikili dosyalar ve ProgID tanımları
          </p>
        </div>
        <button className="btn-primary" onClick={handleOpenAdd}>
          <Plus size={16} /> Yeni .Exe Ekle
        </button>
      </div>

      {/* Plugins Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.25rem' }}>
        {plugins.map(plugin => (
          <div key={plugin.id} className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                  <div style={{ padding: '0.6rem', borderRadius: '10px', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid var(--border-color)' }}>
                    {getIconComponent(plugin.icon)}
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#fff' }}>{plugin.name}</h3>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                      v{plugin.latestVersion}
                    </span>
                  </div>
                </div>

                {plugin.isPrimary && (
                  <span className="badge badge-emerald" style={{ fontSize: '0.7rem' }}>
                    Ana Uygulama
                  </span>
                )}
              </div>

              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.2rem', lineHeight: '1.5' }}>
                {plugin.description}
              </p>

              {/* Details table */}
              <div style={{ background: 'rgba(15, 23, 42, 0.6)', borderRadius: '10px', padding: '0.8rem', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.8rem' }}>
                
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Çalıştırılabilir Dosya:</span>
                  <code style={{ color: '#38bdf8', fontWeight: 600 }}>{plugin.exeFileName}</code>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Dizin Yolu:</span>
                  <code style={{ color: '#e2e8f0' }}>{plugin.defaultInstDir}\{plugin.exeFileName}</code>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>ProgID Kimliği:</span>
                  <code style={{ color: '#a78bfa' }}>{plugin.progId}</code>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>ProgID Başlığı:</span>
                  <span style={{ color: '#f1f5f9', fontWeight: 500 }}>{plugin.progIdTitle}</span>
                </div>

              </div>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.6rem', marginTop: '1.2rem', paddingTop: '0.8rem', borderTop: '1px solid var(--border-color)' }}>
              <button className="btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => handleOpenEdit(plugin)}>
                <Edit3 size={14} /> Düzenle
              </button>
              {!plugin.isPrimary && (
                <button className="btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', color: 'var(--accent-rose)' }} onClick={() => onDeletePlugin(plugin.id)}>
                  <Trash2 size={14} /> Sil
                </button>
              )}
            </div>

          </div>
        ))}
      </div>

      {/* Add / Edit Modal */}
      {showAddModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '540px', padding: '2rem', borderRadius: '16px' }}>
            
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff', marginBottom: '1.5rem' }}>
              {editingPlugin ? 'Executable Uygulamasını Düzenle' : 'Yeni .Exe Uygulaması Tanımla'}
            </h3>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              
              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>Uygulama Adı</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="Örn: DT Asistan Pro"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>Exe Dosya Adı</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="Örn: DTAsistan.exe"
                    value={formData.exeFileName}
                    onChange={e => setFormData({ ...formData, exeFileName: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>Kurulum Dizin Değişkeni</label>
                  <input
                    type="text"
                    className="input-field"
                    value={formData.defaultInstDir}
                    onChange={e => setFormData({ ...formData, defaultInstDir: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>ProgID Tanımı</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="Örn: DTAsistan.Document"
                    value={formData.progId}
                    onChange={e => setFormData({ ...formData, progId: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>ProgID Açıklama Başlığı</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="Örn: DT Asistan Lite Çalışma Dosyası"
                    value={formData.progIdTitle}
                    onChange={e => setFormData({ ...formData, progIdTitle: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>Açıklama</label>
                <textarea
                  className="input-field"
                  rows={2}
                  placeholder="Modül görevi ve kullanım alanı..."
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '0.5rem 0' }}>
                <input
                  type="checkbox"
                  id="isPrimaryCheck"
                  checked={formData.isPrimary}
                  onChange={e => setFormData({ ...formData, isPrimary: e.target.checked })}
                />
                <label htmlFor="isPrimaryCheck" style={{ fontSize: '0.85rem', color: '#e2e8f0', cursor: 'pointer' }}>
                  Ekosistemin Varsayılan Ana Exe'si Yap
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.8rem', marginTop: '1rem' }}>
                <button type="button" className="btn-secondary" onClick={() => setShowAddModal(false)}>
                  İptal
                </button>
                <button type="submit" className="btn-primary">
                  Kaydet
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
