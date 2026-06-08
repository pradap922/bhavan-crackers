const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const root = '/home/pradap/Desktop/crackers ';
const frontend = path.join(root, 'frontend');
const adminPanel = path.join(root, 'admin-panel');
const shared = path.join(root, 'shared');

console.log("1. Copying frontend to admin-panel...");
execSync(`cp -r "${frontend}" "${adminPanel}"`);

console.log("2. Moving shared folders...");
const sharedFolders = ['services', 'store', 'contexts', 'hooks'];
sharedFolders.forEach(folder => {
  const src = path.join(frontend, folder);
  const dest = path.join(shared, folder);
  if (fs.existsSync(src)) {
    execSync(`mv "${src}" "${dest}"`);
  }
  const adminSrc = path.join(adminPanel, folder);
  if (fs.existsSync(adminSrc)) {
    execSync(`rm -rf "${adminSrc}"`);
  }
});

console.log("3. Rewriting imports...");
function replaceImports(dir) {
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir);
  files.forEach(file => {
    const filePath = path.join(dir, file);
    if (fs.statSync(filePath).isDirectory()) {
      if (file !== 'node_modules' && file !== '.next') {
        replaceImports(filePath);
      }
    } else if (file.endsWith('.ts') || file.endsWith('.tsx') || file.endsWith('.js') || file.endsWith('.jsx')) {
      let content = fs.readFileSync(filePath, 'utf8');
      
      sharedFolders.forEach(folder => {
        const regex = new RegExp(`from\\s+['"](?:\\.\\.\\/)*\\.?\\/?${folder}(\\/[^'"]+)?['"]`, 'g');
        content = content.replace(regex, (match, subpath) => {
          return `from '@sparkfest/shared/${folder}${subpath || ''}'`;
        });
        
        const regex2 = new RegExp(`import\\(['"](?:\\.\\.\\/)*\\.?\\/?${folder}(\\/[^'"]+)?['"]\\)`, 'g');
        content = content.replace(regex2, (match, subpath) => {
          return `import('@sparkfest/shared/${folder}${subpath || ''}')`;
        });
      });
      
      fs.writeFileSync(filePath, content, 'utf8');
    }
  });
}

replaceImports(frontend);
replaceImports(adminPanel);
replaceImports(shared);

console.log("4. Cleaning up frontend...");
const frontendAdminDir = path.join(frontend, 'app/admin');
if (fs.existsSync(frontendAdminDir)) {
  execSync(`rm -rf "${frontendAdminDir}"`);
}

console.log("5. Cleaning up admin-panel...");
const adminAppDir = path.join(adminPanel, 'app');
if (fs.existsSync(adminAppDir)) {
  fs.readdirSync(adminAppDir).forEach(file => {
    if (file !== 'admin' && file !== 'layout.tsx' && file !== 'globals.css' && file !== 'favicon.ico' && file !== 'fonts') {
      execSync(`rm -rf "${path.join(adminAppDir, file)}"`);
    }
  });
  
  const innerAdminDir = path.join(adminAppDir, 'admin');
  if (fs.existsSync(innerAdminDir)) {
    fs.readdirSync(innerAdminDir).forEach(file => {
      fs.renameSync(path.join(innerAdminDir, file), path.join(adminAppDir, file));
    });
    fs.rmdirSync(innerAdminDir);
  }
}

console.log("6. Updating admin-panel configs...");
const adminPkgPath = path.join(adminPanel, 'package.json');
if (fs.existsSync(adminPkgPath)) {
  let adminPkg = JSON.parse(fs.readFileSync(adminPkgPath, 'utf8'));
  adminPkg.name = 'admin-panel';
  adminPkg.scripts.dev = 'next dev -p 3001';
  fs.writeFileSync(adminPkgPath, JSON.stringify(adminPkg, null, 2), 'utf8');
}

console.log("7. Updating next.config.mjs & tsconfig.json...");
const updateConfigs = (dir) => {
  const nc = path.join(dir, 'next.config.mjs');
  if (fs.existsSync(nc)) {
    fs.writeFileSync(nc, `/** @type {import('next').NextConfig} */\nconst nextConfig = {\n  transpilePackages: ['@sparkfest/shared'],\n  devIndicators: false,\n};\nexport default nextConfig;`);
  }
  const tc = path.join(dir, 'tsconfig.json');
  if (fs.existsSync(tc)) {
    let tsc = JSON.parse(fs.readFileSync(tc, 'utf8'));
    if (!tsc.compilerOptions.paths) tsc.compilerOptions.paths = {};
    tsc.compilerOptions.paths['@sparkfest/shared/*'] = ['../shared/*'];
    fs.writeFileSync(tc, JSON.stringify(tsc, null, 2), 'utf8');
  }
};
updateConfigs(frontend);
updateConfigs(adminPanel);

console.log("Refactor complete.");
