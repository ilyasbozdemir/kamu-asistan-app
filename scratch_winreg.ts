import Registry from 'winreg';

async function scanWinreg(hive: string, keyPath: string) {
  const regKey = new Registry({ hive, key: keyPath });

  return new Promise<any[]>((resolve) => {
    regKey.keys((err, items) => {
      if (err || !items || items.length === 0) {
        resolve([]);
        return;
      }

      const apps: any[] = [];
      let pending = items.length;

      items.forEach((item) => {
        const subKey = new Registry({ hive, key: `${keyPath}\\${item.key}` });
        subKey.values((errVal, values) => {
          if (!errVal && values) {
            let name = '';
            let version = '';
            let publisher = '';
            let installDate = '';
            let uninstallString = '';

            values.forEach((v) => {
              if (v.name === 'DisplayName') name = v.value;
              if (v.name === 'DisplayVersion') version = v.value;
              if (v.name === 'Publisher') publisher = v.value;
              if (v.name === 'InstallDate') installDate = v.value;
              if (v.name === 'UninstallString') uninstallString = v.value;
            });

            if (name) {
              apps.push({ key: item.key, name, version, publisher, installDate, uninstallString });
            }
          }

          pending--;
          if (pending === 0) {
            resolve(apps);
          }
        });
      });
    });
  });
}

async function main() {
  console.log('Testing winreg scanner...\n');
  const hkcu = await scanWinreg(Registry.HKCU, '\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall');
  const hklm = await scanWinreg(Registry.HKLM, '\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall');
  const wow = await scanWinreg(Registry.HKLM, '\\Software\\Wow6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall');

  console.log(`✅ HKCU Apps: ${hkcu.length}`);
  console.log(`✅ HKLM Apps: ${hklm.length}`);
  console.log(`✅ Wow64 Apps: ${wow.length}`);

  const all = [...hkcu, ...hklm, ...wow];
  console.log(`\n🎉 Total Installed Windows Apps Found: ${all.length}\n`);

  all.slice(0, 15).forEach((app, idx) => {
    console.log(`${idx + 1}. ${app.name}`);
    if (app.version) console.log(`   📌 Sürüm: ${app.version}`);
    if (app.publisher) console.log(`   👤 Yayıncı: ${app.publisher}`);
    if (app.installDate) console.log(`   📅 Kurulum Tarihi: ${app.installDate}`);
    console.log('');
  });
}

main();
