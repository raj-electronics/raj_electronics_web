import { createClient } from '@supabase/supabase-js';
const url=import.meta.env.VITE_SUPABASE_URL as string|undefined;
const key=import.meta.env.VITE_SUPABASE_ANON_KEY as string|undefined;
export const configured=Boolean(url&&key);
export const supabase=configured?createClient(url!,key!):null;
export function imageUrl(path:string|null){if(!path||!supabase)return '';return supabase.storage.from('product-images').getPublicUrl(path).data.publicUrl;}
