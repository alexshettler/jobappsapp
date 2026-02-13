#!/usr/bin/env node

/**
 * Icon Generator Script
 * Converts SVG source to ICO and PNG formats for the application
 */

import sharp from 'sharp';
import pngToIco from 'png-to-ico';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs/promises';
import { existsSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '..');

async function generateIcons() {
  const svgPath = join(projectRoot, 'build', 'icon-source.svg');
  const outputDir = join(projectRoot, 'build');
  
  console.log('🎨 Generating application icons...');
  console.log('📁 Source SVG:', svgPath);
  console.log('📁 Output directory:', outputDir);

  if (!existsSync(svgPath)) {
    console.error('❌ Error: icon-source.svg not found in build/ directory');
    console.error('   Please ensure build/icon-source.svg exists');
    process.exit(1);
  }

  try {
    const svgBuffer = await fs.readFile(svgPath);
    
    // Generate PNG files at various sizes
    const sizes = [16, 24, 32, 48, 64, 128, 256];
    const pngBuffers = [];
    
    console.log('📦 Generating PNG files at multiple sizes...');
    for (const size of sizes) {
      const pngBuffer = await sharp(svgBuffer)
        .resize(size, size)
        .png()
        .toBuffer();
      pngBuffers.push(pngBuffer);
      console.log(`   ✓ ${size}x${size}`);
    }
    
    // Generate main 512x512 PNG for electron-builder
    const mainPng = await sharp(svgBuffer)
      .resize(512, 512)
      .png()
      .toBuffer();
    
    await fs.writeFile(join(outputDir, 'icon.png'), mainPng);
    console.log('   ✓ 512x512 (main icon)');
    
    // Generate ICO file from PNGs
    console.log('🔨 Creating ICO file...');
    const icoBuffer = await pngToIco(pngBuffers);
    await fs.writeFile(join(outputDir, 'icon.ico'), icoBuffer);

    console.log('✅ Icon generation complete!');
    console.log('   Generated files:');
    console.log('   - build/icon.ico (Windows icon with multiple sizes)');
    console.log('   - build/icon.png (512x512 PNG source)');
    console.log('');
    console.log('💡 To use a custom icon:');
    console.log('   1. Replace build/icon-source.svg with your design');
    console.log('   2. Run: npm run generate-icon');
    console.log('   Or manually replace build/icon.ico with your own');
  } catch (error) {
    console.error('❌ Error generating icons:', error.message);
    console.error('');
    console.error('💡 Troubleshooting:');
    console.error('   - Ensure build/icon-source.svg is a valid SVG file');
    console.error('   - Check that dependencies are installed: npm install');
    console.error('');
    console.error('Full error:', error);
    process.exit(1);
  }
}

generateIcons();
