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
   * Executes launching the actual native application on Windows via Electron IPC.
   */
  static launchProcess(
    plugin: EcosystemPlugin,
    targetFile?: string,
    extraArgs: string = ''
  ): ActiveProcess {
    const pid = Math.floor(1000 + Math.random() * 9000);
    const exeTarget = plugin.exeFileName;

    const commandLine = targetFile
      ? `"${exeTarget}" "${targetFile}" ${extraArgs}`.trim()
      : `"${exeTarget}" ${extraArgs}`.trim();

    const timestamp = new Date().toLocaleTimeString('tr-TR');
    const initialLogs: string[] = [
      `[${timestamp}] [SYSTEM] Process initialization requested for ${plugin.name}`,
      `[${timestamp}] [SYSTEM] Target Executable / Path: ${exeTarget}`,
      `[${timestamp}] [SYSTEM] Command Line: ${commandLine}`,
      `[${timestamp}] [REGISTRY] ProgID Verification: ${plugin.progId}`,
    ];

    if (targetFile) {
      initialLogs.push(`[${timestamp}] [FILE_ROUTER] Attached workspace file: ${targetFile}`);
    } else {
      initialLogs.push(`[${timestamp}] [APP] Spawning native Windows process...`);
    }

    // Really launch the native executable on Windows using Electron API
    if (window.electronAPI?.launchExecutable) {
      const argsToPass = targetFile ? `"${targetFile}" ${extraArgs}`.trim() : extraArgs;

      window.electronAPI.launchExecutable(exeTarget, argsToPass)
        .then(res => {
          if (res.success) {
            initialLogs.push(`[${new Date().toLocaleTimeString('tr-TR')}] [ELECTRON IPC SUCCESS] ${res.message || 'Uygulama çalıştırıldı.'}`);
          } else {
            initialLogs.push(`[${new Date().toLocaleTimeString('tr-TR')}] [ELECTRON IPC WARN] ${res.error || 'Uygulama çalıştırılamadı.'}`);
          }
        })
        .catch(err => {
          initialLogs.push(`[${new Date().toLocaleTimeString('tr-TR')}] [ELECTRON IPC ERROR] ${err.message || 'Başlatma hatası.'}`);
        });
    }

    return {
      pid,
      exeId: plugin.id,
      exeName: exeTarget,
      targetFile,
      commandLine,
      startedAt: timestamp,
      cpuUsage: Math.floor(Math.random() * 12) + 3,
      memoryMb: Math.floor(Math.random() * 90) + 40,
      status: 'Running',
      logs: initialLogs,
    };
  }
}
