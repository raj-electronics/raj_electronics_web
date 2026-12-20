import type { ShopSettings } from '../types';

const shopDestination='Raj Electronics, near Swatik Lodge, Life Line Chauraha, Azamgarh 276001, Uttar Pradesh, India';

export function storeDirections(settings?:ShopSettings|null){
  const shopName=settings?.shop_name?.trim()||'Raj Electronics';
  const destination=shopDestination.replace(/^Raj Electronics/,shopName);
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
}
