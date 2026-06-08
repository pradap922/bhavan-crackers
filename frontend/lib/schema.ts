const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Sri Velan Crackers',
  url: siteUrl,
  logo: `${siteUrl}/icon.png`,
  description: 'Premium Online Crackers & Fireworks Store based in Sivakasi.',
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: '+91-9000000000', // Update with real number
    contactType: 'customer service',
    areaServed: 'IN',
    availableLanguage: ['en', 'ta'],
  },
};

export const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Sri Velan Crackers',
  url: siteUrl,
  potentialAction: {
    '@type': 'SearchAction',
    target: `${siteUrl}/shop?q={search_term_string}`,
    'query-input': 'required name=search_term_string',
  },
};

export const storeSchema = {
  '@context': 'https://schema.org',
  '@type': 'Store',
  name: 'Sri Velan Crackers',
  image: `${siteUrl}/icon.png`,
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Sivakasi', // Update with actual street address
    addressLocality: 'Sivakasi',
    addressRegion: 'Tamil Nadu',
    postalCode: '626123',
    addressCountry: 'IN',
  },
  priceRange: '₹₹',
  telephone: '+91-9000000000',
  url: siteUrl,
};

export const generateProductSchema = (product: any) => ({
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: product.name,
  image: product.image ? [product.image] : [`${siteUrl}/og-image.jpg`],
  description: product.description || `Premium ${product.name} crackers from Sri Velan Crackers.`,
  sku: product._id,
  brand: {
    '@type': 'Brand',
    name: 'Sri Velan Crackers',
  },
  offers: {
    '@type': 'Offer',
    url: `${siteUrl}/product/${product._id}`,
    priceCurrency: 'INR',
    price: product.discountPrice || product.price,
    itemCondition: 'https://schema.org/NewCondition',
    availability: product.inStock || product.stock > 0 
      ? 'https://schema.org/InStock' 
      : 'https://schema.org/OutOfStock',
  },
});

export const generateBreadcrumbSchema = (breadcrumbs: { name: string; url: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: breadcrumbs.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    item: `${siteUrl}${item.url}`,
  })),
});
