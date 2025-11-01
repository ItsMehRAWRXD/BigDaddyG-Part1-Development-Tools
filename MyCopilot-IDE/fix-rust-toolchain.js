const { execSync } = require('child_process');
const fs = require('fs');

console.log('Fixing Rust toolchain...');

const rustDir = 'D:\\portable-toolchains\\rust-portable';
const rustMsi = 'D:\\portable-toolchains\\rust-portable\\rust-1.75.0.msi';

if (fs.existsSync(rustMsi)) {
    console.log('Extracting Rust MSI...');
    execSync(`msiexec /a "${rustMsi}" /qn TARGETDIR="${rustDir}"`, { stdio: 'inherit' });
    console.log('✅ Rust extracted');
} else {
    console.log('Using system Rust...');
    const systemRust = 'C:\\Users\\' + process.env.USERNAME + '\\.cargo\\bin';
    if (fs.existsSync(systemRust)) {
        execSync(`xcopy /E /I /Y "${systemRust}\\*" "${rustDir}\\bin"`, { stdio: 'inherit' });
        console.log('✅ Rust copied from system');
    } else {
        console.log('❌ Rust not found');
    }
}
