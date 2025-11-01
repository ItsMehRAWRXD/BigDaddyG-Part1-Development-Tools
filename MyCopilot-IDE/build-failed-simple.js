const fs = require('fs').promises;
const path = require('path');
const { execSync } = require('child_process');
const https = require('https');

async function download(url, dest) {
    const file = require('fs').createWriteStream(dest);
    return new Promise((resolve, reject) => {
        const request = (url) => {
            https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, response => {
                if (response.statusCode === 302 || response.statusCode === 301) {
                    file.close();
                    require('fs').unlinkSync(dest);
                    return request(response.headers.location);
                }
                response.pipe(file);
                file.on('finish', () => { file.close(); resolve(); });
            }).on('error', reject);
        };
        request(url);
    });
}

async function buildPython() {
    console.log('Building Python...');
    const pyDir = 'D:\\portable-toolchains\\python-portable';
    await fs.mkdir(pyDir, { recursive: true });
    
    const pyUrl = 'https://www.python.org/ftp/python/3.12.0/python-3.12.0-embed-amd64.zip';
    const pyArchive = 'D:\\portable-toolchains\\downloads\\python-embed.zip';
    
    await download(pyUrl, pyArchive);
    execSync(`powershell -command "Expand-Archive -Force -Path '${pyArchive}' -DestinationPath '${pyDir}'"`, { stdio: 'inherit' });
    
    const pipUrl = 'https://bootstrap.pypa.io/get-pip.py';
    await download(pipUrl, path.join(pyDir, 'get-pip.py'));
    execSync(`"${path.join(pyDir, 'python.exe')}" "${path.join(pyDir, 'get-pip.py')}"`, { cwd: pyDir });
    
    console.log('✅ Python complete');
}

async function buildGCC() {
    console.log('Building GCC...');
    const gccDir = 'D:\\portable-toolchains\\gcc-portable';
    await fs.mkdir(gccDir, { recursive: true });
    
    const gccUrl = 'https://github.com/brechtsanders/winlibs_mingw/releases/download/13.2.0posix-17.0.6-11.0.1-msvcrt-r1/winlibs-x86_64-posix-seh-gcc-13.2.0-mingw-w64msvcrt-11.0.1-r1.zip';
    const gccArchive = 'D:\\portable-toolchains\\downloads\\mingw.zip';
    
    await download(gccUrl, gccArchive);
    execSync(`powershell -command "Expand-Archive -Force -Path '${gccArchive}' -DestinationPath 'D:\\portable-toolchains\\sources'"`, { stdio: 'inherit' });
    execSync(`xcopy /E /I /Y "D:\\portable-toolchains\\sources\\mingw64\\*" "${gccDir}"`, { stdio: 'inherit' });
    
    console.log('✅ GCC complete');
}

async function buildClang() {
    console.log('Building Clang...');
    const clangDir = 'D:\\portable-toolchains\\clang-portable';
    await fs.mkdir(clangDir, { recursive: true });
    
    const clangUrl = 'https://github.com/llvm/llvm-project/releases/download/llvmorg-17.0.6/LLVM-17.0.6-win64.exe';
    const clangArchive = 'D:\\portable-toolchains\\downloads\\llvm.exe';
    
    await download(clangUrl, clangArchive);
    execSync(`"${clangArchive}" /S /D=${clangDir}`, { stdio: 'inherit' });
    
    await new Promise(resolve => setTimeout(resolve, 10000));
    
    console.log('✅ Clang complete');
}

async function main() {
    await fs.mkdir('D:\\portable-toolchains\\downloads', { recursive: true });
    await fs.mkdir('D:\\portable-toolchains\\sources', { recursive: true });
    
    try { await buildPython(); } catch (e) { console.error('Python failed:', e.message); }
    try { await buildGCC(); } catch (e) { console.error('GCC failed:', e.message); }
    try { await buildClang(); } catch (e) { console.error('Clang failed:', e.message); }
    
    console.log('\n✅ All toolchains built');
}

main().catch(console.error);
