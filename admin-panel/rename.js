const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walkDir(dirPath, callback) : callback(dirPath);
  });
}

walkDir('./app', processFile);
walkDir('./components', processFile);

function processFile(filePath) {
  if (filePath.endsWith('.tsx') || filePath.endsWith('.ts')) {
    let original = fs.readFileSync(filePath, 'utf8');
    let content = original;

    // Case sensitive replacements
    content = content.replace(/VELAN/g, 'SRI VELAN');
    content = content.replace(/Velan/g, 'Sri Velan');
    content = content.replace(/velan/g, 'srivelan');

    if (original !== content) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log('Renamed in:', filePath);
    }
  }
}
