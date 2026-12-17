import ingredients from "../data/ingredients.json";
import coupons from "../data/coupons.json";

export const TAX_RATE = 0.05;
export const PACKAGING_FEE = 40 * 100;
export const DELIVERY_FEE = 40 * 100;

export const SIZE_OPTIONS = [
  { id: "small", name: "Small", detail: "7\"", price: 199 },
  { id: "medium", name: "Medium", detail: "10\"", price: 299 },
  { id: "large", name: "Large", detail: "13\"", price: 449 },
  { id: "extra-large", name: "Extra large", detail: "16\"", price: 599 },
];

export const CRUST_OPTIONS = [
  { id: "classic", name: "Classic", detail: "Soft & golden", price: 0 },
  { id: "thin", name: "Thin", detail: "Crispy edge", price: 30 },
  { id: "thick", name: "Thick", detail: "Extra airy", price: 40 },
  { id: "cheese-burst", name: "Cheese burst", detail: "Stuffed edge", price: 79 },
  { id: "stuffed", name: "Stuffed", detail: "Herb-filled", price: 99 },
];

export const SAUCE_OPTIONS = [
  { id: "tomato", name: "Classic tomato", short: "Tomato", price: 0, color: "#d94f36" },
  { id: "bbq", name: "Smoky BBQ", short: "BBQ", price: 20, color: "#743522" },
  { id: "garlic", name: "Roasted garlic", short: "Garlic", price: 20, color: "#dfb674" },
  { id: "spicy", name: "Spicy tomato", short: "Spicy", price: 15, color: "#bd392f" },
];

export const CHEESE_OPTIONS = [
  { id: "mozzarella", name: "Mozzarella", short: "Regular", price: 0, color: "#ffe7a1" },
  { id: "extra", name: "Extra mozzarella", short: "Extra", price: 50, color: "#ffd16d" },
  { id: "cheddar", name: "Cheddar", short: "Cheddar", price: 40, color: "#f2a83c" },
  { id: "vegan", name: "Vegan cheese", short: "Vegan", price: 60, color: "#f1dfad" },
];

export const ingredientMap = Object.fromEntries(ingredients.map((item) => [item.id, item]));

export const defaultConfig = {
  name: "Your Signature Pizza",
  size: "medium",
  crust: "classic",
  sauce: "tomato",
  cheese: "mozzarella",
  toppings: {},
};

export const formatINR = (paise) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.max(0, Math.round(paise / 100)));

export const getToppingCoverage = (coverage) => (coverage === "whole" ? 1 : 0.5);

export const getToppingPrice = (id, coverage = "whole") => {
  const ingredient = ingredientMap[id];
  return ingredient ? Math.round(ingredient.price * 100 * getToppingCoverage(coverage)) : 0;
};

export const getCustomizationLines = (config) => {
  const size = SIZE_OPTIONS.find((option) => option.id === config.size) ?? SIZE_OPTIONS[1];
  const crust = CRUST_OPTIONS.find((option) => option.id === config.crust) ?? CRUST_OPTIONS[0];
  const sauce = SAUCE_OPTIONS.find((option) => option.id === config.sauce) ?? SAUCE_OPTIONS[0];
  const cheese = CHEESE_OPTIONS.find((option) => option.id === config.cheese) ?? CHEESE_OPTIONS[0];
  const toppings = Object.entries(config.toppings ?? {})
    .map(([id, coverage]) => {
      const ingredient = ingredientMap[id];
      if (!ingredient) return null;
      return {
        id,
        label: `${ingredient.name}${coverage !== "whole" ? ` · ${coverage} half` : ""}`,
        price: getToppingPrice(id, coverage),
        coverage,
      };
    })
    .filter(Boolean);

  return [
    { id: "size", label: `${size.name} · ${size.detail}`, price: size.price * 100 },
    { id: "crust", label: `${crust.name} crust`, price: crust.price * 100 },
    { id: "sauce", label: sauce.name, price: sauce.price * 100 },
    { id: "cheese", label: cheese.name, price: cheese.price * 100 },
    ...toppings,
  ];
};

export const calculateConfig = (config) => {
  const lines = getCustomizationLines(config);
  const total = lines.reduce((sum, line) => sum + line.price, 0);
  return {
    lines,
    unitTotal: Math.max(0, total),
    toppingTotal: lines.filter((line) => !["size", "crust", "sauce", "cheese"].includes(line.id)).reduce((sum, line) => sum + line.price, 0),
  };
};

export const getCoupon = (code) => {
  if (!code) return null;
  return coupons.find((coupon) => coupon.code.toLowerCase() === code.trim().toLowerCase()) ?? null;
};

export const calculateCart = (cart, coupon = null, options = {}) => {
  const orderType = options.orderType ?? "delivery";
  const items = cart.map((item) => {
    const quantity = Math.max(1, Number(item.quantity) || 1);
    const configTotal = calculateConfig(item.config).unitTotal;
    return {
      ...item,
      quantity,
      unitTotal: configTotal,
      lineTotal: configTotal * quantity,
    };
  });
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const packaging = items.length ? PACKAGING_FEE : 0;
  const deliveryBeforeCoupon = items.length && orderType === "delivery" ? DELIVERY_FEE : 0;
  const couponIsValid = coupon && subtotal >= (coupon.minimum ?? 0);
  const discount = couponIsValid && coupon.type === "percent"
    ? Math.round(subtotal * (coupon.value / 100))
    : couponIsValid && coupon.type === "fixed"
      ? Math.min(subtotal, coupon.value)
      : 0;
  const delivery = couponIsValid && coupon.type === "shipping" ? 0 : deliveryBeforeCoupon;
  const taxable = Math.max(0, subtotal - discount) + packaging + delivery;
  const tax = Math.round(taxable * TAX_RATE);

  return {
    items,
    subtotal,
    discount,
    packaging,
    delivery,
    tax,
    taxRate: TAX_RATE,
    total: Math.max(0, taxable + tax),
    coupon: couponIsValid ? coupon : null,
    orderType,
  };
};

export const getCartCount = (cart) => cart.reduce((count, item) => count + Math.max(1, Number(item.quantity) || 1), 0);

export const configFromPizza = (pizza) => ({
  ...defaultConfig,
  name: pizza.name,
  sauce: pizza.sauce ?? defaultConfig.sauce,
  cheese: pizza.cheese ?? defaultConfig.cheese,
  toppings: Object.fromEntries((pizza.toppings ?? []).map((id) => [id, "whole"])),
});
