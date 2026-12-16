"use client";

import { useMemo, useState } from "react";

const categories = [
  "Atta, Rice & Dal",
  "Oils & Ghee",
  "Spices & Masalas",
  "Snacks & Namkeen",
  "Biscuits & Bakery",
  "Dairy & Eggs",
  "Frozen & Chilled Foods",
  "Sweets & Desserts",
  "Beverages",
  "Pooja Needs",
];

const sampleProducts = [
  { id: 1, name: "Premium Toor Dal", category: "Atta, Rice & Dal", detail: "Dal & pulses", pack: "1 kg" },
  { id: 2, name: "Whole Wheat Atta", category: "Atta, Rice & Dal", detail: "Flour & grains", pack: "5 kg" },
  { id: 3, name: "Cold Pressed Groundnut Oil", category: "Oils & Ghee", detail: "Cooking oils", pack: "1 L" },
  { id: 4, name: "Traditional Sambar Powder", category: "Spices & Masalas", detail: "Spice blends", pack: "200 g" },
  { id: 5, name: "Roasted Chana", category: "Snacks & Namkeen", detail: "Healthy snacks", pack: "250 g" },
  { id: 6, name: "Assorted Butter Biscuits", category: "Biscuits & Bakery", detail: "Biscuits", pack: "Pack" },
];

type BasketItem = { id: number; name: string; pack: string; quantity: number; note: string };

export default function Home() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [basket, setBasket] = useState<BasketItem[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [mobile, setMobile] = useState("");
  const [fulfilment, setFulfilment] = useState("Home delivery");
  const [showList, setShowList] = useState(false);

  const visibleProducts = useMemo(() => sampleProducts.filter((product) => {
    const matchesSearch = (product.name + " " + product.category + " " + product.detail).toLowerCase().includes(search.toLowerCase());
    return matchesSearch && (activeCategory === "All" || product.category === activeCategory);
  }), [search, activeCategory]);

  function addProduct(product: (typeof sampleProducts)[number]) {
    setBasket((items) => {
      const existing = items.find((item) => item.id === product.id);
      if (existing) return items.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      return [...items, { ...product, quantity: 1, note: "" }];
    });
  }

  function updateItem(id: number, changes: Partial<BasketItem>) {
    setBasket((items) => items.map((item) => item.id === id ? { ...item, ...changes } : item));
  }

  function sendWhatsApp() {
    if (!basket.length || !customerName.trim() || !/^\d{10}$/.test(mobile)) return;
    const lines = basket.map((item) => `• ${item.name} — ${item.quantity} × ${item.pack}${item.note ? ` | Note: ${item.note}` : ""}`);
    const message = [
      "USHA RETAIL — Shopping List",
      `Name: ${customerName}`,
      `Mobile: ${mobile}`,
      `Fulfilment: ${fulfilment}`,
      "",
      ...lines,
    ].join("\n");
    window.open(`https://wa.me/919030273723?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  }

  return (
    <main>
      <div className="topline">A better way to shop your everyday essentials</div>
      <header className="header">
        <a className="brand" href="#"><span className="brand-mark">U</span><span><strong>USHA RETAIL</strong><small>THE GROCERY STORE</small></span></a>
        <nav><a href="#categories">Categories</a><a href="#products">Shop groceries</a><a href="#how-it-works">How it works</a></nav>
        <button className="list-button" onClick={() => setShowList(true)}>My shopping list <span>{basket.reduce((sum, item) => sum + item.quantity, 0)}</span></button>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">PURE VEGETARIAN • EVERYDAY ESSENTIALS</span>
          <h1>Good food.<br /><em>Thoughtfully</em> chosen.</h1>
          <p>Your everyday grocery shopping, made simple. Explore our carefully selected range of vegetarian essentials.</p>
          <a className="primary-button" href="#products">Explore groceries <span>→</span></a>
          <div className="hero-points"><span>✓ Pure vegetarian selection</span><span>✓ Easy WhatsApp ordering</span></div>
        </div>
        <div className="hero-photo">
          <div className="photo-placeholder"><span className="photo-icon">▧</span><strong>Your store photo goes here</strong><small>We’ll place your real aisle photograph here once you upload it.</small></div>
          <div className="photo-caption">YOUR NEIGHBOURHOOD GROCERY STORE</div>
        </div>
      </section>

      <section className="trust-strip"><div><b>01</b><span>Carefully selected<br />grocery essentials</span></div><div><b>02</b><span>Simple, convenient<br />shopping list</span></div><div><b>03</b><span>Order directly<br />on WhatsApp</span></div></section>

      <section className="section" id="categories">
        <div className="section-heading"><div><span className="eyebrow">FIND WHAT YOU NEED</span><h2>Shop by category</h2></div><p>Everyday favourites and pantry essentials, all in one place.</p></div>
        <div className="category-grid">{categories.map((category, index) => <button key={category} className={activeCategory === category ? "category-tile selected" : "category-tile"} onClick={() => { setActiveCategory(category); document.getElementById("products")?.scrollIntoView({ behavior: "smooth" }); }}><span className="category-number">{String(index + 1).padStart(2, "0")}</span><strong>{category}</strong><span className="category-arrow">↗</span></button>)}</div>
      </section>

      <section className="section products-section" id="products">
        <div className="section-heading"><div><span className="eyebrow">THE EVERYDAY EDIT</span><h2>Grocery essentials</h2></div><label className="search-box"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search groceries..." /></label></div>
        <div className="filter-row"><button className={activeCategory === "All" ? "filter active" : "filter"} onClick={() => setActiveCategory("All")}>All products</button>{categories.slice(0, 5).map((category) => <button key={category} className={activeCategory === category ? "filter active" : "filter"} onClick={() => setActiveCategory(category)}>{category}</button>)}</div>
        <div className="product-grid">{visibleProducts.map((product) => <article className="product-card" key={product.id}><div className="product-image"><span>GROCERY ESSENTIAL</span><div className="product-illustration">✳</div></div><div className="product-info"><small>{product.category}</small><h3>{product.name}</h3><p>{product.detail} · {product.pack}</p><button onClick={() => addProduct(product)}>Add to list <span>＋</span></button></div></article>)}</div>
        {!visibleProducts.length && <p className="empty-state">No products match your search. Try another name or category.</p>}
        <p className="catalogue-note">This is a design preview with sample products. The verified store catalogue will replace these samples before launch.</p>
      </section>

      <section className="how-section" id="how-it-works"><span className="eyebrow">SIMPLE FROM START TO FINISH</span><h2>Your groceries, your way.</h2><div className="steps"><div><b>01</b><h3>Browse</h3><p>Find the groceries you need across our store categories.</p></div><div><b>02</b><h3>Make your list</h3><p>Choose quantities and add any preferred-brand notes.</p></div><div><b>03</b><h3>Send on WhatsApp</h3><p>Share your list and choose delivery or store pickup.</p></div></div></section>

      <footer><a className="brand" href="#"><span className="brand-mark">U</span><span><strong>USHA RETAIL</strong><small>THE GROCERY STORE</small></span></a><p>Thoughtfully selected vegetarian grocery essentials.</p><small>© {new Date().getFullYear()} USHA RETAIL. All rights reserved.</small></footer>

      {showList && <div className="drawer-backdrop" onClick={() => setShowList(false)}><aside className="drawer" onClick={(event) => event.stopPropagation()}><div className="drawer-heading"><div><span className="eyebrow">YOUR SELECTION</span><h2>My shopping list</h2></div><button className="close-button" onClick={() => setShowList(false)}>×</button></div>{basket.length === 0 ? <p className="empty-state">Your list is empty. Add groceries to get started.</p> : <><div className="basket-items">{basket.map((item) => <div className="basket-item" key={item.id}><div className="basket-item-head"><div><strong>{item.name}</strong><small>{item.pack}</small></div><button className="remove-button" onClick={() => setBasket((items) => items.filter((entry) => entry.id !== item.id))}>Remove</button></div><div className="quantity-control"><button onClick={() => updateItem(item.id, { quantity: Math.max(1, item.quantity - 1) })}>−</button><span>{item.quantity}</span><button onClick={() => updateItem(item.id, { quantity: item.quantity + 1 })}>＋</button></div><input className="note-input" value={item.note} onChange={(event) => updateItem(item.id, { note: event.target.value })} placeholder="Preferred brand or product note (optional)" /></div>)}</div><div className="customer-fields"><label>Your name<input value={customerName} onChange={(event) => setCustomerName(event.target.value)} placeholder="Enter your name" /></label><label>Mobile number<input value={mobile} onChange={(event) => setMobile(event.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="10-digit mobile number" inputMode="numeric" /></label><label>How would you like to receive your order?<select value={fulfilment} onChange={(event) => setFulfilment(event.target.value)}><option>Home delivery</option><option>Store pickup</option></select></label><button className="primary-button send-button" onClick={sendWhatsApp} disabled={!customerName.trim() || !/^\d{10}$/.test(mobile)}>Send list on WhatsApp <span>→</span></button><small className="privacy-note">No online payment. The store will contact you to confirm availability and arrangements.</small></div></>}</aside></div>}
    </main>
  );
}
