import { supabase } from '../lib/supabase';
import type { Category, Product, ShopSettings } from '../types';
export async function getCategories(){if(!supabase)return [] as Category[];const {data,error}=await supabase.from('categories').select('id,name,slug,description').order('name');if(error)throw error;return data as Category[];}
export async function getProducts(admin=false){if(!supabase)return [] as Product[];let q=supabase.from('products').select('*,categories(id,name,slug,description)').order('sort_order').order('name');if(!admin)q=q.eq('is_published',true);const {data,error}=await q;if(error)throw error;return data as Product[];}
export async function getSettings(){if(!supabase)return null as ShopSettings|null;const {data,error}=await supabase.from('shop_settings').select('*').limit(1).maybeSingle();if(error)throw error;return data as ShopSettings|null;}
