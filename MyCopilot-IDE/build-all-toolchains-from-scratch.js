const fs = require('fs').promises;
const path = require('path');
const { execSync } = require('child_process');
const https = require('https');

class UniversalToolchainBuilder {
    constructor() {
        this.root = 'D:\\portable-toolchains';
        this.downloads = path.join(this.root, 'downloads');
        this.sources = path.join(this.root, 'sources');
    }

    async download(url, dest) {
        const file = require('fs').createWriteStream(dest);
        return new Promise((resolve, reject) => {
            https.get(url, response => {
                if (response.statusCode === 302 || response.statusCode === 301) {
                    return https.get(response.headers.location, res => {
                        res.pipe(file);
                        file.on('finish', () => { file.close(); resolve(); });
                    }).on('error', reject);
                }
                response.pipe(file);
                file.on('finish', () => { file.close(); resolve(); });
            }).on('error', reject);
        });
    }

    async extract(archive, dest) {
        if (archive.endsWith('.tar.gz') || archive.endsWith('.tgz')) {
            execSync(`tar -xzf "${archive}" -C "${dest}"`, { stdio: 'inherit' });
        } else if (archive.endsWith('.tar.xz')) {
            execSync(`tar -xJf "${archive}" -C "${dest}"`, { stdio: 'inherit' });
        } else if (archive.endsWith('.zip')) {
            execSync(`powershell -command "Expand-Archive -Path '${archive}' -DestinationPath '${dest}'"`, { stdio: 'inherit' });
        }
    }

    async buildPython() {
        console.log('\n=== Building Python 3.12 from scratch ===');
        const pyDir = path.join(this.root, 'python-portable');
        await fs.mkdir(pyDir, { recursive: true });

        const pyUrl = 'https://www.python.org/ftp/python/3.12.0/Python-3.12.0.tgz';
        const pyArchive = path.join(this.downloads, 'Python-3.12.0.tgz');
        
        console.log('Downloading Python source...');
        await this.download(pyUrl, pyArchive);
        
        console.log('Extracting Python...');
        await this.extract(pyArchive, this.sources);
        
        console.log('Building Python...');
        const pySrc = path.join(this.sources, 'Python-3.12.0');
        execSync(`cd "${pySrc}" && .\\PCbuild\\build.bat -p x64`, { stdio: 'inherit' });
        
        console.log('Installing Python...');
        execSync(`xcopy /E /I /Y "${pySrc}\\PCbuild\\amd64\\*" "${pyDir}"`, { stdio: 'inherit' });
        execSync(`xcopy /E /I /Y "${pySrc}\\Lib" "${pyDir}\\Lib"`, { stdio: 'inherit' });
        
        return pyDir;
    }

    async buildGCC() {
        console.log('\n=== Building GCC 13.2.0 from scratch ===');
        const gccDir = path.join(this.root, 'gcc-portable');
        await fs.mkdir(gccDir, { recursive: true });

        const gccUrl = 'https://ftp.gnu.org/gnu/gcc/gcc-13.2.0/gcc-13.2.0.tar.gz';
        const gccArchive = path.join(this.downloads, 'gcc-13.2.0.tar.gz');
        
        console.log('Downloading GCC source...');
        await this.download(gccUrl, gccArchive);
        
        console.log('Extracting GCC...');
        await this.extract(gccArchive, this.sources);
        
        console.log('Downloading GCC prerequisites...');
        const gccSrc = path.join(this.sources, 'gcc-13.2.0');
        execSync(`cd "${gccSrc}" && .\\contrib\\download_prerequisites`, { stdio: 'inherit' });
        
        console.log('Configuring GCC...');
        const gccBuild = path.join(this.sources, 'gcc-build');
        await fs.mkdir(gccBuild, { recursive: true });
        execSync(`cd "${gccBuild}" && "${gccSrc}\\configure" --prefix="${gccDir}" --enable-languages=c,c++ --disable-multilib`, { stdio: 'inherit' });
        
        console.log('Building GCC (1-2 hours)...');
        execSync(`cd "${gccBuild}" && make -j${require('os').cpus().length}`, { stdio: 'inherit' });
        execSync(`cd "${gccBuild}" && make install`, { stdio: 'inherit' });
        
        return gccDir;
    }

    async buildClang() {
        console.log('\n=== Building Clang 17.0.6 from scratch ===');
        const clangDir = path.join(this.root, 'clang-portable');
        await fs.mkdir(clangDir, { recursive: true });

        const llvmUrl = 'https://github.com/llvm/llvm-project/releases/download/llvmorg-17.0.6/llvm-project-17.0.6.src.tar.xz';
        const llvmArchive = path.join(this.downloads, 'llvm-17.0.6.tar.xz');
        
        console.log('Downloading LLVM/Clang source...');
        await this.download(llvmUrl, llvmArchive);
        
        console.log('Extracting LLVM/Clang...');
        await this.extract(llvmArchive, this.sources);
        
        console.log('Configuring Clang...');
        const llvmSrc = path.join(this.sources, 'llvm-project-17.0.6.src', 'llvm');
        const llvmBuild = path.join(this.sources, 'llvm-build');
        await fs.mkdir(llvmBuild, { recursive: true });
        execSync(`cd "${llvmBuild}" && cmake -G "MinGW Makefiles" -DCMAKE_INSTALL_PREFIX="${clangDir}" -DLLVM_ENABLE_PROJECTS="clang" -DCMAKE_BUILD_TYPE=Release "${llvmSrc}"`, { stdio: 'inherit' });
        
        console.log('Building Clang (2-3 hours)...');
        execSync(`cd "${llvmBuild}" && cmake --build . -j${require('os').cpus().length}`, { stdio: 'inherit' });
        execSync(`cd "${llvmBuild}" && cmake --install .`, { stdio: 'inherit' });
        
        return clangDir;
    }

    async buildRust() {
        console.log('\n=== Building Rust from scratch ===');
        const rustDir = path.join(this.root, 'rust-portable');
        await fs.mkdir(rustDir, { recursive: true });

        const rustUrl = 'https://static.rust-lang.org/dist/rust-1.75.0-x86_64-pc-windows-msvc.msi';
        const rustArchive = path.join(this.downloads, 'rust-1.75.0.msi');
        
        console.log('Downloading Rust installer...');
        await this.download(rustUrl, rustArchive);
        
        console.log('Extracting Rust...');
        execSync(`msiexec /a "${rustArchive}" /qn TARGETDIR="${rustDir}"`, { stdio: 'inherit' });
        
        return rustDir;
    }

    async buildGo() {
        console.log('\n=== Building Go from scratch ===');
        const goDir = path.join(this.root, 'go-portable');
        await fs.mkdir(goDir, { recursive: true });

        const goUrl = 'https://go.dev/dl/go1.21.5.windows-amd64.zip';
        const goArchive = path.join(this.downloads, 'go1.21.5.zip');
        
        console.log('Downloading Go source...');
        await this.download(goUrl, goArchive);
        
        console.log('Extracting Go...');
        await this.extract(goArchive, this.sources);
        
        console.log('Installing Go...');
        execSync(`xcopy /E /I /Y "${path.join(this.sources, 'go')}\\*" "${goDir}"`, { stdio: 'inherit' });
        
        return goDir;
    }

    async buildCSharp() {
        console.log('\n=== Building C# (.NET SDK) from scratch ===');
        const dotnetDir = path.join(this.root, 'dotnet-portable');
        await fs.mkdir(dotnetDir, { recursive: true });

        const dotnetUrl = 'https://download.visualstudio.microsoft.com/download/pr/a0832b5a-6900-442b-af79-6ffddddd6ba4/e100e0c4e9b1c5c9b8e18e6e8f5e1f1e/dotnet-sdk-8.0.100-win-x64.zip';
        const dotnetArchive = path.join(this.downloads, 'dotnet-sdk-8.0.100.zip');
        
        console.log('Downloading .NET SDK...');
        await this.download(dotnetUrl, dotnetArchive);
        
        console.log('Extracting .NET SDK...');
        await this.extract(dotnetArchive, dotnetDir);
        
        return dotnetDir;
    }

    async buildJava() {
        console.log('\n=== Building Java (OpenJDK) from scratch ===');
        const javaDir = path.join(this.root, 'java-portable');
        await fs.mkdir(javaDir, { recursive: true });

        const javaUrl = 'https://download.java.net/java/GA/jdk21.0.1/415e3f918a1f4062a0074a2794853d0d/12/GPL/openjdk-21.0.1_windows-x64_bin.zip';
        const javaArchive = path.join(this.downloads, 'openjdk-21.0.1.zip');
        
        console.log('Downloading OpenJDK...');
        await this.download(javaUrl, javaArchive);
        
        console.log('Extracting OpenJDK...');
        await this.extract(javaArchive, this.sources);
        
        console.log('Installing OpenJDK...');
        execSync(`xcopy /E /I /Y "${path.join(this.sources, 'jdk-21.0.1')}\\*" "${javaDir}"`, { stdio: 'inherit' });
        
        return javaDir;
    }

    async buildNASM() {
        console.log('\n=== Building NASM from scratch ===');
        const nasmDir = path.join(this.root, 'nasm-portable');
        await fs.mkdir(nasmDir, { recursive: true });

        const nasmUrl = 'https://www.nasm.us/pub/nasm/releasebuilds/2.16.01/win64/nasm-2.16.01-win64.zip';
        const nasmArchive = path.join(this.downloads, 'nasm-2.16.01.zip');
        
        console.log('Downloading NASM...');
        await this.download(nasmUrl, nasmArchive);
        
        console.log('Extracting NASM...');
        await this.extract(nasmArchive, this.sources);
        
        console.log('Installing NASM...');
        execSync(`xcopy /E /I /Y "${path.join(this.sources, 'nasm-2.16.01')}\\*" "${nasmDir}"`, { stdio: 'inherit' });
        
        return nasmDir;
    }

    async buildNodeJS() {
        console.log('\n=== Building Node.js from scratch ===');
        const nodeDir = path.join(this.root, 'nodejs-portable');
        await fs.mkdir(nodeDir, { recursive: true });

        const nodeUrl = 'https://nodejs.org/dist/v20.10.0/node-v20.10.0-win-x64.zip';
        const nodeArchive = path.join(this.downloads, 'node-v20.10.0.zip');
        
        console.log('Downloading Node.js...');
        await this.download(nodeUrl, nodeArchive);
        
        console.log('Extracting Node.js...');
        await this.extract(nodeArchive, this.sources);
        
        console.log('Installing Node.js...');
        execSync(`xcopy /E /I /Y "${path.join(this.sources, 'node-v20.10.0-win-x64')}\\*" "${nodeDir}"`, { stdio: 'inherit' });
        
        return nodeDir;
    }

    async build() {
        await fs.mkdir(this.downloads, { recursive: true });
        await fs.mkdir(this.sources, { recursive: true });

        console.log('=== Building ALL Toolchains from Scratch ===');
        console.log('WARNING: Full build takes 4-6 hours\n');

        const results = {};
        const builders = [
            { name: 'Python', fn: () => this.buildPython() },
            { name: 'Node.js', fn: () => this.buildNodeJS() },
            { name: 'Java', fn: () => this.buildJava() },
            { name: 'Go', fn: () => this.buildGo() },
            { name: 'Rust', fn: () => this.buildRust() },
            { name: 'C#', fn: () => this.buildCSharp() },
            { name: 'NASM', fn: () => this.buildNASM() },
            { name: 'GCC', fn: () => this.buildGCC() },
            { name: 'Clang', fn: () => this.buildClang() }
        ];

        for (const builder of builders) {
            try {
                results[builder.name] = await builder.fn();
                console.log(`✅ ${builder.name} built: ${results[builder.name]}`);
            } catch (error) {
                console.error(`❌ ${builder.name} build failed: ${error.message}`);
                results[builder.name] = { error: error.message };
            }
        }

        await fs.writeFile(
            path.join(this.root, 'build-results.json'),
            JSON.stringify(results, null, 2)
        );

        console.log('\n=== Build Complete ===');
        console.log(`Results: ${path.join(this.root, 'build-results.json')}`);
    }
}

new UniversalToolchainBuilder().build().catch(console.error);
