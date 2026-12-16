"use client";

import { useEffect, useMemo, useState } from "react";

type Category = { id: string; name: string; slug: string; description?: string | null };
type Product = {
  id: string;
  sku: string;
  name: string;
  description?: string | null;
  variant?: string | null;
  packSizes: string[];
  unitType?: string | null;
  searchKeywords: string[];
  category: { id: string; name: string; slug: string };
};
type BasketItem = { product: Product; quantity: number; packSize: string; note: string };

export default function Home() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [catalogueLoading, setCatalogueLoading] = useState(true);
  const [catalogueError, setCatalogueError] = useState("");
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [basket, setBasket] = useState<BasketItem[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [mobile, setMobile] = useState("");
  const [fulfilment, setFulfilment] = useState("HOME_DELIVERY");
  const [showList, setShowList] = useState(false);
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/catalog", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("The store catalogue is being prepared. Please check back soon.");
        return response.json();
      })
      .then((data) => {
        if (cancelled) return;
        setCategories(data.categories ?? []);
        setProducts(data.products ?? []);
      })
      .catch((error: Error) => { if (!cancelled) setCatalogueError(error.message); })
      .finally(() => { if (!cancelled) setCatalogueLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const visibleProducts = useMemo(() => products.filter((product) => {
    const searchable = [product.name, product.category.name, product.description, product.variant, ...product.searchKeywords].filter(Boolean).join(" ").toLowerCase();
    return searchable.includes(search.toLowerCase()) && (activeCategory === "All" || product.category.id === activeCategory);
  }), [products, search, activeCategory]);

  const itemCount = basket.reduce((sum, item) => sum + item.quantity, 0);

  function addProduct(product: Product) {
    const packSize = product.packSizes[0] ?? "";
    setBasket((items) => {
      const existing = items.find((item) => item.product.id === product.id && item.packSize === packSize);
      if (existing) return items.map((item) => item === existing ? { ...item, quantity: Math.min(99, item.quantity + 1) } : item);
      return [...items, { product, packSize, quantity: 1, note: "" }];
    });
    setFormError("");
    setShowList(true);
  }

  function updateItem(productId: string, changes: Partial<BasketItem>, packSizeMatch?: string) {
    setBasket((items) => items.map((item) => item.product.id === productId && (packSizeMatch === undefined || item.packSize === packSizeMatch) ? { ...item, ...changes } : item));
  }

  async function submitList() {
    setFormError("");
    if (!basket.length) { setFormError("Add at least one product to your list."); return; }
    if (customerName.trim().length < 2) { setFormError("Please enter your name."); return; }
    if (!/^\d{10}$/.test(mobile)) { setFormError("Please enter a valid 10-digit mobile number."); return; }
    setSending(true);
    try {
      const response = await fetch("/api/shopping-lists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerMobile: mobile,
          fulfilment,
          items: basket.map((item) => ({
            productId: item.product.id,
            packSize: item.packSize,
            quantity: item.quantity,
            preferredBrandNote: item.note,
          })),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to submit your list.");
      if (!result.whatsappNumber) {
        setFormError("Your shopping list has been saved, but the store WhatsApp number has not been configured yet. Please contact the store directly.");
        return;
      }
      const lines = basket.map((item) => {
        const pack = item.packSize ? " (" + item.packSize + ")" : "";
        const note = item.note ? " | Preferred brand/note: " + item.note : "";
        return "• " + item.product.name + pack + " — " + item.quantity + note;
      });
      const message = [
        "USHA RETAIL — Shopping List",
        "List reference: " + result.orderId,
        "Name: " + customerName.trim(),
        "Mobile: " + mobile,
        "Fulfilment: " + (fulfilment === "HOME_DELIVERY" ? "Home delivery" : "Store pickup"),
        "",
        ...lines,
      ].join("\n");
      window.location.href = "https://wa.me/" + result.whatsappNumber + "?text=" + encodeURIComponent(message);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <main>
      <div className="topline">A better way to shop your everyday essentials</div>
      <header className="header">
        <a className="brand" href="#"><span className="brand-mark">U</span><span><strong>USHA RETAIL</strong><small>THE GROCERY STORE</small></span></a>
        <nav><a href="#categories">Categories</a><a href="#products">Shop groceries</a><a href="#how-it-works">How it works</a></nav>
        <button className="list-button" onClick={() => setShowList(true)}>My shopping list <span>{itemCount}</span></button>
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
          <div className="photo-placeholder"><span className="photo-icon">▧</span><strong>USHA RETAIL store photo</strong><small>Our real store aisle photograph will be added here later.</small></div>
          <div className="photo-caption">YOUR NEIGHBOURHOOD GROCERY STORE</div>
        </div>
      </section>

      <section className="trust-strip"><div><b>01</b><span>Carefully selected<br />grocery essentials</span></div><div><b>02</b><span>Simple, convenient<br />shopping list</span></div><div><b>03</b><span>Order directly<br />on WhatsApp</span></div></section>

      <section className="section" id="categories">
        <div className="section-heading"><div><span className="eyebrow">FIND WHAT YOU NEED</span><h2>Shop by category</h2></div><p>Everyday favourites and pantry essentials, all in one place.</p></div>
        {catalogueLoading ? <p className="empty-state">Loading the store catalogue…</p> : catalogueError ? <p className="empty-state">{catalogueError}</p> : categories.length === 0 ? <p className="empty-state">Our verified product catalogue is being prepared.</p> : <div className="category-grid">
          {categories.map((category, index) => <button key={category.id} className={activeCategory === category.id ? "category-tile selected" : "category-tile"} onClick={() => { setActiveCategory(category.id); document.getElementById("products")?.scrollIntoView({ behavior: "smooth" }); }}><span className="category-number">{String(index + 1).padStart(2, "0")}</span><strong>{category.name}</strong><span className="category-arrow">↗</span></button>)}
        </div>}
      </section>

      <section className="section products-section" id="products">
        <div className="section-heading"><div><span className="eyebrow">THE EVERYDAY EDIT</span><h2>Grocery essentials</h2></div><label className="search-box"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search groceries..." /></label></div>
        <div className="filter-row"><button className={activeCategory === "All" ? "filter active" : "filter"} onClick={() => setActiveCategory("All")}>All products</button>{categories.map((category) => <button key={category.id} className={activeCategory === category.id ? "filter active" : "filter"} onClick={() => setActiveCategory(category.id)}>{category.name}</button>)}</div>
        {catalogueLoading ? <p className="empty-state">Loading products…</p> : catalogueError ? <p className="empty-state">{catalogueError}</p> : <div className="product-grid">
          {visibleProducts.map((product) => <article className="product-card" key={product.id}><div className="product-image"><span>PURE VEGETARIAN</span><div className="product-illustration">✳</div></div><div className="product-info"><small>{product.category.name}</small><h3>{product.name}</h3><p>{product.variant || product.description || product.packSizes.join(" · ") || "Grocery essential"}</p><button onClick={() => addProduct(product)}>Add to list <span>＋</span></button></div></article>)}
        </div>}
        {!catalogueLoading && !catalogueError && visibleProducts.length === 0 && <p className="empty-state">{products.length ? "No products match your search. Try another name or category." : "Verified products will appear here once the catalogue is imported."}</p>}
        <p className="catalogue-note">Only products verified as pure vegetarian are shown. No prices or online payments.</p>
      </section>

      <section className="how-section" id="how-it-works"><span className="eyebrow">SIMPLE FROM START TO FINISH</span><h2>Your groceries, your way.</h2><div className="steps"><div><b>01</b><h3>Browse</h3><p>Find the groceries you need across our store categories.</p></div><div><b>02</b><h3>Make your list</h3><p>Choose quantities and add any preferred-brand notes.</p></div><div><b>03</b><h3>Send on WhatsApp</h3><p>Share your list and choose delivery or store pickup.</p></div></div></section>

      <footer><a className="brand" href="#"><span className="brand-mark">U</span><span><strong>USHA RETAIL</strong><small>THE GROCERY STORE</small></span></a><p>Thoughtfully selected vegetarian grocery essentials.</p><small>© {new Date().getFullYear()} USHA RETAIL. All rights reserved.</small></footer>

      {showList && <div className="drawer-backdrop" onClick={() => setShowList(false)}><aside className="drawer" onClick={(event) => event.stopPropagation()}>
        <div className="drawer-heading"><div><span className="eyebrow">YOUR SELECTION</span><h2>My shopping list</h2></div><button className="close-button" onClick={() => setShowList(false)}>×</button></div>
        {basket.length === 0 ? <p className="empty-state">Your list is empty. Add groceries to get started.</p> : <>
          <div className="basket-items">{basket.map((item) => <div className="basket-item" key={item.product.id + item.packSize}>
            <div className="basket-item-head"><div><strong>{item.product.name}</strong><small>{item.packSize || item.product.unitType || "Pack size to be confirmed"}</small></div><button className="remove-button" onClick={() => setBasket((items) => items.filter((entry) => entry !== item))}>Remove</button></div>
            {item.product.packSizes.length > 1 && <label className="pack-picker">Pack size<select value={item.packSize} onChange={(event) => updateItem(item.product.id, { packSize: event.target.value }, item.packSize)}>{item.product.packSizes.map((pack) => <option key={pack}>{pack}</option>)}</select></label>}
            <div className="quantity-control"><button onClick={() => updateItem(item.product.id, { quantity: Math.max(1, item.quantity - 1) }, item.packSize)}>−</button><span>{item.quantity}</span><button onClick={() => updateItem(item.product.id, { quantity: Math.min(99, item.quantity + 1) }, item.packSize)}>＋</button></div>
            <input className="note-input" value={item.note} onChange={(event) => updateItem(item.product.id, { note: event.target.value }, item.packSize)} placeholder="Preferred brand or product note (optional)" />
          </div>)}</div>
          <div className="customer-fields">
            <label>Your name<input value={customerName} onChange={(event) => setCustomerName(event.target.value)} placeholder="Enter your name" maxLength={80} /></label>
            <label>Mobile number<input value={mobile} onChange={(event) => setMobile(event.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="10-digit mobile number" inputMode="numeric" /></label>
            <label>How would you like to receive your order?<select value={fulfilment} onChange={(event) => setFulfilment(event.target.value)}><option value="HOME_DELIVERY">Home delivery</option><option value="STORE_PICKUP">Store pickup</option></select></label>
            {formError && <p className="form-error" role="alert">{formError}</p>}
            <button className="primary-button send-button" onClick={submitList} disabled={sending || !customerName.trim() || !/^\d{10}$/.test(mobile)}>{sending ? "Sending…" : "Send list on WhatsApp"} <span>→</span></button>
            <small className="privacy-note">No online payment. The store will contact you to confirm availability and arrangements.</small>
          </div>
        </>}
      </aside></div>}
    </main>
  );
}
