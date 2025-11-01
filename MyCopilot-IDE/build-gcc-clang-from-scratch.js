const fs = require('fs').promises;
const path = require('path');
const { execSync } = require('child_process');

class ToolchainBuilder {
    constructor() {
        this.root = 'D:\\portable-toolchains';
        this.downloads = path.join(this.root, 'downloads');
        this.sources = path.join(this.root, 'sources');
    }

    async buildGCC() {
        console.log('Building GCC from scratch...');
        const gccDir = path.join(this.root, 'gcc-portable');
        await fs.mkdir(gccDir, { recursive: true });
        await fs.mkdir(path.join(gccDir, 'bin'), { recursive: true });
        await fs.mkdir(path.join(gccDir, 'lib'), { recursive: true });
        await fs.mkdir(path.join(gccDir, 'include'), { recursive: true });

        // Download GCC source
        console.log('Downloading GCC 13.2.0...');
        const gccUrl = 'https://ftp.gnu.org/gnu/gcc/gcc-13.2.0/gcc-13.2.0.tar.gz';
        await this.download(gccUrl, path.join(this.downloads, 'gcc-13.2.0.tar.gz'));

        // Extract
        console.log('Extracting GCC...');
        await this.extract(path.join(this.downloads, 'gcc-13.2.0.tar.gz'), this.sources);

        // Build GCC
        console.log('Configuring GCC...');
        const gccSrc = path.join(this.sources, 'gcc-13.2.0');
        const gccBuild = path.join(this.sources, 'gcc-build');
        await fs.mkdir(gccBuild, { recursive: true });

        execSync(`cd "${gccBuild}" && "${gccSrc}\\configure" --prefix="${gccDir}" --enable-languages=c,c++ --disable-multilib --disable-nls`, { stdio: 'inherit' });
        
        console.log('Building GCC (this takes 1-2 hours)...');
        execSync(`cd "${gccBuild}" && make -j${require('os').cpus().length}`, { stdio: 'inherit' });
        
        console.log('Installing GCC...');
        execSync(`cd "${gccBuild}" && make install`, { stdio: 'inherit' });

        return gccDir;
    }

    async buildClang() {
        console.log('Building Clang from scratch...');
        const clangDir = path.join(this.root, 'clang-portable');
        await fs.mkdir(clangDir, { recursive: true });
        await fs.mkdir(path.join(clangDir, 'bin'), { recursive: true });
        await fs.mkdir(path.join(clangDir, 'lib'), { recursive: true });
        await fs.mkdir(path.join(clangDir, 'include'), { recursive: true });

        // Download LLVM/Clang source
        console.log('Downloading LLVM/Clang 17.0.6...');
        const llvmUrl = 'https://github.com/llvm/llvm-project/releases/download/llvmorg-17.0.6/llvm-project-17.0.6.src.tar.xz';
        await this.download(llvmUrl, path.join(this.downloads, 'llvm-17.0.6.tar.xz'));

        // Extract
        console.log('Extracting LLVM/Clang...');
        await this.extract(path.join(this.downloads, 'llvm-17.0.6.tar.xz'), this.sources);

        // Build Clang with CMake
        console.log('Configuring Clang with CMake...');
        const llvmSrc = path.join(this.sources, 'llvm-project-17.0.6.src', 'llvm');
        const llvmBuild = path.join(this.sources, 'llvm-build');
        await fs.mkdir(llvmBuild, { recursive: true });

        execSync(`cd "${llvmBuild}" && cmake -G "MinGW Makefiles" -DCMAKE_INSTALL_PREFIX="${clangDir}" -DLLVM_ENABLE_PROJECTS="clang" -DCMAKE_BUILD_TYPE=Release "${llvmSrc}"`, { stdio: 'inherit' });
        
        console.log('Building Clang (this takes 2-3 hours)...');
        execSync(`cd "${llvmBuild}" && cmake --build . -j${require('os').cpus().length}`, { stdio: 'inherit' });
        
        console.log('Installing Clang...');
        execSync(`cd "${llvmBuild}" && cmake --install .`, { stdio: 'inherit' });

        return clangDir;
    }

    async download(url, dest) {
        const https = require('https');
        const file = require('fs').createWriteStream(dest);
        return new Promise((resolve, reject) => {
            https.get(url, response => {
                response.pipe(file);
                file.on('finish', () => {
                    file.close();
                    resolve();
                });
            }).on('error', reject);
        });
    }

    async extract(archive, dest) {
        if (archive.endsWith('.tar.gz')) {
            execSync(`tar -xzf "${archive}" -C "${dest}"`, { stdio: 'inherit' });
        } else if (archive.endsWith('.tar.xz')) {
            execSync(`tar -xJf "${archive}" -C "${dest}"`, { stdio: 'inherit' });
        }
    }

    async build() {
        await fs.mkdir(this.downloads, { recursive: true });
        await fs.mkdir(this.sources, { recursive: true });

        console.log('=== Building GCC and Clang from Scratch ===\n');
        console.log('WARNING: This will take 3-5 hours total\n');

        const results = {};

        try {
            results.gcc = await this.buildGCC();
            console.log(`✅ GCC built: ${results.gcc}`);
        } catch (error) {
            console.error(`❌ GCC build failed: ${error.message}`);
        }

        try {
            results.clang = await this.buildClang();
            console.log(`✅ Clang built: ${results.clang}`);
        } catch (error) {
            console.error(`❌ Clang build failed: ${error.message}`);
        }

        await fs.writeFile(
            path.join(this.root, 'build-results.json'),
            JSON.stringify(results, null, 2)
        );

        console.log('\n=== Build Complete ===');
        console.log(`Results: ${path.join(this.root, 'build-results.json')}`);
    }
}

new ToolchainBuilder().build().catch(console.error);
