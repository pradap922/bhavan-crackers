const fs = require('fs');

const filePath = 'components/Navbar.tsx';
let content = fs.readFileSync(filePath, 'utf8');

// Fix text-gray-300
content = content.replace(/text-gray-300 hover:text-white/g, 'text-slate-700 dark:text-gray-300 hover:text-brand-orange dark:hover:text-white');

// Fix border-white/10
content = content.replace(/border-white\/10/g, 'border-slate-200 dark:border-white/10');

// Fix hover:text-brand-orange and hover:text-brand-gold without base dark color
content = content.replace(/text-gray-300 hover:text-brand/g, 'text-slate-700 dark:text-gray-300 hover:text-brand');

fs.writeFileSync(filePath, content, 'utf8');
console.log('Fixed Navbar.tsx');
