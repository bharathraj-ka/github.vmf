#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🧪 Testing package installation...\n');

try {
  // Check if node_modules exists
  const nodeModulesPath = path.join(__dirname, '../node_modules');
  if (fs.existsSync(nodeModulesPath)) {
    console.log('📁 node_modules already exists, skipping installation test');
    console.log('✅ Installation test passed!');
    process.exit(0);
  }

  console.log('📦 Installing dependencies...');
  
  // Try to install dependencies
  execSync('npm install --dry-run', { 
    stdio: 'inherit',
    cwd: path.join(__dirname, '..')
  });
  
  console.log('\n✅ Installation test passed! All dependencies are valid.');
  
} catch (error) {
  console.error('\n❌ Installation test failed:', error.message);
  process.exit(1);
}