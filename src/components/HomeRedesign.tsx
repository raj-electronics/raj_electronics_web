import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CircuitBoard, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getCategories, getProducts, getSettings } from '../services/catalogue';
import { imageUrl } from '../lib/supabase';
import { storeDirections } from '../lib/storeDirections';
import type { Category, Product, ShopSettings } from '../types';

export function HomeRedesign(){
  const [items,setItems]=useState<Product[]>([]);
  const [categories,setCategories]=useState<Category[]>([]);
  const [settings,setSettings]=useState<ShopSettings|null>(null);
  const [category,setCategory]=useState('all');
  const [search,setSearch]=useState('');
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState(false);

  useEffect(()=>{
    Promise.all([getProducts(),getCategories(),getSettings()])
      .then(([products,groups,shop])=>{setItems(products);setCategories(groups);setSettings(shop)})
      .catch(()=>setError(true))
      .finally(()=>setLoading(false));
  },[]);

  const visible=useMemo(()=>items.filter(item=>(category==='all'||item.category_id===category)&&`${item.name} ${item.description}`.toLowerCase().includes(search.toLowerCase())),[items,category,search]);

  return <main>
    <section className="home-hero"><div className="container home-hero-inner">
      <div className="home-hero-copy"><span className="home-kicker"><i/> RAJ ELECTRONICS · AZAMGARH</span>
        <h1 className="home-brand-title">RAJ<br/>ELECTRONICS</h1>
        <h2 className="home-hero-tagline">Electronics for every idea,<br/><em>right here.</em></h2>
        <p>Explore components, devices and everyday accessories from your neighbourhood electronics store.</p>
        <div className="home-hero-actions"><a className="button button-primary" href="#collection">Browse products <ArrowRight size={16}/></a><a className="button button-quiet" href={storeDirections(settings)} target="_blank" rel="noreferrer">Visit our store</a></div>
        <div className="home-local-note"><span>आपका भरोसेमंद इलेक्ट्रॉनिक्स स्टोर</span><i/> Local service · Helpful advice · In-store enquiries</div>
      </div>
      <div className="home-hero-panel"><span className="hero-panel-mark"><CircuitBoard size={35}/></span><span className="eyebrow">YOUR LOCAL ELECTRONICS STORE</span><strong>Good products.<br/>People you can ask.</strong><span className="hero-panel-rule"/><small>{settings?.address||'Azamgarh, Uttar Pradesh'}</small></div>
    </div></section>

    <section className="home-catalogue" id="collection"><div className="container">
      <div className="home-section-heading"><div><span className="eyebrow">BROWSE THE STORE</span><h2>Products and components</h2><p>Explore our catalogue. Contact the shop to confirm availability.</p></div><span className="home-product-count">{items.length} {items.length===1?'item':'items'}</span></div>
      <div className="home-catalogue-tools"><div className="home-category-list"><button className={category==='all'?'home-category active':'home-category'} onClick={()=>setCategory('all')}>All products</button>{categories.map(group=><button key={group.id} className={category===group.id?'home-category active':'home-category'} onClick={()=>setCategory(group.id)}>{group.name}</button>)}</div><label className="home-search"><Search size={17}/><input value={search} onChange={event=>setSearch(event.target.value)} placeholder="Search products" aria-label="Search products"/></label></div>
      {loading?<div className="home-empty">Loading products…</div>:error?<div className="home-empty"><h3>Catalogue is unavailable right now</h3><p>Please try again soon or contact the store.</p></div>:visible.length?<div className="product-grid home-product-grid">{visible.map(product=>{const image=imageUrl(product.image_path);return <article className="product-card home-item-card" key={product.id}><Link className="home-item-image" to="/products" aria-label={`View ${product.name}`}>{image?<img src={image} alt={product.image_alt||product.name}/>:<span className="table-product-placeholder"><CircuitBoard size={28}/></span>}</Link><div className="product-info"><span className="eyebrow">{product.categories?.name||'Raj Electronics'}</span><h3 className="product-title">{product.name}</h3><p>{product.description}</p><Link className="text-link" to="/contact">Ask us about this item <ArrowRight size={14}/></Link></div></article>})}</div>:<div className="home-empty"><h3>{items.length?'No products match your search':'Products are being added to our catalogue'}</h3><p>{items.length?'Try another category or search term.':'Please contact the store for current availability.'}</p>{(category!=='all'||search)&&<button className="text-link" onClick={()=>{setCategory('all');setSearch('')}}>Clear filters</button>}</div>}
    </div></section>

    <section className="home-about"><div className="container home-about-inner"><div><span className="eyebrow">ABOUT RAJ ELECTRONICS</span><h2>A local shop for your electronics needs.</h2><p>{settings?.about_text||settings?.shop_description||'Browse components, electronics and useful accessories from Raj Electronics. Visit our store or contact us for product details and availability.'}</p></div><div id="home-contact" className="home-contact-box"><span className="eyebrow">VISIT OR CONTACT US</span><strong>{settings?.shop_name||'Raj Electronics'}</strong><p>{settings?.address||'Visit our store in Azamgarh for product information.'}</p>{settings?.phone&&<a href={`tel:${settings.phone}`}>{settings.phone}</a>}{settings?.google_maps_url&&<a className="text-link" href={settings.google_maps_url} target="_blank" rel="noreferrer">Get directions <ArrowRight size={14}/></a>}</div></div></section>
  </main>;
}
