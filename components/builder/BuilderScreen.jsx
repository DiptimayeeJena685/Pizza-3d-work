"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, ChevronRight, CircleHelp, Expand, Eye, Layers3, Minus, Plus, Rotate3D, Save, Sparkles, Trash2, ZoomIn, ZoomOut } from "lucide-react";
import ingredients from "../../data/ingredients.json";
import pizzas from "../../data/pizzas.json";
import { useApp } from "../../context/AppProvider";
import { calculateConfig, CHEESE_OPTIONS, CRUST_OPTIONS, formatINR, SAUCE_OPTIONS, SIZE_OPTIONS } from "../../utils/billing";
import PizzaCanvas from "../three/PizzaCanvas";

const ingredientGroups = [
  { id: "veg", label: "Garden", description: "Fresh from the market" },
  { id: "nonveg", label: "Grill", description: "Smoky favourites" },
];

function Choice({ selected, onClick, children, className = "" }) {
  return <button type="button" className={`choice ${selected ? "selected" : ""} ${className}`} onClick={onClick} aria-pressed={selected}>{children}{selected ? <Check size={15} className="choice-check" /> : null}</button>;
}

function SectionTitle({ eyebrow, title, hint }) {
  return <div className="section-title"><div><span className="eyebrow">{eyebrow}</span><h3>{title}</h3></div>{hint ? <span className="section-hint">{hint}</span> : null}</div>;
}

export default function BuilderScreen() {
  const { state, setBuilder, resetBuilder, addToCart, saveCreation, notify } = useApp();
  const config = state.builder;
  const [activeGroup, setActiveGroup] = useState("veg");
  const [view, setView] = useState("perspective");
  const [zoom, setZoom] = useState(0);
  const [resetToken, setResetToken] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [layersExpanded, setLayersExpanded] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [activeMobileSection, setActiveMobileSection] = useState("base");
  const [presetLoaded, setPresetLoaded] = useState(false);
  const price = useMemo(() => calculateConfig(config), [config]);

  useEffect(() => {
    if (presetLoaded || typeof window === "undefined") return;
    const preset = new URLSearchParams(window.location.search).get("preset");
    if (preset) {
      const pizza = pizzas.find((item) => item.slug === preset);
      if (pizza) setBuilder({ ...config, name: pizza.name, sauce: pizza.sauce, cheese: pizza.cheese, toppings: Object.fromEntries(pizza.toppings.map((id) => [id, "whole"])) });
    }
    setPresetLoaded(true);
  }, [config, presetLoaded, setBuilder]);

  const patchConfig = (patch) => setBuilder({ ...config, ...patch });

  const toggleTopping = (id) => {
    const toppings = { ...(config.toppings || {}) };
    if (toppings[id]) delete toppings[id];
    else toppings[id] = "whole";
    setBuilder({ ...config, toppings });
  };

  const setCoverage = (id, coverage) => setBuilder({ ...config, toppings: { ...config.toppings, [id]: coverage } });

  const openFullscreen = async () => {
    const node = document.querySelector(".scene-stage");
    if (!document.fullscreenElement && node?.requestFullscreen) {
      await node.requestFullscreen();
      setFullscreen(true);
    } else if (document.exitFullscreen) {
      await document.exitFullscreen();
      setFullscreen(false);
    }
  };

  const filteredIngredients = ingredients.filter((item) => item.type === activeGroup);
  const selectedItems = Object.entries(config.toppings || {}).map(([id, coverage]) => ({ ...ingredients.find((item) => item.id === id), coverage })).filter((item) => item.id);

  const addCurrent = () => addToCart(config, config.quantity || 1);
  const loadPizza = (pizza) => {
    setBuilder({ ...config, name: pizza.name, sauce: pizza.sauce, cheese: pizza.cheese, toppings: Object.fromEntries(pizza.toppings.map((id) => [id, "whole"])) });
    notify(`${pizza.name} loaded`);
  };

  return <div className="builder-screen">
    <section className="builder-intro">
      <div>
        <div className="kicker"><span className="live-dot" /> 3D PIZZA STUDIO <span className="kicker-line" /> FRESHLY CONFIGURED</div>
        <h1>Your pizza.<br /><span>Your rules.</span></h1>
        <p>Layer your perfect slice in real time. Every tap changes the bake, the look, and the bill.</p>
      </div>
      <div className="intro-side-note"><Sparkles size={16} /><span>Procedurally crafted<br /><strong>with love &amp; light</strong></span></div>
    </section>

    <section className="builder-workspace">
      <div className="mobile-builder-tabs" role="tablist" aria-label="Builder controls">
        {["base", "toppings", "summary"].map((tab) => <button key={tab} className={activeMobileSection === tab ? "active" : ""} onClick={() => setActiveMobileSection(tab)}>{tab}</button>)}
      </div>

      <aside className={`builder-panel controls-panel mobile-section-${activeMobileSection === "base" ? "show" : "hide-on-mobile"}`}>
        <SectionTitle eyebrow="01 / foundation" title="Start with a base" hint="Your canvas" />
        <div className="control-block">
          <label className="control-label">Pizza size <span>Pick your appetite</span></label>
          <div className="size-grid">
            {SIZE_OPTIONS.map((option) => <Choice key={option.id} selected={config.size === option.id} onClick={() => patchConfig({ size: option.id })} className="size-choice"><span className="size-name">{option.name}</span><span className="size-detail">{option.detail}</span><small>{formatINR(option.price * 100)}</small></Choice>)}
          </div>
        </div>
        <div className="control-block">
          <label className="control-label">Crust <span>What’s your edge?</span></label>
          <div className="stack-choices">{CRUST_OPTIONS.map((option) => <Choice key={option.id} selected={config.crust === option.id} onClick={() => patchConfig({ crust: option.id })}><span className="choice-leading crust-icon">{option.id === "thin" ? "⌁" : option.id === "thick" ? "◒" : option.id === "cheese-burst" ? "✦" : option.id === "stuffed" ? "◉" : "○"}</span><span><strong>{option.name}</strong><small>{option.detail}</small></span><b>{option.price ? `+${formatINR(option.price * 100)}` : "Free"}</b></Choice>)}</div>
        </div>
        <div className="control-block compact-block">
          <label className="control-label">Sauce <span>Set the mood</span></label>
          <div className="pill-grid">{SAUCE_OPTIONS.map((option) => <Choice key={option.id} selected={config.sauce === option.id} onClick={() => patchConfig({ sauce: option.id })}><span className="sauce-swatch" style={{ background: option.color }} />{option.short}</Choice>)}</div>
        </div>
        <div className="control-block compact-block">
          <label className="control-label">Cheese <span>Make it melt</span></label>
          <div className="pill-grid">{CHEESE_OPTIONS.map((option) => <Choice key={option.id} selected={config.cheese === option.id} onClick={() => patchConfig({ cheese: option.id })}><span className="cheese-swatch" style={{ background: option.color }} />{option.short}</Choice>)}</div>
        </div>
        <button type="button" className="mobile-only mobile-next" onClick={() => setActiveMobileSection("toppings")}><span>Next · add toppings</span><ChevronRight size={16} /></button>
      </aside>

      <div className="scene-column">
        <div className="scene-stage" data-fullscreen={fullscreen}>
          <div className="scene-topline"><span className="scene-badge"><span className="status-dot" /> Live preview</span><span className="scene-hint"><Rotate3D size={14} /> Drag to rotate</span></div>
          <PizzaCanvas config={config} autoRotate={autoRotate} view={view} zoom={zoom} resetToken={resetToken} layersExpanded={layersExpanded} />
          <div className="scene-title"><span>{config.name}</span><small>{SIZE_OPTIONS.find((item) => item.id === config.size)?.detail} · {CRUST_OPTIONS.find((item) => item.id === config.crust)?.name} crust</small></div>
          <div className="scene-controls">
            <div className="control-cluster"><button className={view === "top" ? "active" : ""} onClick={() => setView("top")}><Eye size={14} />Top</button><button className={view === "perspective" ? "active" : ""} onClick={() => setView("perspective")}><Rotate3D size={14} />3D</button></div>
            <div className="control-cluster icon-cluster"><button onClick={() => setZoom((value) => Math.min(3, value + 1))} aria-label="Zoom in"><ZoomIn size={15} /></button><button onClick={() => setZoom((value) => Math.max(-2, value - 1))} aria-label="Zoom out"><ZoomOut size={15} /></button><button onClick={() => setResetToken((value) => value + 1)} aria-label="Reset camera">↺</button><button onClick={openFullscreen} aria-label="Fullscreen"><Expand size={15} /></button></div>
          </div>
          <div className="scene-bottom-controls"><button className={`toggle-button ${autoRotate ? "on" : ""}`} onClick={() => setAutoRotate((value) => !value)}><span className="toggle-knob" />Auto rotate</button><button className={`layer-button ${layersExpanded ? "active" : ""}`} onClick={() => setLayersExpanded((value) => !value)}><Layers3 size={14} />{layersExpanded ? "Stack layers" : "Expand layers"}</button></div>
        </div>
        <div className="scene-caption"><span><span className="caption-dot" /> No two bakes look exactly alike</span><span>Drag · pinch · explore</span></div>
      </div>

      <aside className={`builder-panel topping-panel mobile-section-${activeMobileSection === "toppings" ? "show" : "hide-on-mobile"}`}>
        <SectionTitle eyebrow="02 / flavour" title="Make it yours" hint={`${selectedItems.length} selected`} />
        <div className="ingredient-tabs">{ingredientGroups.map((group) => <button key={group.id} className={activeGroup === group.id ? "active" : ""} onClick={() => setActiveGroup(group.id)}><span>{group.label}</span><small>{group.description}</small></button>)}</div>
        <div className="ingredient-list">{filteredIngredients.map((item) => {
          const selected = Boolean(config.toppings?.[item.id]);
          return <button key={item.id} className={`ingredient-row ${selected ? "selected" : ""}`} onClick={() => toggleTopping(item.id)} aria-pressed={selected}><span className="ingredient-visual" style={{ background: `${item.color}22`, color: item.color }}>{item.emoji}</span><span className="ingredient-copy"><strong>{item.name}</strong><small>{item.description}</small></span><span className="ingredient-price">+{formatINR(item.price * 100)}</span><span className="ingredient-check">{selected ? <Check size={15} /> : <Plus size={15} />}</span></button>;
        })}</div>
        <div className="coverage-tip"><CircleHelp size={14} /><span>Tap an ingredient again in your summary to choose a left or right half.</span></div>
        <button type="button" className="mobile-only mobile-next" onClick={() => setActiveMobileSection("summary")}><span>Next · review your pizza</span><ChevronRight size={16} /></button>
      </aside>

      <aside className={`builder-panel summary-panel mobile-section-${activeMobileSection === "summary" ? "show" : "hide-on-mobile"}`}>
        <SectionTitle eyebrow="03 / your bake" title="Ready to bake?" hint="Live total" />
        <div className="summary-name"><input value={config.name} onChange={(event) => patchConfig({ name: event.target.value })} aria-label="Pizza name" /><span>✎</span></div>
        <div className="selected-list">
          <div className="selected-line"><span className="line-icon">◉</span><span><strong>{SIZE_OPTIONS.find((item) => item.id === config.size)?.name} base</strong><small>{SAUCE_OPTIONS.find((item) => item.id === config.sauce)?.name} · {CHEESE_OPTIONS.find((item) => item.id === config.cheese)?.name}</small></span><b>{formatINR(price.lines[0]?.price || 0)}</b></div>
          {price.lines.filter((line) => ["crust", "sauce", "cheese"].includes(line.id)).map((line) => <div className="selected-line base-detail-line" key={line.id}><span className="line-icon">⌁</span><span><strong>{line.label}</strong><small>{line.price ? "Customization" : "Included"}</small></span><b>{line.price ? `+${formatINR(line.price)}` : "Free"}</b></div>)}
          <AnimatePresence initial={false}>{selectedItems.map((item) => <motion.div layout key={item.id} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, height: 0 }} className="selected-line topping-line"><span className="line-icon ingredient-mini" style={{ color: item.color }}>{item.emoji}</span><span><strong>{item.name}</strong><small><select value={item.coverage} onChange={(event) => setCoverage(item.id, event.target.value)} aria-label={`${item.name} coverage`}><option value="whole">Whole pizza</option><option value="left">Left half</option><option value="right">Right half</option></select></small></span><b>{item.price ? `+${formatINR(item.price * 100)}` : ""}</b><button onClick={() => toggleTopping(item.id)} aria-label={`Remove ${item.name}`}><Trash2 size={14} /></button></motion.div>)}</AnimatePresence>
          {selectedItems.length === 0 ? <div className="empty-selection"><span>✦</span><p>Your canvas is waiting.<br /><small>Add a topping to see it land.</small></p></div> : null}
        </div>
        <div className="summary-divider" />
        <div className="quantity-row"><span>Quantity</span><div className="quantity-control"><button onClick={() => patchConfig({ quantity: Math.max(1, (config.quantity || 1) - 1) })} aria-label="Decrease quantity"><Minus size={14} /></button><strong>{config.quantity || 1}</strong><button onClick={() => patchConfig({ quantity: Math.min(9, (config.quantity || 1) + 1) })} aria-label="Increase quantity"><Plus size={14} /></button></div></div>
        <div className="price-total"><span>Current total</span><strong>{formatINR(price.unitTotal * (config.quantity || 1))}</strong><small>for {config.quantity || 1} pizza{(config.quantity || 1) > 1 ? "s" : ""} · tax calculated at checkout</small></div>
        <div className="summary-actions"><button className="secondary-button" onClick={() => saveCreation(config)}><Save size={15} />Save</button><button className="primary-button" onClick={addCurrent}>Add to cart <ChevronRight size={16} /></button></div>
        <button className="reset-button" onClick={() => { resetBuilder(); setZoom(0); setResetToken((value) => value + 1); }}>Reset this pizza</button>
        <button type="button" className="mobile-only mobile-next final-next" onClick={() => setActiveMobileSection("base")}><span>Back to base</span><ChevronDown size={16} /></button>
      </aside>
    </section>

    <section className="inspiration-strip"><div><span className="eyebrow">Need a head start?</span><strong>Try a chef&apos;s favourite</strong></div><div className="inspiration-items">{pizzas.slice(0, 4).map((pizza) => <button key={pizza.id} onClick={() => loadPizza(pizza)}><span className="inspiration-dot" style={{ background: pizza.accent }} />{pizza.name}<ChevronRight size={13} /></button>)}</div></section>
    <div className="builder-disclaimer"><CircleHelp size={13} /> Demonstration app · prices, tax, checkout and payments are illustrative only.</div>
  </div>;
}
