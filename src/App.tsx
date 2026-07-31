import { useState, useEffect } from 'react';
import { EcosystemPlugin, FileAssociation, ActiveProcess } from './types/registry';
import { INITIAL_PLUGINS, INITIAL_ASSOCIATIONS } from './data/initialData';
import { Navbar } from './components/Navbar';
import { DashboardStats } from './components/DashboardStats';
import { EcosystemStore } from './components/EcosystemStore';
import { PluginDetailModal } from './components/PluginDetailModal';
import { PluginManager } from './components/PluginManager';
import { AssociationManager } from './components/AssociationManager';
import { CodeGeneratorView } from './components/CodeGeneratorView';
import { ProcessRunnerModal } from './components/ProcessRunnerModal';
import { ProcessMonitorView } from './components/ProcessMonitorView';
import { InstalledAppsView } from './components/InstalledAppsView';
import { ProcessRouter } from './services/ProcessRouter';
import { SystemInfo, InstalledWindowsApp } from './types/electron';

export function App() {
  const [plugins, setPlugins] = useState<EcosystemPlugin[]>(INITIAL_PLUGINS);
  const [associations, setAssociations] = useState<FileAssociation[]>(INITIAL_ASSOCIATIONS);
  const [processes, setProcesses] = useState<ActiveProcess[]>([]);
  
  const [activeTab, setActiveTab] = useState<'overview' | 'store' | 'installed-apps' | 'plugins' | 'associations' | 'generator' | 'processes'>('store');
  const [isElectron, setIsElectron] = useState<boolean>(false);
  const [sysInfo, setSysInfo] = useState<SystemInfo | null>(null);

  const [installedWindowsApps, setInstalledWindowsApps] = useState<InstalledWindowsApp[]>([]);
  const [isScanningApps, setIsScanningApps] = useState<boolean>(false);

  const [selectedDetailPlugin, setSelectedDetailPlugin] = useState<EcosystemPlugin | null>(null);
  const [showRunnerModal, setShowRunnerModal] = useState<boolean>(false);
  const [showAddPluginModal, setShowAddPluginModal] = useState<boolean>(false);
  const [showAddAssociationModal, setShowAddAssociationModal] = useState<boolean>(false);

  const scanWindowsApps = async () => {
    setIsScanningApps(true);
    if (window.electronAPI?.scanInstalledApps) {
      try {
        const apps = await window.electronAPI.scanInstalledApps();
        setInstalledWindowsApps(apps);

        // Match scanned Windows Uninstall registry entries with ecosystem plugins
        setPlugins(prev =>
          prev.map(plugin => {
            const found = apps.find(a => {
              const nameLower = a.name.toLowerCase();
              return nameLower.includes(plugin.name.toLowerCase()) ||
                     nameLower.includes(plugin.exeFileName.replace('.exe', '').toLowerCase()) ||
                     (plugin.id === 'dt-asistan' && (nameLower.includes('dt asistan') || nameLower.includes('doğrudan temin')));
            });

            if (found) {
              const detectedVersion = found.version || plugin.currentVersion || '1.0.0';
              const isUpdateAvail = detectedVersion !== plugin.latestVersion;
              return {
                ...plugin,
                currentVersion: detectedVersion,
                installStatus: isUpdateAvail ? 'update_available' : 'installed',
              };
            }

            return plugin;
          })
        );
      } catch (err) {
        console.error('Scan installed apps failed:', err);
      }
    }
    setIsScanningApps(false);
  };

  useEffect(() => {
    if (window.electronAPI) {
      setIsElectron(true);
      window.electronAPI.getSystemInfo().then(info => setSysInfo(info));
      scanWindowsApps();
    }
  }, []);

  // GitHub Install & Update Simulator
  const handleInstallPlugin = (pluginId: string) => {
    setPlugins(prev =>
      prev.map(p => {
        if (p.id === pluginId) {
          return { ...p, installStatus: 'installing', downloadProgress: 15 };
        }
        return p;
      })
    );

    setTimeout(() => {
      setPlugins(prev =>
        prev.map(p => (p.id === pluginId ? { ...p, downloadProgress: 60 } : p))
      );
    }, 800);

    setTimeout(() => {
      setPlugins(prev =>
        prev.map(p => (p.id === pluginId ? { ...p, downloadProgress: 100 } : p))
      );
    }, 1600);

    setTimeout(() => {
      setPlugins(prev =>
        prev.map(p => {
          if (p.id === pluginId) {
            return {
              ...p,
              currentVersion: p.latestVersion,
              installStatus: 'installed',
              downloadProgress: undefined,
            };
          }
          return p;
        })
      );
    }, 2200);
  };

  const handleUpdatePlugin = (pluginId: string) => {
    setPlugins(prev =>
      prev.map(p => {
        if (p.id === pluginId) {
          return { ...p, installStatus: 'updating', downloadProgress: 20 };
        }
        return p;
      })
    );

    setTimeout(() => {
      setPlugins(prev =>
        prev.map(p => (p.id === pluginId ? { ...p, downloadProgress: 75 } : p))
      );
    }, 1000);

    setTimeout(() => {
      setPlugins(prev =>
        prev.map(p => {
          if (p.id === pluginId) {
            return {
              ...p,
              currentVersion: p.latestVersion,
              installStatus: 'installed',
              downloadProgress: undefined,
            };
          }
          return p;
        })
      );
    }, 2000);
  };

  // Sync live release data fetched from GitHub API
  const handleSyncLiveReleases = (
    liveMap: Record<string, { latestVersion: string; releaseTag: string; releaseDate: string; downloadUrl: string; sizeMb: number; releaseNotes: string }>
  ) => {
    setPlugins(prev =>
      prev.map(p => {
        const live = liveMap[p.id];
        if (!live) return p;

        const isUpdateAvailable = p.currentVersion ? p.currentVersion !== live.latestVersion : false;
        const newInstallStatus = isUpdateAvailable ? 'update_available' : p.installStatus;

        return {
          ...p,
          latestVersion: live.latestVersion,
          releaseTag: live.releaseTag,
          releaseDate: live.releaseDate,
          downloadUrl: live.downloadUrl,
          sizeMb: live.sizeMb,
          releaseNotes: live.releaseNotes,
          installStatus: newInstallStatus,
        };
      })
    );
  };

  // Launch plugin executable directly
  const handleLaunchPluginDirect = (plugin: EcosystemPlugin) => {
    const newProc = ProcessRouter.launchProcess(plugin, undefined, '--launched-from-portal');
    setProcesses(prev => [newProc, ...prev]);
    setActiveTab('processes');
  };

  // Handlers for plugins
  const handleAddPlugin = (newPlugin: EcosystemPlugin) => {
    if (newPlugin.isPrimary) {
      setPlugins(prev => prev.map(p => ({ ...p, isPrimary: false })).concat(newPlugin));
    } else {
      setPlugins(prev => [...prev, newPlugin]);
    }
  };

  const handleUpdatePluginData = (updatedPlugin: EcosystemPlugin) => {
    setPlugins(prev =>
      prev.map(p => {
        if (p.id === updatedPlugin.id) return updatedPlugin;
        if (updatedPlugin.isPrimary) return { ...p, isPrimary: false };
        return p;
      })
    );
  };

  const handleDeletePlugin = (id: string) => {
    setPlugins(prev => prev.filter(p => p.id !== id));
    setAssociations(prev => prev.filter(a => a.exeId !== id));
  };

  // Handlers for associations
  const handleAddAssociation = (newAssoc: FileAssociation) => {
    setAssociations(prev => [...prev, newAssoc]);
  };

  const handleUpdateAssociation = (updatedAssoc: FileAssociation) => {
    setAssociations(prev => prev.map(a => (a.id === updatedAssoc.id ? updatedAssoc : a)));
  };

  const handleDeleteAssociation = (id: string) => {
    setAssociations(prev => prev.filter(a => a.id !== id));
  };

  // Process Handlers
  const handleLaunchProcess = (proc: ActiveProcess) => {
    setProcesses(prev => [proc, ...prev]);
    setActiveTab('processes');
  };

  const handleTerminateProcess = (pid: number) => {
    setProcesses(prev =>
      prev.map(p => {
        if (p.pid === pid) {
          const timestamp = new Date().toLocaleTimeString('tr-TR');
          return {
            ...p,
            status: 'Terminated',
            cpuUsage: 0,
            memoryMb: 0,
            logs: [...p.logs, `[${timestamp}] [SYSTEM] Process termination signal received. Exited with code 0.`],
          };
        }
        return p;
      })
    );
  };

  const handleClearTerminated = () => {
    setProcesses(prev => prev.filter(p => p.status === 'Running'));
  };

  const runningCount = processes.filter(p => p.status === 'Running').length;
  const updatesCount = plugins.filter(p => p.installStatus === 'update_available').length;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* Top Header Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenRunner={() => setShowRunnerModal(true)}
        onNewAssociation={() => {
          setActiveTab('associations');
          setShowAddAssociationModal(true);
        }}
        onNewPlugin={() => {
          setActiveTab('plugins');
          setShowAddPluginModal(true);
        }}
        runningCount={runningCount}
        updatesCount={updatesCount}
        isElectron={isElectron}
        sysInfo={sysInfo}
        installedCount={installedWindowsApps.length}
      />

      {/* Main Container */}
      <main style={{ maxWidth: '1440px', width: '100%', margin: '0 auto', padding: '0 2rem 3rem 2rem', flex: 1 }}>
        {activeTab === 'overview' && (
          <DashboardStats
            plugins={plugins}
            associations={associations}
            processes={processes}
            onNavigate={setActiveTab}
            onOpenRunner={() => setShowRunnerModal(true)}
          />
        )}

        {activeTab === 'store' && (
          <EcosystemStore
            plugins={plugins}
            associations={associations}
            onInstallPlugin={handleInstallPlugin}
            onUpdatePlugin={handleUpdatePlugin}
            onLaunchPlugin={handleLaunchPluginDirect}
            onSelectPluginDetail={setSelectedDetailPlugin}
            onSyncLiveReleases={handleSyncLiveReleases}
          />
        )}

        {activeTab === 'installed-apps' && (
          <InstalledAppsView
            installedApps={installedWindowsApps}
            isScanning={isScanningApps}
            onRefreshScan={scanWindowsApps}
          />
        )}

        {activeTab === 'plugins' && (
          <PluginManager
            plugins={plugins}
            onAddPlugin={handleAddPlugin}
            onUpdatePlugin={handleUpdatePluginData}
            onDeletePlugin={handleDeletePlugin}
            showAddModal={showAddPluginModal}
            setShowAddModal={setShowAddPluginModal}
          />
        )}

        {activeTab === 'associations' && (
          <AssociationManager
            associations={associations}
            plugins={plugins}
            onAddAssociation={handleAddAssociation}
            onUpdateAssociation={handleUpdateAssociation}
            onDeleteAssociation={handleDeleteAssociation}
            showModal={showAddAssociationModal}
            setShowModal={setShowAddAssociationModal}
          />
        )}

        {activeTab === 'generator' && (
          <CodeGeneratorView
            plugins={plugins}
            associations={associations}
          />
        )}

        {activeTab === 'processes' && (
          <ProcessMonitorView
            processes={processes}
            onTerminate={handleTerminateProcess}
            onClearTerminated={handleClearTerminated}
          />
        )}
      </main>

      {/* Plugin Detail & Release Notes Modal */}
      {selectedDetailPlugin && (
        <PluginDetailModal
          plugin={selectedDetailPlugin}
          associations={associations}
          onClose={() => setSelectedDetailPlugin(null)}
          onInstall={handleInstallPlugin}
          onUpdate={handleUpdatePlugin}
          onLaunch={handleLaunchPluginDirect}
        />
      )}

      {/* Process Runner Modal */}
      {showRunnerModal && (
        <ProcessRunnerModal
          plugins={plugins}
          associations={associations}
          onLaunch={handleLaunchProcess}
          onClose={() => setShowRunnerModal(false)}
        />
      )}

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border-color)', padding: '1.25rem 2rem', textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
        Kamu Asistan Ekosistemi &copy; {new Date().getFullYear()} — Owner: <a href="https://github.com/ilyasbozdemir" target="_blank" rel="noreferrer" style={{ color: '#818cf8', textDecoration: 'none' }}>ilyasbozdemir</a> | Real Windows Registry Scanner (winreg) & Executable Management Engine
      </footer>

    </div>
  );
}
