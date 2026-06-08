import { generateSEO } from '../../lib/seo';
import ClientPage from './ClientPage';

export const metadata = generateSEO({
  title: 'Terms and Conditions',
  description: 'Read our terms and conditions before purchasing premium fireworks from Sri Velan Crackers.',
  canonicalUrl: '/terms-and-conditions',
});

export default function Page(props: any) {
  return <ClientPage {...props} />;
}
