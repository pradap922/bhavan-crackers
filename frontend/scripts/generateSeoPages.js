const fs = require('fs');
const path = require('path');

const pages = [
  { slug: 'sivakasi-crackers-online', kw: 'Sivakasi Crackers Online', shortKw: 'Sivakasi Crackers', title: 'Sivakasi Crackers Online | Buy Premium Fireworks Direct from Factory' },
  { slug: 'buy-crackers-online', kw: 'Buy Crackers Online', shortKw: 'Buy Crackers', title: 'Buy Crackers Online | 100% Safe & Genuine Sivakasi Fireworks' },
  { slug: 'online-crackers-shop', kw: 'Online Crackers Shop', shortKw: 'Online Shop', title: 'Online Crackers Shop | Mega Discounts & Fast Home Delivery' },
  { slug: 'sivakasi-crackers-price-list-2026', kw: 'Sivakasi Crackers Price List 2026', shortKw: 'Price List 2026', title: 'Sivakasi Crackers Price List 2026 | Lowest Wholesale Rates' },
  { slug: 'diwali-crackers-online', kw: 'Diwali Crackers Online', shortKw: 'Diwali Crackers', title: 'Diwali Crackers Online | Exclusive Combos & Mega Offers' },
  { slug: 'wholesale-crackers-online', kw: 'Wholesale Crackers Online', shortKw: 'Wholesale Crackers', title: 'Wholesale Crackers Online | Direct Factory Prices for Bulk Orders' },
  { slug: 'premium-fireworks-online', kw: 'Premium Fireworks Online', shortKw: 'Premium Fireworks', title: 'Premium Fireworks Online | Best Sparklers, Rockets & Fountains' },
  { slug: 'online-crackers-home-delivery', kw: 'Online Crackers Home Delivery', shortKw: 'Home Delivery', title: 'Online Crackers Home Delivery | Fast & Secure Delivery Anywhere' },
  { slug: 'best-crackers-shop-in-sivakasi', kw: 'Best Crackers Shop in Sivakasi', shortKw: 'Best Crackers Shop', title: 'Best Crackers Shop in Sivakasi | Trusted & Verified Quality' },
  { slug: 'online-fireworks-store-india', kw: 'Online Fireworks Store India', shortKw: 'Fireworks Store India', title: 'Online Fireworks Store India | #1 Diwali Cracker Destination' }
];

const generateSEOContent = (page) => {
  const { slug, kw, shortKw, title } = page;
  
  // Create 1000+ words content using templated blocks
  const contentBlocks = `
    <section className="mb-12">
      <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-6">Introduction to ${kw}</h2>
      <p className="text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
        Welcome to the ultimate destination for <strong>${kw.toLowerCase()}</strong>. Diwali, the festival of lights, is incomplete without the joyous bursts and vibrant colors of high-quality fireworks. For decades, Sivakasi has been the epicenter of cracker manufacturing in India, providing millions with reasons to smile and celebrate. By choosing to explore our <strong>${shortKw.toLowerCase()}</strong> collection, you are guaranteeing an authentic, safe, and magnificent celebration for your family and friends. 
      </p>
      <p className="text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
        Our platform bridges the gap between traditional Sivakasi artistry and modern e-commerce convenience. We understand the anticipation that builds up before Diwali or any grand celebration. Therefore, we ensure that every cracker you purchase through our portal undergoes rigorous quality checks. Whether you are looking for kid-friendly sparklers or grand aerial shots, we have categorized our inventory to make your experience seamless and highly satisfactory. 
      </p>
      <p className="text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
        In today's fast-paced world, visiting crowded markets can be exhausting and time-consuming. That is precisely why our platform for <strong>${kw.toLowerCase()}</strong> was designed. You can comfortably browse through hundreds of items, watch preview videos, and select exactly what you need without leaving your living room. We prioritize transparency, providing you with real-time stock updates, detailed product descriptions, and clear pricing without hidden charges.
      </p>
    </section>

    <section className="mb-12">
      <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-6">Why Trust Us for ${shortKw}?</h2>
      <p className="text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
        When you search for <em>${kw.toLowerCase()}</em>, you might encounter numerous options, but our commitment to quality sets us apart. We directly source from certified, highly-regulated factories in Sivakasi. This direct-to-consumer model allows us to bypass middlemen, resulting in incredible savings that we directly pass on to you.
      </p>
      <ul className="list-disc pl-6 space-y-3 text-slate-600 dark:text-slate-300 mb-6">
        <li><strong>Uncompromising Quality:</strong> Every batch is tested for safety, low smoke emission, and vibrant output.</li>
        <li><strong>Competitive Pricing:</strong> Enjoy wholesale rates directly on retail orders. Check out our <Link href="/shop" className="text-brand-orange hover:underline">Complete Shop</Link> for daily discounts.</li>
        <li><strong>Wide Assortment:</strong> From traditional items to modern multi-shots, our catalog is vast and continually updated.</li>
        <li><strong>Secure Packaging:</strong> Fireworks require careful handling. We use specialized packaging to prevent moisture and physical damage during transit.</li>
        <li><strong>Customer Support:</strong> Our dedicated team is available to help you with your order, from selection to tracking your delivery.</li>
      </ul>
      <p className="text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
        Safety is our absolute priority. We advocate for responsible celebration. All our products clearly state their chemical composition, sound decibel levels, and safety perimeters. We believe that an informed customer makes the safest choices, which is why our <strong>${shortKw.toLowerCase()}</strong> platform provides detailed safety guidelines alongside every product.
      </p>
    </section>

    <section className="mb-12">
      <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-6">Our Vast Collection</h2>
      <p className="text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
        Browsing for <strong>${kw.toLowerCase()}</strong> should be an exciting journey. We have structured our inventory into intuitive categories. Let's explore what you can add to your cart:
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="bg-slate-50 dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">Ground Chakkars & Flower Pots</h3>
          <p className="text-slate-600 dark:text-slate-300 text-sm">Classic favorites for children and adults alike. These provide prolonged visual delight with minimal noise. Discover our <Link href="/shop?category=Flower%20Pots" className="text-brand-orange hover:underline">Flower Pots</Link>.</p>
        </div>
        <div className="bg-slate-50 dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">Aerial Night Sky Shots</h3>
          <p className="text-slate-600 dark:text-slate-300 text-sm">Light up the night sky with our premium multi-shots, ranging from 12-shots to grand 240-shots. Perfect for grand finales. View our <Link href="/shop?category=Night%20Sky" className="text-brand-orange hover:underline">Night Sky collection</Link>.</p>
        </div>
        <div className="bg-slate-50 dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">Sparklers & Pencils</h3>
          <p className="text-slate-600 dark:text-slate-300 text-sm">Safe and mesmerizing, our sparklers come in various sizes (7cm to 30cm) and colors (gold, red, green, mixed). Explore <Link href="/shop?category=Sparklers" className="text-brand-orange hover:underline">Sparklers</Link>.</p>
        </div>
        <div className="bg-slate-50 dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">Gift Boxes & Combos</h3>
          <p className="text-slate-600 dark:text-slate-300 text-sm">Don't want the hassle of picking individual items? Our curated gift boxes offer a perfect mix of all types of crackers at unbeatable prices. <Link href="/shop?category=Gift%20Boxes" className="text-brand-orange hover:underline">Shop Gift Boxes</Link>.</p>
        </div>
      </div>
      <p className="text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
        Beyond just the products, our <strong>${shortKw.toLowerCase()}</strong> ecosystem ensures you get the freshest stock. Fireworks degrade if stored poorly over long periods. By maintaining a lean, dynamic supply chain directly from Sivakasi, we guarantee that the chemical compositions in our products are fresh, ensuring a 100% burst rate and brilliant colors.
      </p>
    </section>

    <section className="mb-12">
      <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-6">The Legacy of Sivakasi Fireworks</h2>
      <p className="text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
        Understanding the history of Sivakasi adds a layer of appreciation when you buy <strong>${kw.toLowerCase()}</strong>. Sivakasi, located in Tamil Nadu, is globally renowned for its match and fireworks industries. The dry climate of the region makes it geographically ideal for manufacturing moisture-sensitive pyrotechnics.
      </p>
      <p className="text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
        Generations of artisans have perfected the craft of blending chemicals to create specific colors, patterns, and sounds. What was once a completely manual and labor-intensive process has now evolved. Modern Sivakasi factories, the ones we exclusively partner with, utilize advanced machinery to ensure consistent chemical mixing and safer working conditions. This blend of traditional expertise and modern safety standards is what makes our <strong>${shortKw.toLowerCase()}</strong> catalog exceptional.
      </p>
      <p className="text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
        By purchasing from our platform, you are also supporting the local economy of Sivakasi. We ensure fair trade practices with our manufacturers, contributing to the welfare of the skilled artisans who work year-round to make our festivals memorable.
      </p>
    </section>
    
    <section className="mb-12">
      <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-6">How to Safely Enjoy Your Fireworks</h2>
      <p className="text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
        When searching for <strong>${kw.toLowerCase()}</strong>, we want to ensure your joy is accompanied by safety. Please adhere to these critical guidelines:
      </p>
      <ol className="list-decimal pl-6 space-y-3 text-slate-600 dark:text-slate-300 mb-6">
        <li><strong>Open Spaces:</strong> Always ignite fireworks in an open, outdoor clearing away from buildings, dry leaves, and vehicles.</li>
        <li><strong>Adult Supervision:</strong> Never allow children to handle fireworks alone, including sparklers which burn at extremely high temperatures.</li>
        <li><strong>Water Nearby:</strong> Always keep a bucket of water or a hose nearby in case of emergencies or to safely dispose of used sparklers.</li>
        <li><strong>One at a Time:</strong> Light only one firework at a time and move back quickly to a safe distance.</li>
        <li><strong>Never Relight:</strong> If a firework fails to ignite (a "dud"), do not approach it or try to relight it. Wait 20 minutes, then soak it in water.</li>
      </ol>
      <p className="text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
        For a comprehensive list of safety protocols, please visit our <Link href="/safety-guidelines" className="text-brand-orange hover:underline">Safety Guidelines</Link> page. Your safety is integral to our <strong>${shortKw.toLowerCase()}</strong> service.
      </p>
    </section>

    <section className="mb-12 bg-orange-50 dark:bg-slate-800/50 p-8 rounded-2xl">
      <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-6">Frequently Asked Questions (FAQs)</h2>
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">1. How fast is the delivery for ${shortKw}?</h3>
          <p className="text-slate-600 dark:text-slate-300">We offer rapid dispatch directly from our Sivakasi warehouse. Depending on your location, delivery typically takes 3 to 7 working days. During peak festival seasons, we recommend ordering early to avoid transit delays.</p>
        </div>
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">2. Are there any hidden charges when I order ${kw.toLowerCase()}?</h3>
          <p className="text-slate-600 dark:text-slate-300">Absolutely not. Our pricing is highly transparent. The price you see at checkout, including clearly calculated shipping and applicable taxes, is exactly what you pay. There are no surprise fees.</p>
        </div>
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">3. Do you offer Cash on Delivery (COD)?</h3>
          <p className="text-slate-600 dark:text-slate-300">Currently, due to the nature of the goods and logistics partnerships, we primarily accept secure online prepaid payments. However, partial COD might be available in select pin codes. Please check during the checkout process.</p>
        </div>
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">4. Can I return my order if I'm not satisfied?</h3>
          <p className="text-slate-600 dark:text-slate-300">Due to safety and explosive regulations, we cannot accept returns once the products have been delivered. However, if you receive damaged items during transit, please contact our support team immediately with unboxing photos for a resolution.</p>
        </div>
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">5. Do you take bulk or wholesale orders?</h3>
          <p className="text-slate-600 dark:text-slate-300">Yes! If you are organizing a community event, corporate gifting, or wish to resell, we offer special wholesale pricing. Please contact our support team for bulk inquiries regarding our <strong>${shortKw.toLowerCase()}</strong> inventory.</p>
        </div>
      </div>
    </section>

    <section className="mb-12">
      <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-6">Conclusion</h2>
      <p className="text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
        Making the right choice for your celebrations doesn't have to be complicated. By trusting our platform for <strong>${kw.toLowerCase()}</strong>, you are securing premium quality, exceptional pricing, and reliable delivery. We pride ourselves on lighting up lives and bringing families together through the joy of spectacular fireworks.
      </p>
      <p className="text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
        Don't wait until the last minute. Stocks deplete rapidly as the festive season approaches. Browse our comprehensive <Link href="/shop" className="text-brand-orange font-bold hover:underline">catalog</Link>, pick your favorites, and get ready for a memorable, bright, and joyous celebration. Let our <strong>${shortKw.toLowerCase()}</strong> collection be the highlight of your night!
      </p>
    </section>
  `;

  return contentBlocks;
};

const generatePageFile = (page) => {
  const { slug, kw, title } = page;
  
  const content = `import React from 'react';
import Link from 'next/link';
import { Metadata } from 'next';
import { ChevronRight, Home } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

// Dynamic SEO Metadata
export const metadata: Metadata = {
  title: '${title}',
  description: 'Looking for ${kw}? Explore our massive selection of authentic Sivakasi crackers. Enjoy wholesale prices, secure packaging, and fast home delivery across India. Shop now!',
  keywords: '${kw}, Sivakasi Crackers, Buy Fireworks Online, Diwali Crackers, Wholesale Crackers, Crackers Home Delivery',
  openGraph: {
    title: '${title}',
    description: 'Looking for ${kw}? Explore our massive selection of authentic Sivakasi crackers. Enjoy wholesale prices, secure packaging, and fast home delivery across India.',
    url: 'https://velan-crackers.com/${slug}',
    siteName: 'Velan Crackers',
    images: [
      {
        url: 'https://velan-crackers.com/og-image.jpg',
        width: 1200,
        height: 630,
        alt: '${kw}',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  alternates: {
    canonical: 'https://velan-crackers.com/${slug}',
  },
};

export default function SeoPage() {
  // Structured Schema Markup
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: '${title}',
    description: 'Looking for ${kw}? Explore our massive selection of authentic Sivakasi crackers. Enjoy wholesale prices, secure packaging, and fast home delivery across India. Shop now!',
    url: 'https://velan-crackers.com/${slug}',
    publisher: {
      '@type': 'Organization',
      name: 'Velan Crackers',
      logo: {
        '@type': 'ImageObject',
        url: 'https://velan-crackers.com/logo.png'
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 font-sans transition-colors duration-300">
      {/* Inject Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      
      <Navbar />

      <main className="pt-32 pb-24 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        
        {/* Breadcrumbs */}
        <nav className="flex mb-8 text-sm text-slate-500 dark:text-slate-400" aria-label="Breadcrumb">
          <ol className="inline-flex items-center space-x-1 md:space-x-3">
            <li className="inline-flex items-center">
              <Link href="/" className="inline-flex items-center hover:text-brand-orange transition-colors">
                <Home className="w-4 h-4 mr-2" />
                Home
              </Link>
            </li>
            <li>
              <div className="flex items-center">
                <ChevronRight className="w-4 h-4 mx-1" />
                <span className="text-slate-800 dark:text-slate-200 font-medium">${kw}</span>
              </div>
            </li>
          </ol>
        </nav>

        {/* Hero Banner Header */}
        <div className="bg-gradient-to-r from-orange-600 to-amber-500 rounded-3xl p-8 md:p-12 mb-12 text-center text-white shadow-xl shadow-orange-500/20">
          <h1 className="text-4xl md:text-5xl font-black mb-4 tracking-tight drop-shadow-md">${title}</h1>
          <p className="text-lg md:text-xl font-medium text-orange-50 max-w-3xl mx-auto drop-shadow">
            Experience the magic of authentic Sivakasi fireworks delivered straight to your doorstep. Wholesale prices, premium quality, and 100% safe checkout.
          </p>
        </div>

        {/* SEO Content Body */}
        <article className="prose prose-slate dark:prose-invert max-w-none prose-headings:font-display prose-headings:font-bold prose-a:text-brand-orange prose-a:no-underline hover:prose-a:underline">
          ${generateSEOContent(page)}
        </article>

        {/* Call to Action */}
        <div className="mt-16 bg-slate-900 dark:bg-slate-800 rounded-3xl p-8 md:p-12 text-center shadow-2xl relative overflow-hidden group">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,100,0,0.2),transparent_70%)] opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
          <h3 className="text-3xl font-black text-white mb-6 relative z-10">Ready to Light Up Your Celebrations?</h3>
          <p className="text-slate-400 mb-8 max-w-2xl mx-auto relative z-10">
            Don't miss out on our limited-time festive discounts. Browse our extensive shop and secure your crackers before stocks run out!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center relative z-10">
            <Link href="/shop" className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold py-4 px-8 rounded-full shadow-lg shadow-orange-500/30 transform hover:-translate-y-1 transition-all duration-300">
              Explore Complete Shop
            </Link>
            <Link href="/shop?category=Gift%20Boxes" className="bg-white/10 hover:bg-white/20 text-white font-bold py-4 px-8 rounded-full border border-white/20 backdrop-blur-sm transition-all duration-300">
              View Gift Combos
            </Link>
          </div>
        </div>

      </main>

      <Footer />
    </div>
  );
}
`;

  return content;
};

// Generate all pages
const BASE_DIR = path.join(__dirname, '../app');

pages.forEach(page => {
  const pageDir = path.join(BASE_DIR, page.slug);
  if (!fs.existsSync(pageDir)) {
    fs.mkdirSync(pageDir, { recursive: true });
  }
  
  const filePath = path.join(pageDir, 'page.tsx');
  fs.writeFileSync(filePath, generatePageFile(page));
  console.log(`Generated SEO page: ${page.slug}`);
});
