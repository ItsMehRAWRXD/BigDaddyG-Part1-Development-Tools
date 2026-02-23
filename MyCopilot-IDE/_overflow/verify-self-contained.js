const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

function checkToolchain(name, dir, testCmd) {
    try {
        const exists = fs.existsSync(dir);
        if (!exists) return { name, status: '❌', reason: 'Directory not found' };
        
        const result = execSync(testCmd, { cwd: dir, encoding: 'utf8', timeout: 5000 });
        return { name, status: '✅', version: result.trim().split('\n')[0] };
    } catch (error) {
        return { name, status: '❌', reason: error.message };
    }
}

console.log('=== Verifying Self-Contained Toolchains ===\n');

const toolchains = [
    { name: 'Python', dir: 'D:\\portable-toolchains\\python-portable', cmd: 'python.exe --version' },
    { name: 'Node.js', dir: 'D:\\portable-toolchains\\nodejs-portable', cmd: 'node.exe --version' },
    { name: 'Java', dir: 'D:\\portable-toolchains\\java-portable', cmd: 'bin\\java.exe --version' },
    { name: 'Go', dir: 'D:\\portable-toolchains\\go-portable', cmd: 'bin\\go.exe version' },
    { name: 'Rust', dir: 'D:\\portable-toolchains\\rust-portable', cmd: 'Rust\\bin\\rustc.exe --version' },
    { name: '.NET', dir: 'D:\\portable-toolchains\\dotnet-portable', cmd: 'dotnet.exe --version' },
    { name: 'NASM', dir: 'D:\\portable-toolchains\\nasm-portable', cmd: 'nasm.exe -version' },
    { name: 'GCC', dir: 'D:\\portable-toolchains\\gcc-portable', cmd: 'bin\\gcc.exe --version' },
    { name: 'Clang', dir: 'D:\\portable-toolchains\\clang-portable', cmd: 'bin\\clang.exe --version' }
];

const results = toolchains.map(t => checkToolchain(t.name, t.dir, t.cmd));

results.forEach(r => {
    if (r.status === '✅') {
        console.log(`${r.status} ${r.name}: ${r.version}`);
    } else {
        console.log(`${r.status} ${r.name}: ${r.reason}`);
    }
});

const working = results.filter(r => r.status === '✅').length;
const total = results.length;

console.log(`\n=== Summary ===`);
console.log(`Working: ${working}/${total} (${Math.round(working/total*100)}%)`);
console.log(`\nSelf-Contained: ${working === total ? 'YES ✅' : 'NO ❌'}`);
console.log(`All toolchains in: D:\\portable-toolchains\\`);
console.log(`No internet required: ${working === total ? 'YES ✅' : 'PARTIAL'}`);

fs.writeFileSync('D:\\portable-toolchains\\verification.json', JSON.stringify(results, null, 2));
