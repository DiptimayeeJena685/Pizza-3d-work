import Link from "next/link";
import { ArrowRight, Heart, Sparkles } from "lucide-react";

export default function AboutPage() {
  return <div className="simple-page"><div className="kicker"><span className="live-dot" /> THE IDEA</div><h1>Good food starts<br /><span>with a little play.</span></h1><p className="simple-lede">PizzaCraft 3D is a small, browser-native experiment in making customization feel as tactile as the food itself.</p><div className="about-grid"><div className="about-card"><Sparkles size={20} /><h2>Procedural by nature.</h2><p>Every pizza is assembled from lightweight Three.js geometry, so the builder stays fast, local and delightfully editable.</p></div><div className="about-card"><Heart size={20} /><h2>Designed for delight.</h2><p>Warm surfaces, clear decisions and restrained motion keep the interface playful without hiding the important parts: your pizza and its bill.</p></div></div><Link href="/" className="primary-button">Build something delicious <ArrowRight size={16} /></Link></div>;
}
