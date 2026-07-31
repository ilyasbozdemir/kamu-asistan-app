import { EcosystemPlugin, FileAssociation, ActiveProcess } from '../types/registry';

export class ProcessRouter {
  /**
   * Resolves which executable should handle a given file based on extension.
   */
  static resolveExecutableForFile(
    filename: string,
    associations: FileAssociation[],
    plugins: EcosystemPlugin[]
  ): { plugin: EcosystemPlugin; association: FileAssociation } | null {
    const extMatch = filename.match(/\.([a-zA-Z0-9]+)$/);
    if (!extMatch) return null;

    const extension = `.${extMatch[1].toLowerCase()}`;
    const assoc = associations.find(a => a.extension.toLowerCase() === extension);
    if (!assoc) return null;

    const plugin = plugins.find(p => p.id === assoc.exeId);
    if (!plugin) return null;

    return { plugin, association: assoc };
  }

  /**
   * Simulates/Executes launching a process for an executable or target file.
   */
  static launchProcess(
    plugin: EcosystemPlugin,
    targetFile?: string,
    extraArgs: string = ''
  ): ActiveProcess {
    const pid = Math.floor(1000 + Math.random() * 9000);
    const commandLine = targetFile
      ? `"${plugin.defaultInstDir}\\${plugin.exeFileName}" "${targetFile}" ${extraArgs}`.trim()
      : `"${plugin.defaultInstDir}\\${plugin.exeFileName}" ${extraArgs}`.trim();

    const timestamp = new Date().toLocaleTimeString('tr-TR');
    const initialLogs: string[] = [
      `[${timestamp}] [SYSTEM] Process initialization requested (PID: ${pid})`,
      `[${timestamp}] [SYSTEM] Command Line: ${commandLine}`,
      `[${timestamp}] [EXE] Loading binary dependencies for ${plugin.exeFileName}...`,
      `[${timestamp}] [REGISTRY] Shell open command verified (ProgID: ${plugin.progId})`,
    ];

    if (targetFile) {
      initialLogs.push(`[${timestamp}] [FILE_ROUTER] Attached file descriptor: ${targetFile}`);
      initialLogs.push(`[${timestamp}] [APP] Parsing extension data & initializing Document Workspace...`);
    } else {
      initialLogs.push(`[${timestamp}] [APP] Engine ready. Awaiting IPC events.`);
    }

    // Try executing via Electron if running inside desktop app
    if (window.electronAPI?.launchExecutable) {
      window.electronAPI.launchExecutable(plugin.exeFileName, targetFile ? `"${targetFile}" ${extraArgs}` : extraArgs)
        .then(res => {
          if (res.success && res.pid) {
            initialLogs.push(`[${new Date().toLocaleTimeString('tr-TR')}] [ELECTRON IPC] Native process spawned on Windows (Real PID: ${res.pid})`);
          }
        })
        .catch(err => {
          initialLogs.push(`[${new Date().toLocaleTimeString('tr-TR')}] [ELECTRON IPC WARN] ${err.message || 'Execution fallback'}`);
        });
    }

    return {
      pid,
      exeId: plugin.id,
      exeName: plugin.exeFileName,
      targetFile,
      commandLine,
      startedAt: timestamp,
      cpuUsage: Math.floor(Math.random() * 15) + 2,
      memoryMb: Math.floor(Math.random() * 120) + 45,
      status: 'Running',
      logs: initialLogs,
    };
  }
}
