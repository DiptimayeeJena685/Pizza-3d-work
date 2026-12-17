import Link from "next/link";
import { ArrowLeft, Mail, MessageCircle } from "lucide-react";

export default function ContactPage() {
  return <div className="simple-page contact-page"><Link href="/" className="back-link"><ArrowLeft size={15} /> Back to the kitchen</Link><div className="kicker"><span className="live-dot" /> SAY HELLO</div><h1>Tell us what<br /><span>you’d add.</span></h1><p className="simple-lede">This demo has no support backend, but the kitchen door is open. Use the links below for a frontend prototype handoff.</p><div className="contact-links"><a href="mailto:hello@pizzacraft.demo" className="contact-link"><span><Mail size={18} /></span><div><strong>hello@pizzacraft.demo</strong><small>General ideas &amp; feedback</small></div><span>↗</span></a><a href="mailto:build@pizzacraft.demo" className="contact-link"><span><MessageCircle size={18} /></span><div><strong>build@pizzacraft.demo</strong><small>Product &amp; prototype questions</small></div><span>↗</span></a></div></div>;
}
