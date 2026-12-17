"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ChevronRight, CircleHelp, Gift, Minus, Plus, Tag, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useApp } from "../../context/AppProvider";
import { calculateCart, formatINR, getCoupon } from "../../utils/billing";
import PizzaFallback from "../three/PizzaFallback";

const configSummary = (config) => [config.size, `${config.crust} crust`, `${Object.keys(config.toppings || {}).length} toppings`].join(" · ");

export default function CartScreen() {
  const router = useRouter();
  const { state, updateCart, removeFromCart, clearCart, applyCoupon, removeCoupon, setBuilder } = useApp();
  const [couponCode, setCouponCode] = useState(state.coupon?.code || "");
  const [couponError, setCouponError] = useState("");
  const totals = calculateCart(state.cart, state.coupon);

  const changeQuantity = (item, amount) => updateCart(item.id, { quantity: Math.max(1, Math.min(9, (item.quantity || 1) + amount)) });
  const submitCoupon = (event) => {
    event.preventDefault();
    setCouponError("");
    const coupon = getCoupon(couponCode);
    if (!coupon) {
      setCouponError("Try PIZZA10, WELCOME50 or FREESHIP.");
      return;
    }
    const baseTotals = calculateCart(state.cart, null);
    if (baseTotals.subtotal < (coupon.minimum ?? 0)) {
      setCouponError(`This code needs a ${formatINR(coupon.minimum)} subtotal.`);
      return;
    }
    const result = applyCoupon(couponCode);
    if (!result.ok) setCouponError(result.message);
  };
  const editItem = (item) => {
    setBuilder(item.config);
    router.push("/");
  };

  if (!state.cart.length) return <div className="empty-page"><div className="empty-icon"><span>✦</span></div><div className="kicker"><span className="live-dot" /> YOUR CART</div><h1>Your cart is<br /><span>still warm.</span></h1><p>Build a pizza worth remembering, then come back here to check the bill.</p><div className="empty-actions"><Link href="/" className="primary-button">Build a pizza <ArrowRight size={16} /></Link><Link href="/menu" className="secondary-button">Browse menu</Link></div></div>;

  return <div className="cart-screen">
    <section className="page-hero cart-hero"><div><div className="kicker"><span className="live-dot" /> YOUR ORDER</div><h1>A little box of<br /><span>good decisions.</span></h1><p>{totals.items.length} customised pizza{totals.items.length > 1 ? "s" : ""} · {state.cart.reduce((sum, item) => sum + item.quantity, 0)} total item{state.cart.reduce((sum, item) => sum + item.quantity, 0) > 1 ? "s" : ""}</p></div><div className="cart-hero-note"><Gift size={18} /><span>Free delivery on<br /><strong>FREESHIP</strong></span></div></section>
    <div className="cart-layout"><section className="cart-items"><div className="cart-section-heading"><span>In your box</span><button onClick={clearCart}>Clear cart</button></div>{state.cart.map((item) => <article className="cart-item" key={item.id}><div className="cart-item-preview"><PizzaFallback config={item.config} compact /></div><div className="cart-item-info"><div className="cart-item-top"><div><span className="eyebrow">CUSTOM BAKE</span><h2>{item.config.name}</h2><p>{configSummary(item.config)}</p></div><button className="icon-button subtle" onClick={() => removeFromCart(item.id)} aria-label={`Remove ${item.config.name}`}><Trash2 size={16} /></button></div><div className="cart-item-bottom"><div className="quantity-control"><button onClick={() => changeQuantity(item, -1)} aria-label="Decrease quantity"><Minus size={14} /></button><strong>{item.quantity}</strong><button onClick={() => changeQuantity(item, 1)} aria-label="Increase quantity"><Plus size={14} /></button></div><button className="edit-link" onClick={() => editItem(item)}>Edit pizza <ChevronRight size={14} /></button><strong className="cart-line-price">{formatINR(totals.items.find((line) => line.id === item.id)?.lineTotal || 0)}</strong></div></div></article>)}</section>
      <aside className="bill-card"><div className="bill-card-head"><div><span className="eyebrow">THE FINE PRINT</span><h2>Bill preview</h2></div><span className="bill-chip">INR</span></div><div className="coupon-box"><form onSubmit={submitCoupon}><div className="coupon-input"><Tag size={15} /><input value={couponCode} onChange={(event) => setCouponCode(event.target.value.toUpperCase())} placeholder="Add a coupon" aria-label="Coupon code" /><button type="submit">Apply</button></div></form>{couponError ? <small className="coupon-error">{couponError}</small> : null}{state.coupon ? <div className="applied-coupon"><span><CheckMark /> {state.coupon.code} applied</span><button onClick={() => { removeCoupon(); setCouponCode(""); }}>Remove</button></div> : <div className="coupon-hints"><span>Try</span><button onClick={() => setCouponCode("PIZZA10")}>PIZZA10</button><button onClick={() => setCouponCode("FREESHIP")}>FREESHIP</button></div>}</div><div className="bill-lines"><div><span>Pizza subtotal</span><strong>{formatINR(totals.subtotal)}</strong></div><div><span>Packaging</span><strong>{formatINR(totals.packaging)}</strong></div><div><span>Delivery</span><strong className={!totals.delivery ? "free-text" : ""}>{totals.delivery ? formatINR(totals.delivery) : "FREE"}</strong></div>{totals.discount ? <div className="discount-line"><span>Discount</span><strong>-{formatINR(totals.discount)}</strong></div> : null}<div className="tax-note"><CircleHelp size={13} /> Tax is calculated as a 5% demonstration rate at checkout.</div></div><div className="bill-total"><span>Estimated total</span><strong>{formatINR(totals.total)}</strong></div><Link href="/checkout" className="primary-button wide-button">Continue to checkout <ArrowRight size={16} /></Link><p className="secure-note">◌ Demo checkout · no payment is taken</p></aside></div>
    <div className="builder-disclaimer"><CircleHelp size={13} /> You can still edit every ingredient before confirming your demonstration order.</div>
  </div>;
}

function CheckMark() {
  return <span className="tiny-check">✓</span>;
}
