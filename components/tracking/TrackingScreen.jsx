"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, CircleHelp, Clock3, Flame, MapPin, Pizza, Sparkles } from "lucide-react";
import { useParams } from "next/navigation";
import { useApp } from "../../context/AppProvider";

const stages = [
  ["Order confirmed", "We have your bake in the oven queue.", Check],
  ["Preparing ingredients", "Fresh toppings are getting their moment.", Sparkles],
  ["Pizza being assembled", "Layers are landing exactly where you placed them.", Pizza],
  ["Pizza baking", "The crust is turning golden and fragrant.", Flame],
  ["Ready to collect", "Almost time to enjoy every last bite.", MapPin],
];

export default function TrackingScreen() {
  const params = useParams();
  const { state } = useApp();
  const order = state.orders.find((item) => item.id === params?.id);
  const [active, setActive] = useState(1);
  useEffect(() => {
    const timer = window.setInterval(() => setActive((value) => Math.min(stages.length - 1, value + 1)), 6500);
    return () => window.clearInterval(timer);
  }, []);
  const eta = useMemo(() => `${Math.max(2, (stages.length - active) * 4)}–${Math.max(5, (stages.length - active) * 6)} min`, [active]);

  if (!order) return <div className="empty-page small-empty"><div className="empty-icon"><span>?</span></div><h1>No bake<br /><span>on this route.</span></h1><p>Tracking is available for orders saved in this browser.</p><Link href="/bill" className="primary-button">View bills <ArrowRight size={16} /></Link></div>;
  return <div className="tracking-screen"><Link href={`/bill?id=${order.id}`} className="back-link"><ArrowLeft size={15} /> Back to invoice</Link><section className="tracking-hero"><div><div className="kicker"><span className="live-dot" /> SIMULATED LIVE TRACKING</div><h1>Your pizza is<br /><span>in good hands.</span></h1><p>We’re moving your demo order through a warm, imaginary kitchen. No real delivery has been scheduled.</p></div><div className="eta-card"><Clock3 size={18} /><span>Estimated ready</span><strong>{eta}</strong></div></section><div className="tracking-layout"><section className="tracking-card"><div className="tracking-card-top"><div><span className="eyebrow">ORDER {order.id}</span><h2>{order.totals.items.map((item) => item.config.name).join(" + ")}</h2></div><span className="sim-chip">SIMULATED</span></div><div className="timeline">{stages.map(([title, detail, Icon], index) => <div key={title} className={`timeline-item ${index < active ? "complete" : ""} ${index === active ? "current" : ""}`}><div className="timeline-marker">{index < active ? <Check size={14} /> : <Icon size={14} />}</div><div><strong>{title}</strong><small>{detail}</small></div>{index < stages.length - 1 ? <span className="timeline-line" /> : null}</div>)}</div></section><aside className="tracking-side"><div className="tracking-orb"><div className="orb-pizza"><Pizza size={42} /></div><span className="orb-ring orb-ring-one" /><span className="orb-ring orb-ring-two" /></div><h2>{stages[active][0]}</h2><p>{stages[active][1]}</p><div className="tracking-side-note"><CircleHelp size={14} /> This progress is simulated for the prototype.</div><Link href={`/bill?id=${order.id}`} className="secondary-button">Open invoice <ArrowRight size={15} /></Link></aside></div></div>;
}
