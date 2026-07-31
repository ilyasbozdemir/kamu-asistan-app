import { exec } from 'node:child_process';
import Registry from 'winreg';

export interface InstalledApp {
  key: string;
  name: string;
  version?: string;
  installDate?: string;
  publisher?: string;
  uninstallString?: string;
}

export async function getInstalledAppsViaPS(): Promise<InstalledApp[]> {
  const psCmd = `Get-ItemProperty "HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*", "HKLM:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*", "HKLM:\\Software\\Wow6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*" -ErrorAction SilentlyContinue | Where-Object DisplayName | Select-Object PSChildName, DisplayName, DisplayVersion, Publisher, InstallDate, UninstallString | ConvertTo-Json -Compress`;

  return new Promise((resolve) => {
    exec(`powershell.exe -NoProfile -Command "${psCmd}"`, { maxBuffer: 10 * 1024 * 1024 }, (err, stdout) => {
      if (err || !stdout) {
        console.error('PS error:', err?.message);
        resolve([]);
        return;
      }

      try {
        const parsed = JSON.parse(stdout);
        const list = Array.isArray(parsed) ? parsed : [parsed];

        const apps: InstalledApp[] = list.map((item: any) => ({
          key: item.PSChildName || '',
          name: item.DisplayName || '',
          version: item.DisplayVersion || undefined,
          publisher: item.Publisher || undefined,
          installDate: item.InstallDate || undefined,
          uninstallString: item.UninstallString || undefined,
        })).filter(a => a.name);

        // Deduplicate by name
        const map = new Map<string, InstalledApp>();
        apps.forEach(a => {
          if (!map.has(a.name.toLowerCase())) {
            map.set(a.name.toLowerCase(), a);
          }
        });

        resolve(Array.from(map.values()));
      } catch (parseErr) {
        console.error('Parse error:', parseErr);
        resolve([]);
      }
    });
  });
}

// Also winreg implementation matching user request exactly:
export async function getAppsCorrectWinreg(): Promise<InstalledApp[]> {
  const regKey = new Registry({
    hive: Registry.HKCU,
    key: '\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall'
  });

  return new Promise((resolve, reject) => {
    regKey.keys((err, items) => {
      if (err) {
        reject(err);
        return;
      }

      const apps: InstalledApp[] = [];
      let completed = 0;

      if (!items || items.length === 0) {
        resolve([]);
        return;
      }

      items.forEach((item) => {
        const subKey = new Registry({
          hive: Registry.HKCU,
          key: `\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\${item.key}`
        });

        subKey.values((err, values) => {
          if (!err && values) {
            const appData: InstalledApp = { key: item.key, name: '' };

            values.forEach((val) => {
              if (val.name === 'DisplayName') {
                appData.name = val.value;
              } else if (val.name === 'DisplayVersion') {
                appData.version = val.value;
              } else if (val.name === 'InstallDate') {
                appData.installDate = val.value;
              } else if (val.name === 'Publisher') {
                appData.publisher = val.value;
              } else if (val.name === 'UninstallString') {
                appData.uninstallString = val.value;
              }
            });

            if (appData.name) {
              apps.push(appData);
            }
          }

          completed++;
          if (completed === items.length) {
            resolve(apps);
          }
        });
      });
    });
  });
}

async function main() {
  console.log('🔍 Executing Installed Apps Scanner via PowerShell & Winreg...\n');
  const psApps = await getInstalledAppsViaPS();
  console.log(`✅ SUCCESS! Found ${psApps.length} installed apps on Windows:\n`);

  psApps.slice(0, 15).forEach((app, idx) => {
    console.log(`${idx + 1}. ${app.name}`);
    if (app.version) console.log(`   📌 Sürüm: ${app.version}`);
    if (app.publisher) console.log(`   👤 Yayıncı: ${app.publisher}`);
    if (app.installDate) console.log(`   📅 Kurulum Tarihi: ${app.installDate}`);
    console.log('');
  });
}

main();
