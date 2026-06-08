import { generateSEO } from '../../lib/seo';
import ClientPage from './ClientPage';

export const metadata = generateSEO({
  title: 'Shipping Policy',
  description: 'Details about our secure, compliant, and fast shipping process across India for all fireworks and crackers.',
  canonicalUrl: '/shipping-policy',
});

export default function Page(props: any) {
  return <ClientPage {...props} />;
}
