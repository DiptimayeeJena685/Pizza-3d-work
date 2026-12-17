"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, CircleHelp, LockKeyhole, MapPin, Phone, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useApp } from "../../context/AppProvider";
import { calculateCart, formatINR } from "../../utils/billing";
import PizzaFallback from "../three/PizzaFallback";

const initialForm = { name: "", phone: "", email: "", orderType: "delivery", address: "", table: "", payment: "upi" };

export default function CheckoutScreen() {
  const router = useRouter();
  const { state, placeOrder } = useApp();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const totals = calculateCart(state.cart, state.coupon, { orderType: form.orderType });

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));
  const validateStep = (currentStep) => {
    const nextErrors = {};
    if (currentStep === 1) {
      if (!form.name.trim()) nextErrors.name = "Add a name for the order.";
      if (!/^[0-9+\-\s()]{8,}$/.test(form.phone.trim())) nextErrors.phone = "Enter a valid demo phone number.";
      if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) nextErrors.email = "Enter a valid email address.";
    }
    if (currentStep === 2 && form.orderType === "delivery" && !form.address.trim()) nextErrors.address = "Add a delivery address.";
    if (currentStep === 2 && form.orderType === "dine-in" && !form.table.trim()) nextErrors.table = "Add a table number.";
    setErrors(nextErrors);
    return !Object.keys(nextErrors).length;
  };
  const nextStep = () => {
    if (validateStep(step)) setStep((value) => Math.min(3, value + 1));
  };
  const submit = (event) => {
    event.preventDefault();
    if (!validateStep(3)) return;
    const order = placeOrder({ name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim(), address: form.address.trim(), table: form.table.trim() }, form.orderType, form.payment);
    router.push(`/bill?id=${order.id}`);
  };

  if (!state.cart.length) return <div className="empty-page small-empty"><div className="empty-icon"><span>⌁</span></div><h1>Nothing to<br /><span>checkout yet.</span></h1><p>Your cart is empty. Add a pizza before opening the demo checkout.</p><Link href="/" className="primary-button">Build a pizza <ArrowRight size={16} /></Link></div>;

  return <div className="checkout-screen">
    <div className="checkout-top"><Link href="/cart" className="back-link"><ArrowLeft size={15} /> Back to cart</Link><span className="checkout-demo"><LockKeyhole size={14} /> Secure demo checkout</span></div>
    <section className="checkout-heading"><div><div className="kicker"><span className="live-dot" /> FINAL TOUCHES</div><h1>Make it yours,<br /><span>then make it real.</span></h1><p>This is a frontend demonstration. No payment details are processed or stored.</p></div><div className="checkout-steps">{[[1, "You"], [2, "Method"], [3, "Review"]].map(([id, label]) => <div key={id} className={`checkout-step ${step === id ? "active" : ""} ${step > id ? "complete" : ""}`}><span>{step > id ? <Check size={14} /> : id}</span><small>{label}</small></div>)}</div></section>
    <div className="checkout-layout"><form className="checkout-form" onSubmit={submit}>
      {step === 1 ? <section className="form-card"><div className="form-card-heading"><span className="form-icon"><UserRound size={17} /></span><div><span className="eyebrow">STEP 01</span><h2>Who are we baking for?</h2></div></div><div className="form-grid"><label className="field-label full">Name<input value={form.name} onChange={(event) => update("name", event.target.value)} placeholder="Your name" autoComplete="name" />{errors.name ? <small>{errors.name}</small> : null}</label><label className="field-label">Phone<input value={form.phone} onChange={(event) => update("phone", event.target.value)} placeholder="+91 98765 43210" autoComplete="tel" />{errors.phone ? <small>{errors.phone}</small> : null}</label><label className="field-label">Email<input value={form.email} onChange={(event) => update("email", event.target.value)} placeholder="you@example.com" autoComplete="email" />{errors.email ? <small>{errors.email}</small> : null}</label></div><div className="form-note"><CircleHelp size={14} /> Contact details stay in this browser&apos;s local demo order history only.</div></section> : null}
      {step === 2 ? <section className="form-card"><div className="form-card-heading"><span className="form-icon"><MapPin size={17} /></span><div><span className="eyebrow">STEP 02</span><h2>Where should it land?</h2></div></div><div className="order-type-grid">{[["delivery", "Home delivery", "To your front door"], ["takeaway", "Takeaway", "We'll pack it warm"], ["dine-in", "Dine-in", "Meet us at the table"]].map(([id, title, detail]) => <button type="button" key={id} className={`order-type ${form.orderType === id ? "selected" : ""}`} onClick={() => update("orderType", id)}><span className="order-radio">{form.orderType === id ? <Check size={13} /> : null}</span><strong>{title}</strong><small>{detail}</small></button>)}</div>{form.orderType === "delivery" ? <label className="field-label full">Delivery address<textarea value={form.address} onChange={(event) => update("address", event.target.value)} placeholder="Flat, street, city" rows={3} />{errors.address ? <small>{errors.address}</small> : null}</label> : null}{form.orderType === "dine-in" ? <label className="field-label full">Table number<input value={form.table} onChange={(event) => update("table", event.target.value)} placeholder="e.g. 12" />{errors.table ? <small>{errors.table}</small> : null}</label> : null}<div className="form-note"><CircleHelp size={14} /> Delivery, packaging and tax are illustrative demo charges.</div></section> : null}
      {step === 3 ? <section className="form-card"><div className="form-card-heading"><span className="form-icon"><Phone size={17} /></span><div><span className="eyebrow">STEP 03</span><h2>How would you like to pay?</h2></div></div><div className="payment-grid">{[["upi", "UPI", "A simple demo option"], ["card", "Card", "No card details needed"], ["cash", "Cash", "Pay at the counter"]].map(([id, title, detail]) => <button type="button" key={id} className={`payment-option ${form.payment === id ? "selected" : ""}`} onClick={() => update("payment", id)}><span className="payment-radio">{form.payment === id ? <Check size={13} /> : null}</span><strong>{title}</strong><small>{detail}</small></button>)}</div><div className="review-box"><div><span>Order for</span><strong>{form.name}</strong><small>{form.email}</small></div><div><span>Fulfilment</span><strong>{form.orderType === "delivery" ? "Home delivery" : form.orderType === "takeaway" ? "Takeaway" : `Dine-in · table ${form.table}`}</strong><small>{form.orderType === "delivery" ? form.address : "PizzaCraft demo kitchen"}</small></div><div><span>Payment</span><strong>{form.payment.toUpperCase()} · demo</strong><small>No payment will be processed</small></div></div><div className="demo-warning"><span>✦</span><p><strong>Demo mode</strong><br />This button creates a local order and invoice only. Never enter a real card number, CVV, UPI PIN or other sensitive payment credential here.</p></div></section> : null}
      <div className="form-actions">{step > 1 ? <button type="button" className="secondary-button" onClick={() => setStep((value) => value - 1)}><ArrowLeft size={15} /> Back</button> : <span />}{step < 3 ? <button type="button" className="primary-button" onClick={nextStep}>Continue <ArrowRight size={15} /></button> : <button type="submit" className="primary-button">Confirm demo order <ArrowRight size={15} /></button>}</div>
    </form><aside className="checkout-summary"><div className="checkout-summary-head"><span className="eyebrow">ORDER AT A GLANCE</span><span className="summary-count">{totals.items.length} item{totals.items.length > 1 ? "s" : ""}</span></div><div className="checkout-item-list">{totals.items.map((item) => <div className="checkout-item" key={item.id}><PizzaFallback config={item.config} compact /><div><strong>{item.config.name}</strong><small>{item.quantity} × {formatINR(item.unitTotal)}</small></div><b>{formatINR(item.lineTotal)}</b></div>)}</div><div className="bill-lines compact-lines"><div><span>Subtotal</span><strong>{formatINR(totals.subtotal)}</strong></div>{totals.discount ? <div className="discount-line"><span>Discount</span><strong>-{formatINR(totals.discount)}</strong></div> : null}<div><span>Packaging</span><strong>{formatINR(totals.packaging)}</strong></div><div><span>Delivery</span><strong className={!totals.delivery ? "free-text" : ""}>{totals.delivery ? formatINR(totals.delivery) : "FREE"}</strong></div><div><span>Demo tax <small>(5%)</small></span><strong>{formatINR(totals.tax)}</strong></div></div><div className="bill-total"><span>Total</span><strong>{formatINR(totals.total)}</strong></div></aside></div>
  </div>;
}
