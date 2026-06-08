const fs = require('fs');

const targetFiles = [
  './README.md',
  './frontend/package.json',
  './frontend/package-lock.json'
];

let changedFiles = 0;

targetFiles.forEach(file => {
  if (fs.existsSync(file)) {
    let content = fs.readFileSync(file, 'utf8');
    let newContent = content;

    newContent = newContent.replace(/SparkFest/g, 'SARAVANAVEL CRACKERS');
    newContent = newContent.replace(/SPARKFEST/g, 'SARAVANAVEL CRACKERS');
    newContent = newContent.replace(/sparkfest/g, 'saravanavel-crackers');
    newContent = newContent.replace(/Sparkfest/g, 'SARAVANAVEL CRACKERS');

    if (content !== newContent) {
      fs.writeFileSync(file, newContent, 'utf8');
      console.log('Updated:', file);
      changedFiles++;
    }
  }
});

console.log('Done! Changed ' + changedFiles + ' files.');
