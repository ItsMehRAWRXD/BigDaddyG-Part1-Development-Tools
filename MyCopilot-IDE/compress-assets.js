/**
 * Asset Compression Script
 * Compress all assets using Gzip and Brotli
 */

const fs = require('fs').promises;
const path = require('path');
const zlib = require('zlib');
const { promisify } = require('util');

const gzip = promisify(zlib.gzip);
const brotliCompress = promisify(zlib.brotliCompress);

class AssetCompressor {
    constructor(options = {}) {
        this.options = {
            sourceDir: options.sourceDir || '.',
            outputDir: options.outputDir || './dist-compressed',
            extensions: options.extensions || ['.js', '.css', '.html', '.json', '.svg'],
            gzipLevel: options.gzipLevel || 9,
            brotliQuality: options.brotliQuality || 11,
            minSizeKB: options.minSizeKB || 1,
            ...options
        };
        
        this.stats = {
            totalFiles: 0,
            compressedFiles: 0,
            skippedFiles: 0,
            totalOriginalSize: 0,
            totalGzipSize: 0,
            totalBrotliSize: 0
        };
    }

    /**
     * Compress all assets
     */
    async compressAll() {
        console.log('[Compressor] Starting asset compression...');
        console.log(`[Compressor] Source: ${this.options.sourceDir}`);
        console.log(`[Compressor] Output: ${this.options.outputDir}`);

        await this.ensureDir(this.options.outputDir);
        await this.compressDirectory(this.options.sourceDir);

        this.printStats();
    }

    /**
     * Compress directory recursively
     */
    async compressDirectory(dir) {
        const entries = await fs.readdir(dir, { withFileTypes: true });

        for (const entry of entries) {
            const fullPath = path.join(dir, entry.name);

            if (entry.isDirectory()) {
                // Skip node_modules and hidden directories
                if (entry.name === 'node_modules' || entry.name.startsWith('.')) {
                    continue;
                }
                await this.compressDirectory(fullPath);
            } else if (entry.isFile()) {
                await this.compressFile(fullPath);
            }
        }
    }

    /**
     * Compress individual file
     */
    async compressFile(filePath) {
        this.stats.totalFiles++;

        const ext = path.extname(filePath);
        
        // Check if file should be compressed
        if (!this.options.extensions.includes(ext)) {
            this.stats.skippedFiles++;
            return;
        }

        try {
            const content = await fs.readFile(filePath);
            const sizeKB = content.length / 1024;

            // Skip small files
            if (sizeKB < this.options.minSizeKB) {
                this.stats.skippedFiles++;
                return;
            }

            this.stats.totalOriginalSize += content.length;

            // Copy original file
            const relativePath = path.relative(this.options.sourceDir, filePath);
            const outputPath = path.join(this.options.outputDir, relativePath);
            await this.ensureDir(path.dirname(outputPath));
            await fs.copyFile(filePath, outputPath);

            // Compress with Gzip
            const gzipOptions = { level: this.options.gzipLevel };
            const gzipped = await gzip(content, gzipOptions);
            await fs.writeFile(`${outputPath}.gz`, gzipped);
            this.stats.totalGzipSize += gzipped.length;

            // Compress with Brotli
            const brotliOptions = {
                params: {
                    [zlib.constants.BROTLI_PARAM_QUALITY]: this.options.brotliQuality,
                    [zlib.constants.BROTLI_PARAM_MODE]: zlib.constants.BROTLI_MODE_TEXT
                }
            };
            const brotlified = await brotliCompress(content, brotliOptions);
            await fs.writeFile(`${outputPath}.br`, brotlified);
            this.stats.totalBrotliSize += brotlified.length;

            this.stats.compressedFiles++;

            const gzipRatio = ((1 - gzipped.length / content.length) * 100).toFixed(1);
            const brotliRatio = ((1 - brotlified.length / content.length) * 100).toFixed(1);

            console.log(`[Compressor] ✅ ${relativePath}`);
            console.log(`           Original: ${this.formatSize(content.length)}`);
            console.log(`           Gzip: ${this.formatSize(gzipped.length)} (-${gzipRatio}%)`);
            console.log(`           Brotli: ${this.formatSize(brotlified.length)} (-${brotliRatio}%)`);

        } catch (error) {
            console.error(`[Compressor] ❌ Failed to compress ${filePath}:`, error.message);
            this.stats.skippedFiles++;
        }
    }

    /**
     * Ensure directory exists
     */
    async ensureDir(dir) {
        try {
            await fs.mkdir(dir, { recursive: true });
        } catch (error) {
            // Directory already exists
        }
    }

    /**
     * Format file size
     */
    formatSize(bytes) {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    }

    /**
     * Print compression statistics
     */
    printStats() {
        console.log('\n========================================');
        console.log('   COMPRESSION STATISTICS');
        console.log('========================================\n');
        console.log(`Total Files: ${this.stats.totalFiles}`);
        console.log(`Compressed: ${this.stats.compressedFiles}`);
        console.log(`Skipped: ${this.stats.skippedFiles}\n`);
        console.log(`Original Size: ${this.formatSize(this.stats.totalOriginalSize)}`);
        console.log(`Gzip Size: ${this.formatSize(this.stats.totalGzipSize)}`);
        console.log(`Brotli Size: ${this.formatSize(this.stats.totalBrotliSize)}\n`);

        if (this.stats.totalOriginalSize > 0) {
            const gzipSavings = ((1 - this.stats.totalGzipSize / this.stats.totalOriginalSize) * 100).toFixed(1);
            const brotliSavings = ((1 - this.stats.totalBrotliSize / this.stats.totalOriginalSize) * 100).toFixed(1);
            
            console.log(`Gzip Savings: ${gzipSavings}%`);
            console.log(`Brotli Savings: ${brotliSavings}%`);
        }

        console.log('\n========================================\n');
    }
}

// Run if called directly
if (require.main === module) {
    const compressor = new AssetCompressor({
        sourceDir: process.argv[2] || '.',
        outputDir: process.argv[3] || './dist-compressed'
    });

    compressor.compressAll().catch(error => {
        console.error('[Compressor] Fatal error:', error);
        process.exit(1);
    });
}

module.exports = AssetCompressor;

