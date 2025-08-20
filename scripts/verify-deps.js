#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Read package.json
const packageJson = JSON.parse(fs.readFileSync(path.join(__dirname, '../package.json'), 'utf8'));

// List of known valid packages to check against
const validPackages = [
  // Core dependencies
  'next', 'react', 'react-dom', 'typescript',
  
  // Styling
  'tailwindcss', 'autoprefixer', 'postcss', '@tailwindcss/typography',
  'class-variance-authority', 'clsx', 'tailwind-merge', 'tailwindcss-animate',
  
  // Radix UI
  '@radix-ui/react-slot', '@radix-ui/react-avatar', '@radix-ui/react-card',
  '@radix-ui/react-dialog', '@radix-ui/react-dropdown-menu', '@radix-ui/react-label',
  '@radix-ui/react-progress', '@radix-ui/react-select', '@radix-ui/react-separator',
  '@radix-ui/react-switch', '@radix-ui/react-tabs', '@radix-ui/react-toast',
  '@radix-ui/react-tooltip',
  
  // UI and Icons
  'lucide-react', 'framer-motion', 'recharts', 'next-themes',
  
  // Real-time
  'socket.io', 'socket.io-client',
  
  // Firebase
  'firebase', 'firebase-admin',
  
  // HTTP and Scraping
  'axios', 'cheerio',
  
  // AI and ML
  'openai', '@anthropic-ai/sdk', 'langchain', 'langchain-community',
  'langchain-openai', 'langchain-anthropic', 'langchain-ollama',
  
  // File handling
  'react-dropzone', 'multer',
  
  // Utilities
  'uuid', 'zod', 'date-fns', 'yaml', 'js-yaml',
  'react-hook-form', '@hookform/resolvers',
  'react-markdown', 'remark-gfm', 'react-syntax-highlighter',
  
  // Security and Server
  'helmet', 'cors', 'compression', 'express', 'express-rate-limit',
  'nodemailer', 'stripe',
  
  // Testing and Development
  'playwright', 'faiss-node', 'onnxruntime-node',
  
  // Dev dependencies
  'eslint', 'eslint-config-next', 'vitest', '@vitest/ui', '@playwright/test',
  'tsx', 'prettier', '@typescript-eslint/eslint-plugin', '@typescript-eslint/parser',
  '@types/uuid', '@types/js-yaml', '@types/nodemailer', '@types/multer',
  '@types/compression', '@types/node', '@types/react', '@types/react-dom'
];

console.log('🔍 Verifying package.json dependencies...\n');

let hasErrors = false;

// Check dependencies
console.log('📦 Checking dependencies...');
for (const [pkg, version] of Object.entries(packageJson.dependencies || {})) {
  if (!validPackages.includes(pkg)) {
    console.log(`⚠️  Unknown dependency: ${pkg}@${version}`);
    hasErrors = true;
  }
}

// Check devDependencies
console.log('\n🔧 Checking devDependencies...');
for (const [pkg, version] of Object.entries(packageJson.devDependencies || {})) {
  if (!validPackages.includes(pkg)) {
    console.log(`⚠️  Unknown devDependency: ${pkg}@${version}`);
    hasErrors = true;
  }
}

// Check for duplicates
const allDeps = [
  ...Object.keys(packageJson.dependencies || {}),
  ...Object.keys(packageJson.devDependencies || {})
];

const duplicates = allDeps.filter((item, index) => allDeps.indexOf(item) !== index);
if (duplicates.length > 0) {
  console.log('\n❌ Duplicate dependencies found:');
  duplicates.forEach(dep => console.log(`   - ${dep}`));
  hasErrors = true;
}

if (hasErrors) {
  console.log('\n❌ Package verification failed!');
  process.exit(1);
} else {
  console.log('\n✅ All dependencies verified successfully!');
  console.log(`📊 Total dependencies: ${Object.keys(packageJson.dependencies || {}).length}`);
  console.log(`🔧 Total devDependencies: ${Object.keys(packageJson.devDependencies || {}).length}`);
}