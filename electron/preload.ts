import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  isElectron: () => ipcRenderer.invoke('system:is-electron'),
  getSystemInfo: () => ipcRenderer.invoke('system:get-info'),
  scanInstalledApps: () => ipcRenderer.invoke('system:scan-installed-apps'),
  testWinregKeys: (keys: string[]) => ipcRenderer.invoke('registry:test-winreg', keys),
  openExternal: (url: string) => ipcRenderer.invoke('shell:open-external', url),
  applyRegistryScript: (psScript: string) => ipcRenderer.invoke('registry:apply-script', psScript),
  checkExtensionRegistry: (extension: string) => ipcRenderer.invoke('registry:check-extension', extension),
  launchExecutable: (exePath: string, argsStr?: string) => ipcRenderer.invoke('process:launch-exe', exePath, argsStr),
  killProcess: (pid: number) => ipcRenderer.invoke('process:kill-pid', pid),
});
