import type { ShopSettings } from '../types';

const fallbackAddress='Bypass Road, near Swatik Lodge, Bawali More, Civil Lines, Azamgarh, Uttar Pradesh 276001';

export function storeDirections(settings?:ShopSettings|null){
  const address=settings?.address?.trim();
  if(address)return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;
  if(settings?.google_maps_url)return settings.google_maps_url;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(fallbackAddress)}`;
}
