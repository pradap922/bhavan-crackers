import { MetadataRoute } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    '',
    '/shop',
    '/about',
    '/contact',
    '/privacy-policy',
    '/terms-and-conditions',
    '/refund-policy',
    '/shipping-policy',
    '/safety-guidelines',
  ].map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1.0 : 0.8,
  }));

  let productRoutes: MetadataRoute.Sitemap = [];
  let categoryRoutes: MetadataRoute.Sitemap = [];

  try {
    const res = await fetch(`${apiUrl}/api/products`);
    if (res.ok) {
      const data = await res.json();
      const products = data.data || [];
      
      productRoutes = products.map((product: any) => ({
        url: `${siteUrl}/product/${product._id}`,
        lastModified: new Date(product.updatedAt || new Date()),
        changeFrequency: 'daily' as const,
        priority: 0.9,
      }));

      // Extract unique categories
      const categories = Array.from(new Set(products.map((p: any) => p.category)));
      categoryRoutes = categories.map((category: any) => ({
        url: `${siteUrl}/category/${category.toLowerCase().replace(/\\s+/g, '-')}`,
        lastModified: new Date(),
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      }));
    }
  } catch (error) {
    console.error('Failed to fetch products for sitemap:', error);
  }

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
