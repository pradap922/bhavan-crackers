import { generateSEO } from '../../lib/seo';
import ClientPage from './ClientPage';

export const metadata = generateSEO({
  title: 'Refund Policy',
  description: 'Read our refund and cancellation policies. Learn about our terms for returns and refunds on crackers and fireworks.',
  canonicalUrl: '/refund-policy',
});

export default function Page(props: any) {
  return <ClientPage {...props} />;
}
