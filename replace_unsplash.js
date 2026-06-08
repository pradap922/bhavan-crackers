const fs = require('fs');
const path = require('path');

const targetStr = /https:\/\/images\.unsplash\.com\/photo-1545642187-a29c97a80b06[^\s'"]+/g;
const replacement = 'https://placehold.co/600x400/222222/ff6200.png?text=SparkFest+Crackers';

function processDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    if (file === 'node_modules' || file === '.next' || file === '.git' || file === 'project_code_dump.txt' || file === 'frontend_backup') continue;
    
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory()) {
      processDir(fullPath);
    } else if (file.endsWith('.js') || file.endsWith('.ts') || file.endsWith('.tsx')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      if (targetStr.test(content)) {
        content = content.replace(targetStr, replacement);
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log('Updated', fullPath);
      }
    }
  }
}

processDir(__dirname);
console.log('Done');
