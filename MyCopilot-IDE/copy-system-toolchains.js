const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

function copyToolchain(name, systemPath, portablePath) {
    console.log(`\nCopying ${name} from system...`);
    try {
        if (!fs.existsSync(systemPath)) {
            console.log(`❌ ${name} not found at ${systemPath}`);
            return false;
        }
        
        fs.mkdirSync(portablePath, { recursive: true });
        execSync(`xcopy /E /I /Y "${systemPath}\\*" "${portablePath}"`, { stdio: 'inherit' });
        console.log(`✅ ${name} copied to ${portablePath}`);
        return true;
    } catch (error) {
        console.error(`❌ ${name} copy failed: ${error.message}`);
        return false;
    }
}

console.log('=== Copying System Toolchains to Portable ===');

const results = {
    gcc: copyToolchain('GCC', 'C:\\mingw64', 'D:\\portable-toolchains\\gcc-portable'),
    clang: copyToolchain('Clang', 'C:\\Program Files\\LLVM', 'D:\\portable-toolchains\\clang-portable'),
    python: copyToolchain('Python', 'C:\\Users\\' + process.env.USERNAME + '\\AppData\\Local\\Programs\\Python\\Python312', 'D:\\portable-toolchains\\python-portable')
};

console.log('\n=== Copy Results ===');
console.log(`GCC: ${results.gcc ? '✅' : '❌'}`);
console.log(`Clang: ${results.clang ? '✅' : '❌'}`);
console.log(`Python: ${results.python ? '✅' : '❌'}`);

fs.writeFileSync('D:\\portable-toolchains\\copy-results.json', JSON.stringify(results, null, 2));
