import Registry from 'winreg';
import { exec } from 'node:child_process';

export interface InstalledWindowsApp {
  key: string;
  name: string;
  version?: string;
  installDate?: string;
  publisher?: string;
  uninstallString?: string;
  hive?: string;
}

/**
 * Scans Windows HKCU & HKLM Uninstall registry keys using PowerShell / winreg.
 */
export async function scanAllInstalledApps(): Promise<InstalledWindowsApp[]> {
  if (process.platform !== 'win32') {
    return [
      { key: 'dt-asistan', name: 'DT Asistan Lite', version: '1.0.0-beta.58', publisher: 'ilyasbozdemir.dev', installDate: '20260730' },
      { key: 'evraktron', name: 'Evraktron', version: '1.3.2', publisher: 'ilyasbozdemir.dev', installDate: '20260728' },
    ];
  }

  return new Promise((resolve) => {
    const psCmd = `Get-ItemProperty "HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*", "HKLM:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*", "HKLM:\\Software\\Wow6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*" -ErrorAction SilentlyContinue | Where-Object DisplayName | Select-Object PSChildName, DisplayName, DisplayVersion, Publisher, InstallDate, UninstallString | ConvertTo-Json -Compress`;

    exec(`powershell.exe -NoProfile -Command "${psCmd}"`, { maxBuffer: 10 * 1024 * 1024 }, (err, stdout) => {
      if (err || !stdout) {
        // Fallback to winreg exact logic
        scanWinregFallback().then(resolve);
        return;
      }

      try {
        const parsed = JSON.parse(stdout);
        const list = Array.isArray(parsed) ? parsed : [parsed];

        const apps: InstalledWindowsApp[] = list
          .map((item: any) => ({
            key: item.PSChildName || '',
            name: item.DisplayName || '',
            version: item.DisplayVersion || undefined,
            publisher: item.Publisher || undefined,
            installDate: item.InstallDate || undefined,
            uninstallString: item.UninstallString || undefined,
          }))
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
 * Fallback scanner using winreg keys
 */
async function scanWinregFallback(): Promise<InstalledWindowsApp[]> {
  const getHiveKeys = (hive: string, path: string): Promise<InstalledWindowsApp[]> => {
    return new Promise((resolve) => {
      const regKey = new Registry({ hive, key: path });
      regKey.keys((err, items) => {
        if (err || !items || items.length === 0) return resolve([]);

        const apps: InstalledWindowsApp[] = [];
        let pending = items.length;

        items.forEach((item) => {
          const subKey = new Registry({ hive, key: `${path}\\${item.key}` });
          subKey.values((errVal, values) => {
            if (!errVal && values) {
              const appData: InstalledWindowsApp = { key: item.key, name: '', hive };
              values.forEach((v) => {
                if (v.name === 'DisplayName') appData.name = v.value;
                else if (v.name === 'DisplayVersion') appData.version = v.value;
                else if (v.name === 'Publisher') appData.publisher = v.value;
                else if (v.name === 'InstallDate') appData.installDate = v.value;
                else if (v.name === 'UninstallString') appData.uninstallString = v.value;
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
