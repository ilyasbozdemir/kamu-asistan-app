export interface SystemInfo {
  platform: string;
  arch: string;
  release: string;
  freeMemMb: number;
  totalMemMb: number;
  cpus: number;
}

export interface InstalledWindowsApp {
  key: string;
  name: string;
  version?: string;
  installDate?: string;
  publisher?: string;
  uninstallString?: string;
  hive?: string;
}

export interface ElectronAPI {
  isElectron: () => Promise<boolean>;
  getSystemInfo: () => Promise<SystemInfo>;
  scanInstalledApps: () => Promise<InstalledWindowsApp[]>;
  openExternal: (url: string) => Promise<boolean>;
  applyRegistryScript: (psScript: string) => Promise<{ success: boolean; output?: string; error?: string }>;
  checkExtensionRegistry: (extension: string) => Promise<{ registered: boolean }>;
  launchExecutable: (exePath: string, argsStr?: string) => Promise<{ success: boolean; pid?: number; message?: string; error?: string }>;
  killProcess: (pid: number) => Promise<{ success: boolean; error?: string }>;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}
