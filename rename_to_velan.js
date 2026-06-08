const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    const fullPath = path.resolve(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      if (!fullPath.includes('node_modules') && !fullPath.includes('.next') && !fullPath.includes('.git')) {
        results = results.concat(walk(fullPath));
      }
    } else {
      if (
        fullPath.endsWith('.js') || 
        fullPath.endsWith('.jsx') || 
        fullPath.endsWith('.ts') || 
        fullPath.endsWith('.tsx') || 
        fullPath.endsWith('.md') ||
        fullPath.endsWith('.json') ||
        fullPath.endsWith('.env') ||
        fullPath.endsWith('.env.local') ||
        fullPath.endsWith('.env.development')
      ) {
        // Skip lock files to prevent breaking npm
        if (!fullPath.endsWith('package-lock.json')) {
            results.push(fullPath);
        }
      }
    }
  });
  return results;
}

const frontendDir = path.resolve(__dirname, 'frontend');
const adminPanelDir = path.resolve(__dirname, 'admin-panel');
const backendDir = path.resolve(__dirname, 'backend');

const files = walk(frontendDir).concat(walk(adminPanelDir)).concat(walk(backendDir));
let changedFiles = 0;

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let newContent = content;

  // Saravanavel replacements
  newContent = newContent.replace(/SRI SARAVANAVEL/g, 'SRI VELAN');
  newContent = newContent.replace(/Sri Saravanavel/g, 'Sri Velan');
  newContent = newContent.replace(/sri saravanavel/g, 'sri velan');
  newContent = newContent.replace(/srisaravanavel/g, 'srivelan');
  newContent = newContent.replace(/SARAVANAVEL/g, 'VELAN');
  newContent = newContent.replace(/Saravanavel/g, 'Velan');
  newContent = newContent.replace(/saravanavel/g, 'velan');

  // Bhavan replacements (in case some were already rebranded to Bhavan)
  newContent = newContent.replace(/SRI BHAVAN/g, 'SRI VELAN');
  newContent = newContent.replace(/Sri Bhavan/g, 'Sri Velan');
  newContent = newContent.replace(/sri bhavan/g, 'sri velan');
  newContent = newContent.replace(/sribhavan/g, 'srivelan');
  newContent = newContent.replace(/BHAVAN/g, 'VELAN');
  newContent = newContent.replace(/Bhavan/g, 'Velan');
  newContent = newContent.replace(/bhavan/g, 'velan');
  
  // Also handle some Saravana variations just in case
  newContent = newContent.replace(/SRI SARAVANA/g, 'SRI VELAN');
  newContent = newContent.replace(/Sri Saravana/g, 'Sri Velan');
  newContent = newContent.replace(/sri saravana/g, 'sri velan');
  newContent = newContent.replace(/srisaravana/g, 'srivelan');
  newContent = newContent.replace(/SARAVANA/g, 'VELAN');
  newContent = newContent.replace(/Saravana/g, 'Velan');
  newContent = newContent.replace(/saravana/g, 'velan');

  if (content !== newContent) {
    fs.writeFileSync(file, newContent, 'utf8');
    console.log('Updated:', file);
    changedFiles++;
  }
});

console.log('Done! Changed ' + changedFiles + ' files.');
