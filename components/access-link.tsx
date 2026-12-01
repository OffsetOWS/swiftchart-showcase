import type { Product } from '@/config/products';
import { Icon } from './icon';

/** The link that opens a product. With no confirmed destination it shows an honest "coming soon" note instead. */
export function AccessLink({ product }: { product: Product }) {
  if (product.comingSoon) {
    return <p className="link-pending"><span className="pending-dot" />Coming soon with Pro</p>;
  }
  if (!product.destinationUrl) {
    return <p className="link-pending"><span className="pending-dot" />Coming to {product.platform} soon</p>;
  }
  return (
    <a className="link-arrow" href={product.destinationUrl} target="_blank" rel="noopener noreferrer">
      {product.accessLabel}<Icon name="arrow" size={16} />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
