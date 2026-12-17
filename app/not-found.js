import Link from "next/link";

export default function NotFound() {
  return <div className="empty-page small-empty"><div className="empty-icon"><span>404</span></div><div className="kicker"><span className="live-dot" /> OVEN DOOR CLOSED</div><h1>Nothing<br /><span>cooking here.</span></h1><p>That page wandered off for a snack. Let’s get you back to the builder.</p><Link href="/" className="primary-button">Back to the kitchen <span>↗</span></Link></div>;
}
