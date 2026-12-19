export type Category = { id:string; name:string; slug:string; description:string|null };
export type Product = { id:string; name:string; slug:string; description:string; category_id:string; image_path:string|null; image_alt:string|null; is_featured:boolean; is_published:boolean; availability_label:string|null; sort_order:number; categories?:Category|null };
export type ShopSettings = { id:string; shop_name:string; shop_description:string|null; about_text:string|null; logo_path:string|null; phone:string|null; whatsapp:string|null; address:string|null; google_maps_url:string|null };
