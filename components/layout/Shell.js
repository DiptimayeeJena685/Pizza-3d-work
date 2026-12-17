"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, Home, Menu as MenuIcon, Moon, Pizza, ReceiptText, ShoppingBag, Sun } from "lucide-react";
import { useApp } from "../../context/AppProvider";
import { getCartCount } from "../../utils/billing";

const navItems = [
  { href: "/", label: "Build", icon: Home },
  { href: "/menu", label: "Menu", icon: MenuIcon },
  { href: "/cart", label: "Cart", icon: ShoppingBag },
  { href: "/bill", label: "Bills", icon: ReceiptText },
];

export default function Shell({ children }) {
  const pathname = usePathname();
  const { state, setTheme, toast } = useApp();
  const cartCount = getCartCount(state.cart);

  return (
    <div className="app-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <header className="topbar">
        <Link href="/" className="brand" aria-label="PizzaCraft home">
          <span className="brand-mark"><Pizza size={19} strokeWidth={2.6} /></span>
          <span>
            <strong>PizzaCraft</strong>
            <em>3D</em>
          </span>
        </Link>
        <nav className="desktop-nav" aria-label="Primary navigation">
          {navItems.map(({ href, label }) => (
            <Link key={href} href={href} className={pathname === href ? "active" : ""}>
              {label}
              {href === "/cart" && cartCount > 0 ? <span className="nav-count">{cartCount}</span> : null}
            </Link>
          ))}
        </nav>
        <div className="topbar-actions">
          <span className="demo-pill"><span className="status-dot" /> Demo mode</span>
          <button className="icon-button" onClick={() => setTheme(state.theme === "dark" ? "light" : "dark")} aria-label="Toggle theme">
            {state.theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <Link href="/cart" className="cart-button" aria-label={`Cart with ${cartCount} items`}>
            <ShoppingBag size={17} />
            <span>{cartCount}</span>
          </Link>
        </div>
      </header>

      <main className="page-frame">{children}</main>

      <nav className="mobile-nav" aria-label="Mobile navigation">
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} className={pathname === href ? "active" : ""}>
            <span className="mobile-nav-icon"><Icon size={18} />{href === "/cart" && cartCount > 0 ? <span className="mobile-count">{cartCount}</span> : null}</span>
            <span>{label}</span>
          </Link>
        ))}
      </nav>

      {toast ? <div className={`toast toast-${toast.tone}`} role="status"><FileText size={16} />{toast.message}</div> : null}
    </div>
  );
}
