import Registry from 'winreg';
import { exec } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';

export interface InstalledWindowsApp {
  key: string;
  name: string;
  version?: string;
  installDate?: string;
  publisher?: string;
  uninstallString?: string;
  installLocation?: string;
  exePath?: string;
  hive?: string;
}

/**
 * Scans Windows HKCU & HKLM Uninstall registry keys to find real installation folders and .exe paths.
 */
export async function scanAllInstalledApps(): Promise<InstalledWindowsApp[]> {
  if (process.platform !== 'win32') {
    return [
      { key: 'dt-asistan', name: 'DT Asistan Lite', version: '1.0.0-beta.68', publisher: 'ilyasbozdemir.dev', installLocation: 'C:\\Program Files\\DTAsistan', exePath: 'DTAsistan.exe' },
      { key: 'evraktron', name: 'Evraktron', version: '1.3.2', publisher: 'ilyasbozdemir.dev', installLocation: 'C:\\Program Files\\Evraktron', exePath: 'Evraktron.exe' },
    ];
  }

  return new Promise((resolve) => {
    const psCmd = `Get-ItemProperty "HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*", "HKLM:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*", "HKLM:\\Software\\Wow6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*" -ErrorAction SilentlyContinue | Where-Object DisplayName | Select-Object PSChildName, DisplayName, DisplayVersion, Publisher, InstallDate, UninstallString, InstallLocation, DisplayIcon | ConvertTo-Json -Compress`;

    exec(`powershell.exe -NoProfile -Command "${psCmd}"`, { maxBuffer: 10 * 1024 * 1024 }, (err, stdout) => {
      if (err || !stdout) {
        scanWinregFallback().then(resolve);
        return;
      }

      try {
        const parsed = JSON.parse(stdout);
        const list = Array.isArray(parsed) ? parsed : [parsed];

        const apps: InstalledWindowsApp[] = list
          .map((item: any) => {
            let installLoc = (item.InstallLocation || '').replace(/"/g, '').trim();
            let rawExe = (item.DisplayIcon || '').replace(/"/g, '').trim();
            let exeP = rawExe.includes(',') ? rawExe.split(',')[0].trim() : rawExe;

            // Verify and resolve existing executable
            let verifiedExe: string | undefined = undefined;
            if (exeP && fs.existsSync(exeP)) {
              try {
                if (fs.statSync(exeP).isFile() && exeP.toLowerCase().endsWith('.exe')) {
                  verifiedExe = exeP;
                }
              } catch {}
            }

            // If not directly found, check folder of DisplayIcon or InstallLocation
            const candidateDirs = [
              installLoc,
              exeP ? path.dirname(exeP) : '',
            ].filter(d => d && fs.existsSync(d));

            if (!verifiedExe && candidateDirs.length > 0) {
              for (const dir of candidateDirs) {
                try {
                  const stat = fs.statSync(dir);
                  if (stat.isDirectory()) {
                    const files = fs.readdirSync(dir);
                    const foundExe = files.find(f => 
                      f.toLowerCase().endsWith('.exe') && 
                      !f.toLowerCase().includes('uninstall') &&
                      !f.toLowerCase().includes('unins') &&
                      !f.toLowerCase().includes('elevate')
                    );
                    if (foundExe) {
                      verifiedExe = path.join(dir, foundExe);
                      break;
                    }
                  }
                } catch {}
              }
            }

            return {
              key: item.PSChildName || '',
              name: item.DisplayName || '',
              version: item.DisplayVersion || undefined,
              publisher: item.Publisher || undefined,
              installDate: item.InstallDate || undefined,
              uninstallString: item.UninstallString || undefined,
              installLocation: installLoc || undefined,
              exePath: verifiedExe || exeP || undefined,
            };
          })
          .filter(a => a.name);

        // Deduplicate by lower-case name
        const map = new Map<string, InstalledWindowsApp>();
        apps.forEach(a => {
          const lower = a.name.toLowerCase();
          if (!map.has(lower)) {
            map.set(lower, a);
          }
        });

        resolve(Array.from(map.values()));
      } catch {
        scanWinregFallback().then(resolve);
      }
    });
  });
}

/**
 * Fallback winreg scanner for InstallLocation and DisplayIcon
 */
async function scanWinregFallback(): Promise<InstalledWindowsApp[]> {
  const getHiveKeys = (hive: string, keyPath: string): Promise<InstalledWindowsApp[]> => {
    return new Promise((resolve) => {
      const regKey = new Registry({ hive, key: keyPath });
      regKey.keys((err, items) => {
        if (err || !items || items.length === 0) return resolve([]);

        const apps: InstalledWindowsApp[] = [];
        let pending = items.length;

        items.forEach((item) => {
          const subKey = new Registry({ hive, key: `${keyPath}\\${item.key}` });
          subKey.values((errVal, values) => {
            if (!errVal && values) {
              const appData: InstalledWindowsApp = { key: item.key, name: '', hive };
              values.forEach((v) => {
                if (v.name === 'DisplayName') appData.name = v.value;
                else if (v.name === 'DisplayVersion') appData.version = v.value;
                else if (v.name === 'Publisher') appData.publisher = v.value;
                else if (v.name === 'InstallDate') appData.installDate = v.value;
                else if (v.name === 'UninstallString') appData.uninstallString = v.value;
                else if (v.name === 'InstallLocation') appData.installLocation = v.value;
                else if (v.name === 'DisplayIcon') appData.exePath = v.value?.replace(/^"/, '').split(',')[0];
              });

              if (appData.name) apps.push(appData);
            }

            pending--;
            if (pending === 0) resolve(apps);
          });
        });
      });
    });
  };

  const hkcu = await getHiveKeys(Registry.HKCU, '\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall');
  const hklm = await getHiveKeys(Registry.HKLM, '\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall');
  const wow = await getHiveKeys(Registry.HKLM, '\\Software\\Wow6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall');

  const all = [...hkcu, ...hklm, ...wow];
  const map = new Map<string, InstalledWindowsApp>();
  all.forEach(a => {
    if (!map.has(a.name.toLowerCase())) map.set(a.name.toLowerCase(), a);
  });

  return Array.from(map.values());
}
