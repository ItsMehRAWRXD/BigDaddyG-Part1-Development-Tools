const { execSync } = require('child_process');
const path = require('path');

console.log('=== Verifying Native Converters ===\n');

const TOOLCHAINS = 'D:\\portable-toolchains';

const converters = [
    { name: 'PyInstaller', cmd: `"${path.join(TOOLCHAINS, 'python-portable', 'Scripts', 'pyinstaller.exe')}" --version` },
    { name: 'pkg', cmd: `"${path.join(TOOLCHAINS, 'nodejs-portable', 'pkg.cmd')}" --version` },
    { name: 'GraalVM Native Image', cmd: `"${path.join(TOOLCHAINS, 'graalvm-portable', 'graalvm-community-openjdk-21.0.1+12.1', 'bin', 'native-image.cmd')}" --version` }
];

converters.forEach(c => {
    try {
        const result = execSync(c.cmd, { encoding: 'utf8', timeout: 5000 });
        console.log(`✅ ${c.name}: ${result.trim()}`);
    } catch (e) {
        console.log(`❌ ${c.name}: ${e.message}`);
    }
});

console.log('\n=== Native Conversion Capabilities ===');
console.log('Python → .exe: pyinstaller script.py --onefile');
console.log('Node.js → .exe: pkg script.js --targets node20-win-x64');
console.log('Java → .exe: native-image -jar app.jar app');
