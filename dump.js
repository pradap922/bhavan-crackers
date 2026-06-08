const fs = require('fs');
const path = require('path');

const excludeDirs = ['node_modules', '.git', '.next', 'dist', 'build', 'public'];
const excludeFiles = ['package-lock.json', 'file_list.txt', 'file_structure.txt', 'dump.js', 'project_code_dump.txt', 'README.md', '.env'];

function isExcluded(filePath) {
    for (const dir of excludeDirs) {
        if (filePath.includes(`/${dir}/`) || filePath.includes(`\\${dir}\\`)) return true;
    }
    const basename = path.basename(filePath);
    if (excludeFiles.includes(basename)) return true;
    if (filePath.endsWith('.png') || filePath.endsWith('.jpg') || filePath.endsWith('.jpeg') || filePath.endsWith('.ico') || filePath.endsWith('.webp')) return true;
    return false;
}

function getFiles(dir, files = []) {
    const list = fs.readdirSync(dir);
    for (const file of list) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            if (!excludeDirs.includes(file)) {
                getFiles(fullPath, files);
            }
        } else {
            if (!isExcluded(fullPath)) {
                files.push(fullPath);
            }
        }
    }
    return files;
}

const allFiles = getFiles('.');
let output = '';

for (const file of allFiles) {
    try {
        const content = fs.readFileSync(file, 'utf-8');
        output += `\n\n================================================================================\n`;
        output += `File: ${file}\n`;
        output += `================================================================================\n\n`;
        output += content;
    } catch (e) {
        console.error(`Error reading ${file}: ${e.message}`);
    }
}

fs.writeFileSync('project_code_dump.txt', output);
console.log(`Dumped ${allFiles.length} files to project_code_dump.txt`);
