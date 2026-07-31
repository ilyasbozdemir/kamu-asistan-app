import { useState, FC } from 'react';
import { EcosystemPlugin, FileAssociation } from '../types/registry';
import { Plus, Edit3, Trash2, CheckCircle2 } from 'lucide-react';

interface AssociationManagerProps {
  associations: FileAssociation[];
  plugins: EcosystemPlugin[];
  onAddAssociation: (association: FileAssociation) => void;
  onUpdateAssociation: (association: FileAssociation) => void;
  onDeleteAssociation: (id: string) => void;
  showModal: boolean;
  setShowModal: (show: boolean) => void;
}

export const AssociationManager: FC<AssociationManagerProps> = ({
  associations,
  plugins,
  onAddAssociation,
  onUpdateAssociation,
  onDeleteAssociation,
  showModal,
  setShowModal,
}) => {
  const [editingAssoc, setEditingAssoc] = useState<FileAssociation | null>(null);

  const [formData, setFormData] = useState<{
    extension: string;
    contentType: string;
    itemName: string;
    hasShellNew: boolean;
    isDefaultExtension: boolean;
    exeId: string;
    iconIndex: number;
  }>({
    extension: '',
    contentType: 'application/x-dtal',
    itemName: '',
    hasShellNew: false,
    isDefaultExtension: false,
    exeId: plugins[0]?.id || '',
    iconIndex: 0,
  });

  const handleOpenAdd = () => {
    setEditingAssoc(null);
    setFormData({
      extension: '',
      contentType: 'application/x-dtal',
      itemName: '',
      hasShellNew: false,
      isDefaultExtension: false,
      exeId: plugins[0]?.id || '',
      iconIndex: 0,
    });
    setShowModal(true);
  };

  const handleOpenEdit = (assoc: FileAssociation) => {
    setEditingAssoc(assoc);
    setFormData({
      extension: assoc.extension,
      contentType: assoc.contentType,
      itemName: assoc.itemName || '',
      hasShellNew: assoc.hasShellNew,
      isDefaultExtension: assoc.isDefaultExtension,
      exeId: assoc.exeId,
      iconIndex: assoc.iconIndex,
    });
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.extension || !formData.exeId) return;

    const formattedExt = formData.extension.startsWith('.') ? formData.extension : `.${formData.extension}`;

    if (editingAssoc) {
      onUpdateAssociation({
        ...editingAssoc,
        extension: formattedExt,
        contentType: formData.contentType,
        itemName: formData.itemName,
        hasShellNew: formData.hasShellNew,
        isDefaultExtension: formData.isDefaultExtension,
        exeId: formData.exeId,
        iconIndex: formData.iconIndex,
      });
    } else {
      const newAssoc: FileAssociation = {
        id: `assoc-${Date.now()}`,
        extension: formattedExt,
        contentType: formData.contentType || `application/x-${formattedExt.replace('.', '')}`,
        itemName: formData.itemName,
        hasShellNew: formData.hasShellNew,
        isDefaultExtension: formData.isDefaultExtension,
        exeId: formData.exeId,
        iconIndex: formData.iconIndex,
      };
      onAddAssociation(newAssoc);
    }

    setShowModal(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fff' }}>
            Dosya Uzantısı & Shell İlişkileri (.dtal, .dtm, .dta, .dte)
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Windows Dosya Gezgini sağ tık (ShellNew), ProgID eşleşmesi ve Content-Type yapılandırmaları
          </p>
        </div>
        <button className="btn-primary" onClick={handleOpenAdd}>
          <Plus size={16} /> Yeni Uzantı Ekle
        </button>
      </div>

      {/* Extension Table */}
      <div className="glass-panel" style={{ padding: '1rem', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
              <th style={{ padding: '0.8rem 1rem' }}>Uzantı</th>
              <th style={{ padding: '0.8rem 1rem' }}>Sorumlu Exe & ProgID</th>
              <th style={{ padding: '0.8rem 1rem' }}>MIME Content-Type</th>
              <th style={{ padding: '0.8rem 1rem' }}>ShellNew (Yeni Oluştur)</th>
              <th style={{ padding: '0.8rem 1rem' }}>Shell Open Komutu</th>
              <th style={{ padding: '0.8rem 1rem', textAlign: 'right' }}>İşlem</th>
            </tr>
          </thead>
          <tbody>
            {associations.map(assoc => {
              const plugin = plugins.find(p => p.id === assoc.exeId);
              return (
                <tr key={assoc.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', transition: 'background 0.2s' }}>
                  
                  {/* Extension */}
                  <td style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      <span className="badge badge-indigo" style={{ fontSize: '0.9rem', fontWeight: 700, padding: '0.3rem 0.7rem' }}>
                        {assoc.extension}
                      </span>
                      {assoc.isDefaultExtension && (
                        <span className="badge badge-emerald" style={{ fontSize: '0.65rem' }}>Varsayılan</span>
                      )}
                    </div>
                  </td>

                  {/* Plugin & ProgID */}
                  <td style={{ padding: '1rem' }}>
                    <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#fff' }}>
                      {plugin ? plugin.exeFileName : 'Bilinmeyen Exe'}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#a78bfa', fontFamily: 'var(--font-mono)' }}>
                      {plugin?.progId}
                    </div>
                  </td>

                  {/* Content Type */}
                  <td style={{ padding: '1rem' }}>
                    <code style={{ fontSize: '0.82rem', color: '#38bdf8' }}>
                      {assoc.contentType}
                    </code>
                  </td>

                  {/* ShellNew */}
                  <td style={{ padding: '1rem' }}>
                    {assoc.hasShellNew ? (
                      <div>
                        <span className="badge badge-cyan" style={{ fontSize: '0.72rem' }}>
                          <CheckCircle2 size={12} /> Aktif (NullFile)
                        </span>
                        {assoc.itemName && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                            "{assoc.itemName}"
                          </div>
                        )}
                      </div>
                    ) : (
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Pasif</span>
                    )}
                  </td>

                  {/* Shell Open Command */}
                  <td style={{ padding: '1rem' }}>
                    <code style={{ fontSize: '0.78rem', color: '#e2e8f0', background: 'rgba(15,23,42,0.8)', padding: '0.3rem 0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', display: 'inline-block' }}>
                      "{plugin?.defaultInstDir || '$INSTDIR'}\{plugin?.exeFileName || 'Exe'}" "%1"
                    </code>
                  </td>

                  {/* Actions */}
                  <td style={{ padding: '1rem', textAlign: 'right' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.4rem' }}>
                      <button className="btn-secondary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.78rem' }} onClick={() => handleOpenEdit(assoc)}>
                        <Edit3 size={14} />
                      </button>
                      <button className="btn-secondary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.78rem', color: 'var(--accent-rose)' }} onClick={() => onDeleteAssociation(assoc.id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>

                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '520px', padding: '2rem', borderRadius: '16px' }}>
            
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff', marginBottom: '1.5rem' }}>
              {editingAssoc ? 'Dosya Uzantısını Düzenle' : 'Yeni Dosya Uzantısı İlişkisi Ekle'}
            </h3>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>Uzantı (.dtal, .dtm vb.)</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="Örn: .dtal"
                    value={formData.extension}
                    onChange={e => setFormData({ ...formData, extension: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>Sorumlu .Exe Uygulaması</label>
                  <select
                    className="input-field"
                    value={formData.exeId}
                    onChange={e => setFormData({ ...formData, exeId: e.target.value })}
                  >
                    {plugins.map(p => (
                      <option key={p.id} value={p.id} style={{ background: '#0f172a' }}>
                        {p.exeFileName} ({p.name})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>MIME Content Type</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="Örn: application/x-dtal"
                  value={formData.contentType}
                  onChange={e => setFormData({ ...formData, contentType: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input
                  type="checkbox"
                  id="hasShellNewCheck"
                  checked={formData.hasShellNew}
                  onChange={e => setFormData({ ...formData, hasShellNew: e.target.checked })}
                />
                <label htmlFor="hasShellNewCheck" style={{ fontSize: '0.85rem', color: '#e2e8f0', cursor: 'pointer' }}>
                  Sağ Tık "Yeni" Menüsüne Ekle (ShellNew)
                </label>
              </div>

              {formData.hasShellNew && (
                <div>
                  <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>Sağ Tık Menü Başlığı (ItemName)</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="Örn: DT Asistan Lite Proje Dosyası"
                    value={formData.itemName}
                    onChange={e => setFormData({ ...formData, itemName: e.target.value })}
                  />
                </div>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input
                  type="checkbox"
                  id="isDefaultCheck"
                  checked={formData.isDefaultExtension}
                  onChange={e => setFormData({ ...formData, isDefaultExtension: e.target.checked })}
                />
                <label htmlFor="isDefaultCheck" style={{ fontSize: '0.85rem', color: '#e2e8f0', cursor: 'pointer' }}>
                  Bu uygulamanın ana varsayılan uzantısı olarak işaretle
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.8rem', marginTop: '1rem' }}>
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>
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
