import { app, BrowserWindow, ipcMain, shell } from 'electron';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn, exec } from 'node:child_process';
import os from 'node:os';
import { scanAllInstalledApps } from './scanner.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

process.env.APP_ROOT = path.join(__dirname, '..');

export const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL'];
export const MAIN_DIST = path.join(process.env.APP_ROOT, 'dist-electron');
export const RENDERER_DIST = path.join(process.env.APP_ROOT, 'dist');

process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL ? path.join(process.env.APP_ROOT, 'public') : RENDERER_DIST;

let win: BrowserWindow | null;

function createWindow() {
  win = new BrowserWindow({
    title: 'Kamu Asistan - Masaüstü Ekosistem Mağazası & Portal',
    width: 1380,
    height: 880,
    minWidth: 1024,
    minHeight: 700,
    backgroundColor: '#0f172a',
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false,
    },
  });

  win.once('ready-to-show', () => {
    win?.show();
  });

  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL);
  } else {
    win.loadFile(path.join(RENDERER_DIST, 'index.html'));
  }
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
    win = null;
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

app.whenReady().then(() => {
  // IPC Handlers for Windows Registry & Executable Process Execution
  
  // 1. Check if running in Electron
  ipcMain.handle('system:is-electron', () => true);

  // 2. Get OS System Stats
  ipcMain.handle('system:get-info', () => ({
    platform: process.platform,
    arch: process.arch,
    release: os.release(),
    freeMemMb: Math.round(os.freemem() / 1024 / 1024),
    totalMemMb: Math.round(os.totalmem() / 1024 / 1024),
    cpus: os.cpus().length,
  }));

  // 3. Scan Installed Applications from Windows Registry (winreg + PS)
  ipcMain.handle('system:scan-installed-apps', async () => {
    return await scanAllInstalledApps();
  });

  // 4. Open URL externally
  ipcMain.handle('shell:open-external', (_, url: string) => {
    shell.openExternal(url);
    return true;
  });

  // 5. Apply Windows Registry Commands (PowerShell / reg.exe execution)
  ipcMain.handle('registry:apply-script', async (_, psScript: string) => {
    return new Promise((resolve, reject) => {
      if (process.platform !== 'win32') {
        resolve({ success: true, message: 'Registry simulated on non-Windows OS' });
        return;
      }

      const child = spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', psScript]);
      let stdout = '';
      let stderr = '';

      child.stdout.on('data', (data) => { stdout += data.toString(); });
      child.stderr.on('data', (data) => { stderr += data.toString(); });

      child.on('close', (code) => {
        if (code === 0) {
          resolve({ success: true, output: stdout });
        } else {
          reject(new Error(`PowerShell Registry update failed (code ${code}): ${stderr}`));
        }
      });
    });
  });

  // 6. Check if extension exists in Windows HKCU Registry
  ipcMain.handle('registry:check-extension', async (_, extension: string) => {
    return new Promise((resolve) => {
      if (process.platform !== 'win32') {
        resolve({ registered: true });
        return;
      }

      const formattedExt = extension.startsWith('.') ? extension : `.${extension}`;
      exec(`reg query "HKCU\\Software\\Classes\\${formattedExt}"`, (error) => {
        resolve({ registered: !error });
      });
    });
  });

  // 7. Execute Binary Process (.exe)
  ipcMain.handle('process:launch-exe', async (_, exePath: string, argsStr: string = '') => {
    return new Promise((resolve) => {
      try {
        const args = argsStr ? argsStr.split(' ').filter(Boolean) : [];
        const proc = spawn(exePath, args, { detached: true, stdio: 'ignore' });
        proc.unref();

        resolve({
          success: true,
          pid: proc.pid,
          exePath,
          message: `Process launched successfully (PID: ${proc.pid})`,
        });
      } catch (err: any) {
        resolve({
          success: false,
          error: err.message || 'Failed to spawn executable',
        });
      }
    });
  });

  // 8. Kill Process by PID
  ipcMain.handle('process:kill-pid', async (_, pid: number) => {
    try {
      process.kill(pid);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  createWindow();
});
