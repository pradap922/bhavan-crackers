const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.resolve(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      if (!file.includes('node_modules') && !file.includes('.next') && !file.includes('.git')) {
        results = results.concat(walk(file));
      }
    } else {
      if (file.endsWith('.js') || file.endsWith('.jsx') || file.endsWith('.ts') || file.endsWith('.tsx') || file.endsWith('.md')) {
        results.push(file);
      }
    }
  });
  return results;
}

const files = walk('./frontend').concat(walk('./admin-panel'));
let changedFiles = 0;

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let newContent = content;

  newContent = newContent.replace(/SRI SARAVANA CRACKERS/g, 'SRI SARAVANAVEL CRACKERS');
  newContent = newContent.replace(/Sri Saravana Crackers/g, 'Sri Saravanavel Crackers');
  newContent = newContent.replace(/sri saravana crackers/g, 'sri saravanavel crackers');
  newContent = newContent.replace(/SARAVANA CRACKERS/g, 'SARAVANAVEL CRACKERS');
  newContent = newContent.replace(/Saravana Crackers/g, 'Saravanavel Crackers');
  newContent = newContent.replace(/saravana crackers/g, 'saravanavel crackers');

  if (content !== newContent) {
    fs.writeFileSync(file, newContent, 'utf8');
    console.log('Updated:', file);
    changedFiles++;
  }
});

console.log('Done! Changed ' + changedFiles + ' files.');
