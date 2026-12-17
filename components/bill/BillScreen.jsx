"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { ArrowRight, CalendarDays, ChevronRight, CircleHelp, Download, FileText, Printer, ReceiptText, Trash2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useApp } from "../../context/AppProvider";
import { formatINR } from "../../utils/billing";
import { downloadInvoicePdf } from "../../utils/invoice";

function BillDetail({ order }) {
  const { deleteOrder } = useApp();
  const [receipt, setReceipt] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const download = async () => {
    setDownloading(true);
    try { await downloadInvoicePdf(order); } finally { setDownloading(false); }
  };

  return <div className="bill-detail-screen">
    <div className="bill-detail-top"><Link href="/bill" className="back-link">← All bills</Link><div className="bill-detail-actions"><button className="secondary-button" onClick={() => window.print()}><Printer size={15} /> Print</button><button className="primary-button" onClick={download} disabled={downloading}><Download size={15} /> {downloading ? "Preparing…" : "Download PDF"}</button></div></div>
    <section className="invoice-wrap"><div className={`invoice-card ${receipt ? "thermal-invoice" : ""}`} id="printable-invoice">
      <div className="invoice-top"><div className="invoice-brand"><span className="brand-mark">P</span><div><strong>PizzaCraft</strong><small>3D PIZZA STUDIO</small></div></div><div className="invoice-label"><span>DEMO INVOICE</span><strong>{order.id}</strong></div></div>
      <div className="invoice-intro"><div><span className="eyebrow">THANK YOU, {order.customer?.name?.split(" ")[0] || "FRIEND"}</span><h1>Your bake is<br /><em>on its way.</em></h1></div><div className="invoice-status"><span className="status-dot" /> Order confirmed<small>Simulated status</small></div></div>
      <div className="invoice-meta"><div><span>Placed on</span><strong>{new Date(order.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</strong><small>{new Date(order.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</small></div><div><span>Order type</span><strong>{order.orderType === "delivery" ? "Home delivery" : order.orderType === "takeaway" ? "Takeaway" : "Dine-in"}</strong><small>{order.payment?.toUpperCase()} · demo payment</small></div><div><span>Contact</span><strong>{order.customer?.email || "PizzaCraft guest"}</strong><small>{order.customer?.phone || "No phone added"}</small></div></div>
      <div className="invoice-items"><div className="invoice-table-head"><span>YOUR PIZZAS</span><span>QTY</span><span>AMOUNT</span></div>{order.totals.items.map((item) => <div className="invoice-item" key={item.id}><div className="invoice-item-preview"><span>✦</span></div><div><strong>{item.config.name}</strong><small>{item.config.size} · {item.config.crust} crust · {Object.keys(item.config.toppings || {}).length} toppings</small></div><b>{item.quantity}</b><strong>{formatINR(item.lineTotal)}</strong></div>)}</div>
      <div className="invoice-bottom"><div className="invoice-thanks"><span>✦</span><p>Made for your kind of hungry.<br /><small>Every configuration is saved locally on this browser.</small></p></div><div className="invoice-totals"><div><span>Subtotal</span><strong>{formatINR(order.totals.subtotal)}</strong></div>{order.totals.discount ? <div className="discount-line"><span>Discount</span><strong>-{formatINR(order.totals.discount)}</strong></div> : null}<div><span>Packaging</span><strong>{formatINR(order.totals.packaging)}</strong></div><div><span>Delivery</span><strong>{order.totals.delivery ? formatINR(order.totals.delivery) : "FREE"}</strong></div><div><span>Demo tax <small>({Math.round(order.totals.taxRate * 100)}%)</small></span><strong>{formatINR(order.totals.tax)}</strong></div><div className="invoice-grand-total"><span>Total paid</span><strong>{formatINR(order.totals.total)}</strong></div></div></div>
      <div className="invoice-footer"><span>PizzaCraft 3D · Build it. Bake it. Enjoy it.</span><span>Illustrative invoice · no payment processed</span></div>
    </div></section>
    <div className="invoice-utility"><Link href={`/tracking/${order.id}`} className="text-button"><ReceiptText size={15} /> Track simulated bake</Link><button className="text-button" onClick={() => setReceipt((value) => !value)}><ReceiptText size={15} /> {receipt ? "Use A4 view" : "View thermal receipt"}</button><button className="text-button danger" onClick={() => { deleteOrder(order.id); window.location.href = "/bill"; }}><Trash2 size={15} /> Delete local bill</button><Link href="/" className="text-button">Create new order <ArrowRight size={15} /></Link></div>
    <div className="builder-disclaimer"><CircleHelp size={13} /> This invoice is generated from the saved order snapshot and is not a tax invoice.</div>
  </div>;
}

function BillList() {
  const { state, deleteOrder } = useApp();
  return <div className="bills-screen"><section className="page-hero bills-hero"><div><div className="kicker"><span className="live-dot" /> LOCAL ORDER HISTORY</div><h1>Every bake<br /><span>has a story.</span></h1><p>Your demonstration invoices live on this browser. Reopen, download or start again anytime.</p></div><div className="bills-stat"><ReceiptText size={19} /><strong>{state.orders.length.toString().padStart(2, "0")}</strong><span>saved<br />bills</span></div></section>{state.orders.length ? <section className="bill-list">{state.orders.map((order) => <article className="bill-list-item" key={order.id}><div className="bill-list-icon"><FileText size={19} /></div><div className="bill-list-info"><span className="eyebrow">{order.id}</span><h2>{order.totals.items.map((item) => item.config.name).join(" + ")}</h2><p><CalendarDays size={13} /> {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })} · {order.orderType} · <span className="status-text">Order confirmed</span></p></div><strong className="bill-list-total">{formatINR(order.totals.total)}</strong><div className="bill-list-actions"><Link href={`/bill?id=${order.id}`} aria-label={`Open ${order.id}`}><ChevronRight size={17} /></Link><button onClick={() => deleteOrder(order.id)} aria-label={`Delete ${order.id}`}><Trash2 size={15} /></button></div></article>)}</section> : <div className="empty-state bills-empty"><div className="empty-icon"><span>◌</span></div><h2>No local bills yet.</h2><p>Once you confirm a demo order, its invoice will appear here.</p><Link href="/" className="primary-button">Build your first pizza <ArrowRight size={16} /></Link></div>}<div className="builder-disclaimer"><CircleHelp size={13} /> Local history is stored only in this browser. No account or server database is involved.</div></div>;
}

function BillContent() {
  const searchParams = useSearchParams();
  const { state } = useApp();
  const orderId = searchParams.get("id");
  const order = orderId ? state.orders.find((item) => item.id === orderId) : null;
  if (!orderId) return <BillList />;
  if (!order) return <div className="empty-page small-empty"><div className="empty-icon"><span>?</span></div><h1>That bill<br /><span>has moved on.</span></h1><p>This local invoice is missing from the current browser history.</p><Link href="/bill" className="primary-button">View all bills <ArrowRight size={16} /></Link></div>;
  return <BillDetail order={order} />;
}

export default function BillScreen() {
  return <Suspense fallback={<div className="scene-loading page-loading"><div className="loading-orbit" /><span>Opening your bills…</span></div>}><BillContent /></Suspense>;
}
