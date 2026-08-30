import fs from 'node:fs';
import path from 'node:path';

async function testResolve(input: string) {
  console.log(`Input: "${input}"`);
  if (fs.existsSync(input)) {
    console.log(` Direct exists: TRUE`);
    const stat = fs.statSync(input);
    if (stat.isDirectory()) {
      const files = fs.readdirSync(input);
      console.log(` Directory contains files:`, files.slice(0, 5));
    }
  } else {
    console.log(` Direct exists: FALSE`);
  }
}

async function main() {
  await testResolve('C:\\Program Files\\DTAsistan');
  await testResolve('C:\\Program Files\\Evraktron');
  await testResolve('DTAsistan.exe');
}

main();
