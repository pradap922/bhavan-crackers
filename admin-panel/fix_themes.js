const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
  });
}

walkDir('./', function(filePath) {
  if (filePath.endsWith('.tsx')) {
    let original = fs.readFileSync(filePath, 'utf8');
    let content = original;

    // Remove conflicting overlays that break light mode cards
    content = content.replace(/bg-white\/\[0\.0[12]\]\s*/g, '');
    
    // Make black transparencies dark-mode only, light mode uses slate-100/200
    content = content.replace(/bg-black\/40/g, 'bg-slate-100 dark:bg-black/40');
    content = content.replace(/bg-black\/20/g, 'bg-slate-50 dark:bg-black/20');
    content = content.replace(/bg-black\/60/g, 'bg-slate-200/80 dark:bg-black/60');
    
    // Specific hardcoded colors requested by user
    content = content.replace(/bg-\[#05010F\]/g, 'bg-white dark:bg-[#05010F]');
    content = content.replace(/bg-\[#090714\]/g, 'bg-white dark:bg-[#05010F]');
    content = content.replace(/bg-\[#0b0915\]/g, 'bg-white dark:bg-[#05010F]');
    content = content.replace(/bg-\[#0f0c20\]/g, 'bg-slate-50 dark:bg-[#0f0c20]');
    
    // Fix text-white conflicts (if text-slate-900 exists, remove trailing text-white)
    content = content.replace(/(text-slate-900 dark:text-slate-[0-9]+.*?)\s+text-white/g, '$1');

    if (original !== content) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log('Fixed:', filePath);
    }
  }
});
