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
        .replace(/Sri Saravanavel Crackers/ig, match => {
          if (match === 'Sri Saravanavel Crackers') return 'Sri Bhavan Crackers';
          if (match === 'SRI SARAVANAVEL CRACKERS') return 'SRI BHAVAN CRACKERS';
          if (match === 'sri saravanavel crackers') return 'sri bhavan crackers';
          if (match === 'saravanavel crackers') return 'bhavan crackers';
          return 'Sri Bhavan Crackers';
        })
        .replace(/saravanavel crackers/ig, match => {
          if (match === 'saravanavel crackers') return 'bhavan crackers';
          if (match === 'Saravanavel Crackers') return 'Bhavan Crackers';
          if (match === 'SARAVANAVEL CRACKERS') return 'BHAVAN CRACKERS';
          return 'bhavan crackers';
        });
      if (content !== newContent) {
        fs.writeFileSync(filePath, newContent, 'utf8');
        console.log('Updated', filePath);
      }
    }
  }
}

replaceInDir(path.join(__dirname, 'admin-panel'));
console.log('Renaming complete for admin-panel.');
