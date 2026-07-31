import { scanAllInstalledApps } from './scanner.js';

async function runTest() {
  console.log('🔍 Windows Registry Uninstall Keys Scanning (winreg)...');
  const apps = await scanAllInstalledApps();
  console.log(`\n✅ FOUND ${apps.length} INSTALLED WINDOWS APPS:\n`);

  apps.slice(0, 20).forEach((app, i) => {
    console.log(`${i + 1}. ${app.name}`);
    if (app.version) console.log(`   📌 Sürüm: ${app.version}`);
    if (app.publisher) console.log(`   👤 Yayıncı: ${app.publisher}`);
    if (app.installDate) console.log(`   📅 Kurulum Tarihi: ${app.installDate}`);
    console.log('');
  });

  if (apps.length > 20) {
    console.log(`... ve ${apps.length - 20} uygulama daha.`);
  }
}

runTest();
