const fs = require('fs');
const path = require('path');

const dir = 'src/screens';
const screens = [];

function walk(directory) {
  const files = fs.readdirSync(directory);
  for (const file of files) {
    const fullPath = path.join(directory, file);
    if (fs.statSync(fullPath).isDirectory()) {
      walk(fullPath);
    } else if (fullPath.endsWith('.tsx')) {
      const content = fs.readFileSync(fullPath, 'utf8');
      const lines = content.split('\n').length;
      const hasApi = content.includes('apiClient') || content.includes('useAuthStore');
      const hasHardcodedData = content.includes('const dummy') || content.includes('mock');
      screens.push({ file: fullPath, lines, hasApi, hasHardcodedData });
    }
  }
}

walk(dir);
console.log(JSON.stringify(screens, null, 2));
