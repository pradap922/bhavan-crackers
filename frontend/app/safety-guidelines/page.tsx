import { generateSEO } from '../../lib/seo';
import ClientPage from './ClientPage';

export const metadata = generateSEO({
  title: 'Safety Guidelines',
  description: 'Important safety instructions and guidelines for handling and lighting fireworks safely.',
  canonicalUrl: '/safety-guidelines',
});

export default function Page(props: any) {
  return <ClientPage {...props} />;
}
