const fs = require('fs');
const path = require('path');

const targetDirs = [
  './backend',
  './frontend/app',
  './frontend/components',
  './frontend/store',
  './frontend/services',
  './frontend/contexts',
  './frontend/hooks'
];

const ignored = ['node_modules', '.next', 'frontend_backup'];

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(function(file) {
    file = dir + '/' + file;
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      if (!ignored.some(ign => file.includes(ign))) {
        results = results.concat(walk(file));
      }
    } else {
      if (file.endsWith('.tsx') || file.endsWith('.ts') || file.endsWith('.js') || file.endsWith('.json') || file.endsWith('.md')) {
        results.push(file);
      }
    }
  });
  return results;
}

let allFiles = [];
targetDirs.forEach(dir => {
  if (fs.existsSync(dir)) {
    allFiles = allFiles.concat(walk(dir));
  }
});

let changedFiles = 0;

allFiles.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let newContent = content;

  // Exact cases
  newContent = newContent.replace(/SparkFest/g, 'SARAVANAVEL CRACKERS');
  newContent = newContent.replace(/SPARKFEST/g, 'SARAVANAVEL CRACKERS');
  // For lowercase sparkfest, it might be in URLs, package names, etc.
  newContent = newContent.replace(/sparkfest/g, 'saravanavel-crackers');
  
  // Specific catch for "Sparkfest" (just in case)
  newContent = newContent.replace(/Sparkfest/g, 'SARAVANAVEL CRACKERS');

  if (content !== newContent) {
    fs.writeFileSync(file, newContent, 'utf8');
    console.log('Updated:', file);
    changedFiles++;
  }
});

console.log('Done! Changed ' + changedFiles + ' files.');
