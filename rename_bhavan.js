const fs = require('fs');
const path = require('path');

function replaceInDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    if (file === 'node_modules' || file === '.next' || file === '.git') continue;
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat.isDirectory()) {
      replaceInDir(filePath);
    } else if (file.endsWith('.ts') || file.endsWith('.tsx') || file.endsWith('.json') || file.endsWith('.js') || file.endsWith('.md')) {
      let content = fs.readFileSync(filePath, 'utf8');
      let newContent = content
        .replace(/Sri Saravanavel Crackers/g, 'Sri Bhavan Crackers')
        .replace(/SRI SARAVANAVEL CRACKERS/g, 'SRI BHAVAN CRACKERS')
        .replace(/srisaravana-crackers/g, 'sribhavan-crackers');
      if (content !== newContent) {
        fs.writeFileSync(filePath, newContent, 'utf8');
        console.log('Updated', filePath);
      }
    }
  }
}

replaceInDir(path.join(__dirname, 'frontend'));
console.log('Renaming complete.');
