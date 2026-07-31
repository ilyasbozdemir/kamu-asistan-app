export interface EcosystemPlugin {
  id: string;
  name: string;
  repoOwner: string; // e.g. "ilyasbozdemir"
  repoName: string; // e.g. "dt-asistan-app"
  exeFileName: string; // e.g. "DTAsistan.exe"
  defaultInstDir: string; // e.g. "$INSTDIR"
  description: string;
  currentVersion?: string; // Installed version (e.g. "3.4.2" or undefined if not installed)
  latestVersion: string; // GitHub release version (e.g. "3.5.0")
  releaseTag: string;
  releaseDate: string;
  releaseNotes: string;
  downloadUrl: string;
  sizeMb: number;
  icon: string;
  progId: string; // e.g. "DTAsistan.Document"
  progIdTitle: string; // e.g. "DT Asistan Lite Çalışma Dosyası"
  isPrimary: boolean;
  installStatus: 'installed' | 'update_available' | 'not_installed' | 'installing' | 'updating';
  downloadProgress?: number; // 0 to 100
}

export interface FileAssociation {
  id: string;
  extension: string; // e.g. ".dtal", ".dtm", ".dta", ".dte"
  contentType: string; // e.g. "application/x-dtal"
  itemName?: string; // e.g. "DT Asistan Lite Proje Dosyası"
  hasShellNew: boolean;
  isDefaultExtension: boolean;
  exeId: string; // references EcosystemPlugin.id
  iconIndex: number;
}

export interface ActiveProcess {
  pid: number;
  exeId: string;
  exeName: string;
  targetFile?: string;
  commandLine: string;
  startedAt: string;
  cpuUsage: number;
  memoryMb: number;
  status: 'Running' | 'Completed' | 'Terminated' | 'Error';
  logs: string[];
}

export type CodeExportFormat = 'nsis' | 'reg' | 'powershell' | 'json';
