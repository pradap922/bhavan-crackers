import { Metadata } from 'next';
import Image from 'next/image';
import { generateSEO } from '../../../lib/seo';
import { generateProductSchema, generateBreadcrumbSchema } from '../../../lib/schema';
import Breadcrumb from '../../../components/Breadcrumb';
import Script from 'next/script';
import Link from 'next/link';
import { ArrowLeft, ShoppingCart, Star, ShieldCheck } from 'lucide-react';

// For Next.js 15, params is a Promise
type Props = {
  params: Promise<{ id: string }>;
};

async function getProduct(id: string) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
  const res = await fetch(`${apiUrl}/api/products/${id}`, { next: { revalidate: 3600 } });
  if (!res.ok) return null;
  const data = await res.json();
  return data.data || data;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  const product = await getProduct(resolvedParams.id);

  if (!product) {
    return generateSEO({
      title: 'Product Not Found',
      description: 'The requested product could not be found.',
      noIndex: true,
    });
  }

  return generateSEO({
    title: product.name,
    description: product.description || `Buy ${product.name} at Sri Velan Crackers. Premium quality fireworks.`,
    keywords: [product.name, product.category, 'Fireworks', 'Crackers', 'Sivakasi'],
    canonicalUrl: `/product/${product._id}`,
    ogImage: product.image || (product.images && product.images[0]) || '/og-image.jpg',
  });
}

export default async function ProductPage({ params }: Props) {
  const resolvedParams = await params;
  const product = await getProduct(resolvedParams.id);

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h1 className="text-3xl font-black mb-4">Product Not Found</h1>
        <Link href="/shop" className="text-brand-orange hover:underline">
          Return to Shop
        </Link>
      </div>
    );
  }

  const productSchema = generateProductSchema(product);

  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Shop', url: '/shop' },
    { name: product.category || 'Category', url: `/shop/${product.category?.toLowerCase() || 'category'}` },
    { name: product.name, url: `/product/${product._id}` },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Script
        id="product-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      
      <Breadcrumb items={breadcrumbs} />

      <div className="bg-slate-50 dark:bg-slate-800 rounded-3xl p-6 sm:p-12 border border-slate-200 dark:border-slate-700 shadow-xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Product Image */}
          <div className="rounded-2xl overflow-hidden bg-slate-100 dark:bg-black/40 aspect-square flex items-center justify-center relative">
            <Image
              src={product.image || (product.images && product.images[0]) || 'https://placehold.co/600x600/222222/ff6200.png?text=Product'}
              alt={`${product.name} - Premium Fireworks by Sri Velan Crackers`}
              fill
              priority
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>

          {/* Product Details */}
          <div className="space-y-6 flex flex-col justify-center">
            {product.category && (
              <span className="bg-brand-orange/10 text-brand-orange px-3 py-1 text-xs font-bold uppercase rounded-full w-fit">
                {product.category}
              </span>
            )}
            
            <h1 className="text-4xl sm:text-5xl font-black font-display text-slate-900 dark:text-slate-50">
              {product.name}
            </h1>
            
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 fill-brand-gold text-brand-gold" />
              <span className="text-sm font-bold">{product.rating || '4.9'} Rating</span>
            </div>

            <div className="text-3xl font-black text-brand-gold flex items-center gap-4">
              ₹{product.discountPrice || product.price}
              {product.discountPrice && product.discountPrice < product.price && (
                <span className="text-lg text-slate-500 line-through">₹{product.price}</span>
              )}
            </div>

            <p className="text-slate-600 dark:text-slate-300 font-light leading-relaxed">
              {product.description || `Experience the spectacular ${product.name} from our premium collection. Specially curated for maximum joy and safety.`}
            </p>

            <div className="pt-6 border-t border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row gap-4">
              <button className="flex-1 bg-brand-orange hover:bg-brand-gold text-white hover:text-black font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all">
                <ShoppingCart className="w-5 h-5" />
                Add to Cart
              </button>
            </div>
            
            <div className="flex items-center gap-2 text-sm text-green-500 font-bold mt-4">
              <ShieldCheck className="w-5 h-5" />
              100% Genuine Sivakasi Fireworks
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
