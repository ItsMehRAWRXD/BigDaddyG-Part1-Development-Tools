const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const TOOLCHAINS = 'D:\\portable-toolchains';
const PYTHON = path.join(TOOLCHAINS, 'python-portable', 'python.exe');
const NODE = path.join(TOOLCHAINS, 'nodejs-portable', 'node.exe');
const NPM = path.join(TOOLCHAINS, 'nodejs-portable', 'npm.cmd');

console.log('=== Setting Up Native Converters ===\n');

// 1. PyInstaller for Python
console.log('1. Installing PyInstaller...');
try {
    execSync(`"${PYTHON}" -m pip install pyinstaller --target "${TOOLCHAINS}\\python-portable\\Lib\\site-packages"`, { stdio: 'inherit' });
    console.log('✅ PyInstaller installed\n');
} catch (e) {
    console.log('❌ PyInstaller failed\n');
}

// 2. pkg for Node.js
console.log('2. Installing pkg...');
try {
    execSync(`"${NPM}" install -g pkg --prefix "${TOOLCHAINS}\\nodejs-portable"`, { stdio: 'inherit' });
    console.log('✅ pkg installed\n');
} catch (e) {
    console.log('❌ pkg failed\n');
}

// 3. GraalVM setup instructions
console.log('3. GraalVM Native Image:');
console.log('   Manual download required:');
console.log('   - Download: https://github.com/graalvm/graalvm-ce-builds/releases');
console.log('   - Extract to: D:\\portable-toolchains\\graalvm-portable');
console.log('   - Run: gu install native-image\n');

console.log('=== Setup Complete ===');
console.log('\nNative converters:');
console.log('- Python → .exe: pyinstaller');
console.log('- Node.js → .exe: pkg');
console.log('- Java → .exe: GraalVM (manual setup needed)');
