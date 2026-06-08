import { generateSEO } from '../lib/seo';
import { organizationSchema, websiteSchema, storeSchema } from '../lib/schema';
import Script from 'next/script';
import ClientPage from './ClientPage';

export const metadata = generateSEO({
  title: 'Home',
  description: 'Welcome to SRI VELAN CRACKERS, the ultimate festival destination for high-end crackers and majestic aerial fireworks online. Enjoy glowing premium designs, sound previews, and fast delivery.',
  canonicalUrl: '/',
});

export default function Page(props: any) {
  return (
    <>
      <Script id="organization-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }} />
      <Script id="website-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }} />
      <Script id="store-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(storeSchema) }} />
      <ClientPage {...props} />
    </>
  );
}
