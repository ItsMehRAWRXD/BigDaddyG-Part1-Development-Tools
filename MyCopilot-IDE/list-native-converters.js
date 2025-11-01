const { execSync } = require('child_process');
const path = require('path');

const TOOLCHAINS = 'D:\\portable-toolchains';

console.log('=== Native Executable Converters ===\n');

const converters = [
    {
        name: 'PyInstaller',
        language: 'Python',
        path: path.join(TOOLCHAINS, 'python-portable', 'Scripts', 'pyinstaller.exe'),
        usage: 'pyinstaller script.py --onefile',
        output: '.exe'
    },
    {
        name: 'pkg',
        language: 'Node.js/JavaScript',
        path: path.join(TOOLCHAINS, 'nodejs-portable', 'pkg.cmd'),
        usage: 'pkg script.js --targets node20-win-x64',
        output: '.exe'
    },
    {
        name: 'GraalVM Native Image',
        language: 'Java',
        path: path.join(TOOLCHAINS, 'graalvm-portable', 'graalvm-community-openjdk-21.0.1+12.1', 'bin', 'native-image.cmd'),
        usage: 'native-image -jar app.jar app',
        output: '.exe'
    },
    {
        name: 'GCC',
        language: 'C',
        path: path.join(TOOLCHAINS, 'gcc-portable', 'bin', 'gcc.exe'),
        usage: 'gcc source.c -o output.exe',
        output: '.exe'
    },
    {
        name: 'G++',
        language: 'C++',
        path: path.join(TOOLCHAINS, 'gcc-portable', 'bin', 'g++.exe'),
        usage: 'g++ source.cpp -o output.exe',
        output: '.exe'
    },
    {
        name: 'Clang',
        language: 'C/C++',
        path: path.join(TOOLCHAINS, 'clang-portable', 'bin', 'clang.exe'),
        usage: 'clang source.c -o output.exe',
        output: '.exe'
    },
    {
        name: 'Rust Compiler',
        language: 'Rust',
        path: path.join(TOOLCHAINS, 'rust-portable', 'Rust', 'bin', 'rustc.exe'),
        usage: 'rustc source.rs -o output.exe',
        output: '.exe'
    },
    {
        name: 'Go Compiler',
        language: 'Go',
        path: path.join(TOOLCHAINS, 'go-portable', 'bin', 'go.exe'),
        usage: 'go build -o output.exe source.go',
        output: '.exe'
    },
    {
        name: 'dotnet publish',
        language: 'C#/.NET',
        path: path.join(TOOLCHAINS, 'dotnet-portable', 'dotnet.exe'),
        usage: 'dotnet publish -c Release -r win-x64 --self-contained',
        output: '.exe'
    },
    {
        name: 'NASM',
        language: 'Assembly',
        path: path.join(TOOLCHAINS, 'nasm-portable', 'nasm.exe'),
        usage: 'nasm -f win64 source.asm -o output.obj && gcc output.obj -o output.exe',
        output: '.exe'
    }
];

converters.forEach((c, i) => {
    console.log(`${i + 1}. ${c.name}`);
    console.log(`   Language: ${c.language}`);
    console.log(`   Output: ${c.output}`);
    console.log(`   Usage: ${c.usage}`);
    console.log(`   Path: ${c.path}`);
    console.log();
});

console.log('=== Summary ===');
console.log(`Total Converters: ${converters.length}`);
console.log(`Languages Supported: ${[...new Set(converters.map(c => c.language))].join(', ')}`);
console.log('\nAll languages can create native .exe files');
