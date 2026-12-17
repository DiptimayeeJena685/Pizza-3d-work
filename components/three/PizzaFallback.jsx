"use client";

import ingredients from "../../data/ingredients.json";

const ingredientMap = Object.fromEntries(ingredients.map((item) => [item.id, item]));

export default function PizzaFallback({ config, compact = false }) {
  const toppings = Object.keys(config?.toppings || {});
  return (
    <div className={`pizza-fallback ${compact ? "pizza-fallback-compact" : ""}`} aria-label={`${config?.name || "Pizza"} visual preview`}>
      <div className="fallback-shadow" />
      <div className={`fallback-pizza fallback-${config?.crust || "classic"}`}>
        <div className="fallback-sauce" />
        <div className={`fallback-cheese fallback-cheese-${config?.cheese || "mozzarella"}`} />
        {toppings.map((id, index) => {
          const item = ingredientMap[id];
          if (!item) return null;
          const angle = (index * 137.5 + id.length * 11) * (Math.PI / 180);
          const radius = 20 + ((index * 17) % 27);
          const x = 50 + Math.cos(angle) * radius;
          const y = 50 + Math.sin(angle) * radius;
          return <span key={id} className={`fallback-topping fallback-${id}`} style={{ left: `${x}%`, top: `${y}%`, backgroundColor: item.color, color: item.color }} title={item.name}>{item.emoji}</span>;
        })}
      </div>
      {!compact ? <div className="fallback-note">Interactive 2D preview</div> : null}
    </div>
  );
}
