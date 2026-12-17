export const STORAGE_KEYS = {
  cart: "pizzacraft-cart",
  orders: "pizzacraft-orders",
  saved: "pizzacraft-saved",
  theme: "pizzacraft-theme",
};

export const readStorage = (key, fallback) => {
  if (typeof window === "undefined") return fallback;
  try {
    const value = window.localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

export const writeStorage = (key, value) => {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Local storage is an enhancement; the in-memory app remains usable.
  }
};
