const fs = require('fs');
const path = require('path');

const appDir = path.join(__dirname, 'app');

const pagesToMigrate = [
  { path: 'page.tsx', title: 'Home', description: 'Welcome to SRI VELAN CRACKERS, the ultimate festival destination for high-end crackers and majestic aerial fireworks online. Enjoy glowing premium designs, sound previews, and fast delivery.' },
  { path: 'privacy-policy/page.tsx', title: 'Privacy Policy', description: 'Read the privacy policy of Sri Velan Crackers. Learn how we handle your data, ensure secure transactions, and protect your personal information.' },
  { path: 'refund-policy/page.tsx', title: 'Refund Policy', description: 'Read our refund and cancellation policies. Learn about our terms for returns and refunds on crackers and fireworks.' },
  { path: 'safety-guidelines/page.tsx', title: 'Safety Guidelines', description: 'Important safety instructions and guidelines for handling and lighting fireworks safely.' },
  { path: 'shipping-policy/page.tsx', title: 'Shipping Policy', description: 'Details about our secure, compliant, and fast shipping process across India for all fireworks and crackers.' },
  { path: 'terms-and-conditions/page.tsx', title: 'Terms and Conditions', description: 'Read our terms and conditions before purchasing premium fireworks from Sri Velan Crackers.' },
  { path: 'shop/[category]/page.tsx', title: 'Shop Categories', description: 'Browse our extensive collection of premium crackers and fireworks by category.' },
];

function migratePage(page) {
  const fullPath = path.join(appDir, page.path);
  if (!fs.existsSync(fullPath)) {
    console.log(`File not found: ${fullPath}`);
    return;
  }

  const content = fs.readFileSync(fullPath, 'utf8');
  
  if (content.includes('export const metadata') || content.includes('export async function generateMetadata')) {
    console.log(`Metadata already exists in ${page.path}`);
    return;
  }

  if (content.startsWith("'use client'") || content.startsWith('"use client"')) {
    console.log(`Migrating Client Component: ${page.path}`);
    const clientFileName = 'ClientPage.tsx';
    const clientFullPath = path.join(path.dirname(fullPath), clientFileName);
    
    // Write the original client component to ClientPage.tsx
    fs.writeFileSync(clientFullPath, content);

    // Create the new Server Component page.tsx
    const canonical = page.path === 'page.tsx' ? '/' : `/${path.dirname(page.path)}`;
    
    let serverContent = `import { generateSEO } from '${page.path === 'page.tsx' ? './lib/seo' : (page.path.includes('[') ? '../../../../lib/seo' : '../../lib/seo')}';
import ClientPage from './ClientPage';

export const metadata = generateSEO({
  title: '${page.title}',
  description: '${page.description}',
  canonicalUrl: '${canonical}',
});

export default function Page(props: any) {
  return <ClientPage {...props} />;
}
`;
    if (page.path === 'shop/[category]/page.tsx') {
      serverContent = `import { generateSEO } from '../../../lib/seo';
import ClientPage from './ClientPage';

export async function generateMetadata({ params }: any) {
  const category = params.category || 'Category';
  const decodedCategory = decodeURIComponent(category).replace(/-/g, ' ');
  const capitalizedCategory = decodedCategory.charAt(0).toUpperCase() + decodedCategory.slice(1);
  return generateSEO({
    title: \`\${capitalizedCategory} | Shop\`,
    description: \`Browse our premium selection of \${decodedCategory} crackers and fireworks.\`,
    canonicalUrl: \`/shop/\${category}\`,
  });
}

export default function Page(props: any) {
  return <ClientPage {...props} />;
}
`;
    }

    fs.writeFileSync(fullPath, serverContent);
  } else {
    // If it's already a server component, just inject metadata
    console.log(`Injecting metadata to Server Component: ${page.path}`);
    const canonical = page.path === 'page.tsx' ? '/' : `/${path.dirname(page.path)}`;
    
    const importPath = page.path === 'page.tsx' ? './lib/seo' : '../../lib/seo';
    
    const metadataCode = `
import { generateSEO } from '${importPath}';

export const metadata = generateSEO({
  title: '${page.title}',
  description: '${page.description}',
  canonicalUrl: '${canonical}',
});
`;
    // Insert after imports
    const lines = content.split('\n');
    const lastImportIndex = lines.findLastIndex(line => line.startsWith('import '));
    lines.splice(lastImportIndex + 1, 0, metadataCode);
    
    fs.writeFileSync(fullPath, lines.join('\n'));
  }
}

pagesToMigrate.forEach(migratePage);
console.log('Migration complete.');
