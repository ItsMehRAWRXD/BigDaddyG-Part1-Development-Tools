const fs = require('fs').promises;
const path = require('path');
const { execSync } = require('child_process');
const https = require('https');

class FailedToolchainBuilder {
    constructor() {
        this.root = 'D:\\portable-toolchains';
        this.downloads = path.join(this.root, 'downloads');
        this.sources = path.join(this.root, 'sources');
    }

    async download(url, dest) {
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
                    file.on('error', reject);
                }).on('error', reject);
            };
            request(url);
        });
    }

    async buildPython() {
        console.log('\n=== Building Python 3.12 (Windows Embeddable) ===');
        const pyDir = path.join(this.root, 'python-portable');
        await fs.mkdir(pyDir, { recursive: true });

        const pyUrl = 'https://www.python.org/ftp/python/3.12.0/python-3.12.0-embed-amd64.zip';
        const pyArchive = path.join(this.downloads, 'python-3.12.0-embed.zip');
        
        console.log('Downloading Python embeddable...');
        await this.download(pyUrl, pyArchive);
        
        console.log('Extracting Python...');
        execSync(`powershell -command "Expand-Archive -Force -Path '${pyArchive}' -DestinationPath '${pyDir}'"`, { stdio: 'inherit' });
        
        console.log('Downloading pip...');
        const pipUrl = 'https://bootstrap.pypa.io/get-pip.py';
        const pipFile = path.join(pyDir, 'get-pip.py');
        await this.download(pipUrl, pipFile);
        
        console.log('Installing pip...');
        execSync(`"${path.join(pyDir, 'python.exe')}" "${pipFile}"`, { stdio: 'inherit', cwd: pyDir });
        
        return pyDir;
    }

    async buildGCC() {
        console.log('\n=== Building GCC (MinGW-w64 Prebuilt) ===');
        const gccDir = path.join(this.root, 'gcc-portable');
        await fs.mkdir(gccDir, { recursive: true });

        const gccUrl = 'https://github.com/niXman/mingw-builds-binaries/releases/download/13.2.0-rt_v11-rev1/x86_64-13.2.0-release-posix-seh-msvcrt-rt_v11-rev1.7z';
        const gccArchive = path.join(this.downloads, 'mingw-13.2.0.7z');
        
        console.log('Downloading MinGW-w64 GCC...');
        await this.download(gccUrl, gccArchive);
        
        console.log('Extracting GCC (using 7z)...');
        try {
            execSync(`7z x "${gccArchive}" -o"${this.sources}" -y`, { stdio: 'inherit' });
        } catch {
            console.log('7z not found, trying tar...');
            execSync(`tar -xf "${gccArchive}" -C "${this.sources}"`, { stdio: 'inherit' });
        }
        
        console.log('Moving GCC files...');
        const mingwSrc = path.join(this.sources, 'mingw64');
        execSync(`xcopy /E /I /Y "${mingwSrc}\\*" "${gccDir}"`, { stdio: 'inherit' });
        
        return gccDir;
    }

    async buildClang() {
        console.log('\n=== Building Clang (LLVM Prebuilt) ===');
        const clangDir = path.join(this.root, 'clang-portable');
        await fs.mkdir(clangDir, { recursive: true });

        const clangUrl = 'https://github.com/llvm/llvm-project/releases/download/llvmorg-17.0.6/LLVM-17.0.6-win64.exe';
        const clangArchive = path.join(this.downloads, 'LLVM-17.0.6-win64.exe');
        
        console.log('Downloading LLVM/Clang installer...');
        await this.download(clangUrl, clangArchive);
        
        console.log('Extracting Clang (self-extracting)...');
        execSync(`"${clangArchive}" /S /D=${clangDir}`, { stdio: 'inherit' });
        
        await new Promise(resolve => setTimeout(resolve, 5000));
        
        return clangDir;
    }

    async build() {
        await fs.mkdir(this.downloads, { recursive: true });
        await fs.mkdir(this.sources, { recursive: true });

        console.log('=== Building Failed Toolchains ===\n');

        const results = {};

        try {
            results.Python = await this.buildPython();
            console.log(`✅ Python built: ${results.Python}`);
        } catch (error) {
            console.error(`❌ Python build failed: ${error.message}`);
            results.Python = { error: error.message };
        }

        try {
            results.GCC = await this.buildGCC();
            console.log(`✅ GCC built: ${results.GCC}`);
        } catch (error) {
            console.error(`❌ GCC build failed: ${error.message}`);
            results.GCC = { error: error.message };
        }

        try {
            results.Clang = await this.buildClang();
            console.log(`✅ Clang built: ${results.Clang}`);
        } catch (error) {
            console.error(`❌ Clang build failed: ${error.message}`);
            results.Clang = { error: error.message };
        }

        await fs.writeFile(
            path.join(this.root, 'failed-build-results.json'),
            JSON.stringify(results, null, 2)
        );

        console.log('\n=== Build Complete ===');
        console.log(`Results: ${path.join(this.root, 'failed-build-results.json')}`);
    }
}

new FailedToolchainBuilder().build().catch(console.error);
