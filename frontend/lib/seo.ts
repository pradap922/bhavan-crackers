import { Metadata } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

interface SEOProps {
  title: string;
  description: string;
  keywords?: string[];
  canonicalUrl?: string;
  ogImage?: string;
  noIndex?: boolean;
}

export function generateSEO({
  title,
  description,
  keywords = [],
  canonicalUrl,
  ogImage = '/og-image.jpg',
  noIndex = false,
}: SEOProps): Metadata {
  const url = canonicalUrl ? `${siteUrl}${canonicalUrl}` : siteUrl;

  return {
    title: `${title} | Sri Velan Crackers`,
    description,
    keywords: ['Fireworks', 'Crackers', 'Sri Velan Crackers', ...keywords].join(', '),
    metadataBase: new URL(siteUrl),
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: `${title} | Sri Velan Crackers`,
      description,
      url,
      siteName: 'Sri Velan Crackers',
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${title} - Sri Velan Crackers`,
        },
      ],
      locale: 'en_IN',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | Sri Velan Crackers`,
      description,
      images: [ogImage],
    },
    robots: {
      index: !noIndex,
      follow: !noIndex,
      googleBot: {
        index: !noIndex,
        follow: !noIndex,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };
}
