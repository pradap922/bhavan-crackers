import { generateSEO } from '../../../lib/seo';
import Script from 'next/script';
import ClientPage from './ClientPage';
import Breadcrumb from '../../../components/Breadcrumb';

export async function generateMetadata({ params }: any) {
  const resolvedParams = await params;
  const category = resolvedParams.category || 'Category';
  const decodedCategory = decodeURIComponent(category).replace(/-/g, ' ');
  const capitalizedCategory = decodedCategory.charAt(0).toUpperCase() + decodedCategory.slice(1);
  return generateSEO({
    title: `${capitalizedCategory} | Shop`,
    description: `Browse our premium selection of ${decodedCategory} crackers and fireworks.`,
    canonicalUrl: `/shop/${category}`,
  });
}

export default async function Page({ params, searchParams }: any) {
  const resolvedParams = await params;
  const category = resolvedParams.category || 'Category';
  const decodedCategory = decodeURIComponent(category).replace(/-/g, ' ');
  const capitalizedCategory = decodedCategory.charAt(0).toUpperCase() + decodedCategory.slice(1);
  
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  
  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: capitalizedCategory,
    description: `Browse our premium selection of ${decodedCategory} crackers and fireworks.`,
    url: `${siteUrl}/shop/${category}`,
  };

  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Shop', url: '/shop' },
    { name: capitalizedCategory, url: `/shop/${category}` }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-4">
      <Script id="collection-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }} />
      <Breadcrumb items={breadcrumbs} />
      <ClientPage params={resolvedParams} searchParams={searchParams} />
    </div>
  );
}
