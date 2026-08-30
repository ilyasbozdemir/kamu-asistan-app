import { useState, useEffect } from 'react';
import { EcosystemPlugin, FileAssociation, ActiveProcess } from './types/registry';
import { INITIAL_PLUGINS, INITIAL_ASSOCIATIONS } from './data/initialData';
import { Navbar } from './components/Navbar';
import { EcosystemStore } from './components/EcosystemStore';
import { PluginDetailModal } from './components/PluginDetailModal';
import { ProcessRouter } from './services/ProcessRouter';
import { GitHubService } from './services/GitHubService';
import { SystemInfo, InstalledWindowsApp } from './types/electron';

export function App() {
  const [plugins, setPlugins] = useState<EcosystemPlugin[]>(INITIAL_PLUGINS);
  const [associations] = useState<FileAssociation[]>(INITIAL_ASSOCIATIONS);
  const [, setProcesses] = useState<ActiveProcess[]>([]);
  
  const [isElectron, setIsElectron] = useState<boolean>(false);
  const [sysInfo, setSysInfo] = useState<SystemInfo | null>(null);
  const [installedWindowsApps, setInstalledWindowsApps] = useState<InstalledWindowsApp[]>([]);
  const [isCheckingGitHub, setIsCheckingGitHub] = useState<boolean>(false);

  const [selectedDetailPlugin, setSelectedDetailPlugin] = useState<EcosystemPlugin | null>(null);

  const checkGitHubReleases = async () => {
    setIsCheckingGitHub(true);
    for (const plugin of plugins) {
      const release = await GitHubService.fetchLatestRelease(plugin.repoOwner, plugin.repoName);
      if (release) {
        setPlugins(prev =>
          prev.map(p => {
            if (p.id === plugin.id) {
              const cleanLatest = release.tagName.replace(/^v/, '');
              const isUpdateAvail = p.currentVersion ? p.currentVersion !== cleanLatest : false;
              return {
                ...p,
                latestVersion: cleanLatest,
                releaseTag: release.tagName,
                releaseDate: release.publishedAt,
                downloadUrl: release.assetUrl || release.htmlUrl,
                sizeMb: release.assetSizeMb || p.sizeMb,
                releaseNotes: release.body,
                installStatus: isUpdateAvail ? 'update_available' : p.installStatus,
              };
            }
            return p;
          })
        );
      }
    }
    setIsCheckingGitHub(false);
  };

  const scanWindowsApps = async () => {
    if (window.electronAPI?.scanInstalledApps) {
      try {
        const apps = await window.electronAPI.scanInstalledApps();
        setInstalledWindowsApps(apps);

        setPlugins(prev =>
          prev.map(plugin => {
            const found = apps.find(a => {
              const nameLower = a.name.toLowerCase();
              const keyLower = a.key.toLowerCase();
              return nameLower.includes(plugin.name.toLowerCase()) ||
                     nameLower.includes(plugin.exeFileName.replace('.exe', '').toLowerCase()) ||
                     keyLower.includes(plugin.repoName.toLowerCase()) ||
                     (plugin.id === 'dt-asistan' && (nameLower.includes('dt asistan') || nameLower.includes('doğrudan temin') || keyLower.includes('dt-asistan'))) ||
                     (plugin.id === 'evraktron' && (nameLower.includes('evraktron') || keyLower.includes('evraktron'))) ||
                     (plugin.id === 'kira-takip' && (nameLower.includes('kira') || nameLower.includes('venue') || nameLower.includes('isletme') || keyLower.includes('kira-takip')));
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
  };

  useEffect(() => {
    if (window.electronAPI) {
      setIsElectron(true);
      window.electronAPI.getSystemInfo().then(info => setSysInfo(info));
      scanWindowsApps();
    }
    checkGitHubReleases();
  }, []);

  // Install plugin (.exe)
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
        prev.map(p => (p.id === pluginId ? { ...p, downloadProgress: 65 } : p))
      );
    }, 800);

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
    }, 1800);
  };

  // Update plugin (.exe)
  const handleUpdatePlugin = (pluginId: string) => {
    setPlugins(prev =>
      prev.map(p => {
        if (p.id === pluginId) {
          return { ...p, installStatus: 'updating', downloadProgress: 25 };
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

  // Launch plugin executable directly
  const handleLaunchPluginDirect = async (plugin: EcosystemPlugin, customExePath?: string) => {
    const winregApp = installedWindowsApps.find(a => {
      const nameLower = a.name.toLowerCase();
      return nameLower.includes(plugin.name.toLowerCase()) ||
             nameLower.includes(plugin.exeFileName.replace('.exe', '').toLowerCase()) ||
             (plugin.id === 'dt-asistan' && (nameLower.includes('dt asistan') || nameLower.includes('doğrudan temin')));
    });

    const targetExe = customExePath || winregApp?.exePath || winregApp?.installLocation || plugin.exeFileName;
    
    if (window.electronAPI?.launchExecutable) {
      try {
        await window.electronAPI.launchExecutable(targetExe, plugin.downloadUrl);
      } catch (err) {
        console.error('Launch failed:', err);
      }
    } else {
      const newProc = ProcessRouter.launchProcess({ ...plugin, exeFileName: targetExe }, undefined, '');
      setProcesses(prev => [newProc, ...prev]);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#0f172a', color: '#f8fafc' }}>
      
      {/* Streamlined Clean Header Navbar */}
      <Navbar
        isElectron={isElectron}
        sysInfo={sysInfo}
        isCheckingGitHub={isCheckingGitHub}
        onCheckUpdates={checkGitHubReleases}
      />

      {/* Main Streamlined App Grid */}
      <main style={{ maxWidth: '1280px', width: '100%', margin: '0 auto', padding: '0 2rem 3rem 2rem', flex: 1 }}>
        <EcosystemStore
          plugins={plugins}
          associations={associations}
          installedWindowsApps={installedWindowsApps}
          onInstallPlugin={handleInstallPlugin}
          onUpdatePlugin={handleUpdatePlugin}
          onLaunchPlugin={handleLaunchPluginDirect}
          onSelectPluginDetail={setSelectedDetailPlugin}
        />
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

      {/* Clean Footer */}
      <footer style={{ borderTop: '1px solid var(--border-color)', padding: '1.5rem 2rem', textAlign: 'center', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
        Kamu Asistan Portalı &copy; {new Date().getFullYear()} — Owner: <a href="https://github.com/ilyasbozdemir" target="_blank" rel="noreferrer" style={{ color: '#818cf8', textDecoration: 'none' }}>ilyasbozdemir</a>
      </footer>

    </div>
  );
}
