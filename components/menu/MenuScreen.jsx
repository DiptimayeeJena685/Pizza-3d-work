"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpDown, Check, Heart, Search, SlidersHorizontal, Star } from "lucide-react";
import pizzas from "../../data/pizzas.json";
import { useApp } from "../../context/AppProvider";
import { configFromPizza, formatINR } from "../../utils/billing";
import PizzaFallback from "../three/PizzaFallback";

export default function MenuScreen() {
  const { addToCart } = useApp();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("popular");
  const [favorites, setFavorites] = useState([]);

  const visiblePizzas = useMemo(() => pizzas
    .filter((pizza) => filter === "all" || (filter === "veg" ? pizza.veg : !pizza.veg))
    .filter((pizza) => `${pizza.name} ${pizza.description}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => sort === "price" ? a.price - b.price : sort === "rating" ? b.rating - a.rating : b.popularity - a.popularity), [filter, query, sort]);

  const toggleFavorite = (id) => setFavorites((items) => items.includes(id) ? items.filter((item) => item !== id) : [...items, id]);
  const addPizza = (pizza) => addToCart(configFromPizza(pizza));

  return <div className="menu-screen">
    <section className="page-hero compact-hero"><div><div className="kicker"><span className="live-dot" /> THE PIZZACRAFT MENU</div><h1>Good ideas,<br /><span>made edible.</span></h1><p>Start with a classic or choose a canvas for your next signature bake.</p></div><div className="menu-hero-stat"><strong>16</strong><span>chef-curated<br />starting points</span></div></section>
    <section className="menu-toolbar"><div className="search-field"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by flavour, ingredient…" aria-label="Search pizzas" /></div><div className="filter-tabs" role="tablist" aria-label="Menu filters">{[["all", "All pizzas"], ["veg", "Vegetarian"], ["nonveg", "Non-veg"]].map(([id, label]) => <button key={id} className={filter === id ? "active" : ""} onClick={() => setFilter(id)}>{id === "veg" ? <span className="veg-mark" /> : id === "nonveg" ? <span className="nonveg-mark" /> : null}{label}</button>)}</div><label className="sort-select"><ArrowUpDown size={15} /><select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort pizzas"><option value="popular">Most loved</option><option value="rating">Top rated</option><option value="price">Price: low to high</option></select></label></section>
    <div className="menu-result-line"><span>{visiblePizzas.length} pizzas to explore</span><span>All prices start at medium size</span></div>
    <section className="pizza-grid">{visiblePizzas.map((pizza, index) => <article key={pizza.id} className={`pizza-card ${index === 0 ? "featured-card" : ""}`}>
      <div className="pizza-card-visual" style={{ "--card-accent": pizza.accent }}><div className="card-badge">{index === 0 ? "Chef's pick" : pizza.veg ? "Veg" : "Grill"}</div><button className={`favorite-button ${favorites.includes(pizza.id) ? "selected" : ""}`} onClick={() => toggleFavorite(pizza.id)} aria-label={`Favourite ${pizza.name}`}><Heart size={17} fill={favorites.includes(pizza.id) ? "currentColor" : "none"} /></button><PizzaFallback config={configFromPizza(pizza)} compact /><div className="visual-glow" /></div>
      <div className="pizza-card-body"><div className="pizza-card-meta"><span className={pizza.veg ? "veg-tag" : "nonveg-tag"}>{pizza.veg ? "VEG" : "NON-VEG"}</span><span><Star size={13} fill="currentColor" /> {pizza.rating.toFixed(1)}</span></div><h2>{pizza.name}</h2><p>{pizza.description}</p><div className="card-bottom"><div><small>from</small><strong>{formatINR(pizza.price * 100)}</strong></div><div className="card-actions"><Link href={`/?preset=${pizza.slug}`} className="text-button">Customize</Link><button className="round-add" onClick={() => addPizza(pizza)} aria-label={`Add ${pizza.name} to cart`}><Check size={17} /></button></div></div></div>
    </article>)}</section>
    {!visiblePizzas.length ? <div className="empty-state"><span>⌕</span><h2>No pizza matched that search.</h2><p>Try a different ingredient or clear the filters.</p><button className="secondary-button" onClick={() => { setQuery(""); setFilter("all"); }}>Clear filters</button></div> : null}
    <div className="builder-cta"><div><span className="eyebrow">Nothing quite right?</span><h2>Make your own<br /><em>signature bake.</em></h2></div><Link href="/" className="primary-button">Open 3D builder <span>↗</span></Link></div>
    <div className="builder-disclaimer"><SlidersHorizontal size={13} /> Menu items are fictional demo products. Customize any base in the 3D builder.</div>
  </div>;
}
