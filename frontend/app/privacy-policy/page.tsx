import { generateSEO } from '../../lib/seo';
import ClientPage from './ClientPage';

export const metadata = generateSEO({
  title: 'Privacy Policy',
  description: 'Read the privacy policy of Sri Velan Crackers. Learn how we handle your data, ensure secure transactions, and protect your personal information.',
  canonicalUrl: '/privacy-policy',
});

export default function Page(props: any) {
  return <ClientPage {...props} />;
}
