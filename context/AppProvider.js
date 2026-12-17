"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from "react";
import { calculateCart, defaultConfig, getCoupon } from "../utils/billing";
import { readStorage, STORAGE_KEYS, writeStorage } from "../utils/storage";

const initialState = {
  builder: defaultConfig,
  cart: [],
  orders: [],
  saved: [],
  coupon: null,
  theme: "light",
};

const cloneConfig = (config) => ({
  ...config,
  toppings: { ...(config.toppings || {}) },
});

function reducer(state, action) {
  switch (action.type) {
    case "HYDRATE":
      return {
        ...state,
        ...action.payload,
        builder: cloneConfig(action.payload.builder || defaultConfig),
      };
    case "SET_BUILDER":
      return { ...state, builder: cloneConfig(action.payload) };
    case "RESET_BUILDER":
      return { ...state, builder: cloneConfig(defaultConfig) };
    case "ADD_CART":
      return { ...state, cart: [...state.cart, action.payload] };
    case "UPDATE_CART":
      return {
        ...state,
        cart: state.cart.map((item) => item.id === action.id ? { ...item, ...action.payload } : item),
      };
    case "REMOVE_CART":
      return { ...state, cart: state.cart.filter((item) => item.id !== action.id) };
    case "CLEAR_CART":
      return { ...state, cart: [], coupon: null };
    case "SET_COUPON":
      return { ...state, coupon: action.payload };
    case "CLEAR_COUPON":
      return { ...state, coupon: null };
    case "SAVE_CREATION":
      return { ...state, saved: [action.payload, ...state.saved.filter((item) => item.id !== action.payload.id)].slice(0, 12) };
    case "ADD_ORDER":
      return { ...state, orders: [action.payload, ...state.orders] };
    case "DELETE_ORDER":
      return { ...state, orders: state.orders.filter((order) => order.id !== action.id) };
    case "SET_THEME":
      return { ...state, theme: action.payload };
    default:
      return state;
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [hydrated, setHydrated] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    dispatch({
      type: "HYDRATE",
      payload: {
        cart: readStorage(STORAGE_KEYS.cart, []),
        orders: readStorage(STORAGE_KEYS.orders, []),
        saved: readStorage(STORAGE_KEYS.saved, []),
        theme: readStorage(STORAGE_KEYS.theme, "light"),
      },
    });
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    writeStorage(STORAGE_KEYS.cart, state.cart);
    writeStorage(STORAGE_KEYS.orders, state.orders);
    writeStorage(STORAGE_KEYS.saved, state.saved);
    writeStorage(STORAGE_KEYS.theme, state.theme);
    document.documentElement.dataset.theme = state.theme;
  }, [hydrated, state.cart, state.orders, state.saved, state.theme]);

  const notify = useCallback((message, tone = "default") => {
    setToast({ message, tone });
    window.clearTimeout(notify.timer);
    notify.timer = window.setTimeout(() => setToast(null), 2800);
  }, []);

  const actions = useMemo(() => ({
    setBuilder: (config) => dispatch({ type: "SET_BUILDER", payload: config }),
    resetBuilder: () => dispatch({ type: "RESET_BUILDER" }),
    addToCart: (config, quantity = 1) => {
      const item = {
        id: `cart_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        config: cloneConfig(config),
        quantity: Math.max(1, Number(quantity) || 1),
      };
      dispatch({ type: "ADD_CART", payload: item });
      notify("Pizza added to cart");
    },
    updateCart: (id, payload) => dispatch({ type: "UPDATE_CART", id, payload }),
    removeFromCart: (id) => {
      dispatch({ type: "REMOVE_CART", id });
      notify("Removed from cart");
    },
    clearCart: () => dispatch({ type: "CLEAR_CART" }),
    applyCoupon: (code) => {
      const coupon = getCoupon(code);
      if (!coupon) return { ok: false, message: "That code is not available." };
      dispatch({ type: "SET_COUPON", payload: coupon });
      notify(`${coupon.code} applied`);
      return { ok: true, coupon };
    },
    removeCoupon: () => dispatch({ type: "CLEAR_COUPON" }),
    saveCreation: (config) => {
      const id = `${config.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`;
      dispatch({ type: "SAVE_CREATION", payload: { id, config: cloneConfig(config), createdAt: new Date().toISOString() } });
      notify("Creation saved locally");
    },
    placeOrder: (customer, orderType, payment) => {
      const totals = calculateCart(state.cart, state.coupon, { orderType });
      const order = {
        id: `PC-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
        createdAt: new Date().toISOString(),
        customer: { ...customer },
        orderType,
        payment,
        status: "Order confirmed",
        demo: true,
        totals,
      };
      dispatch({ type: "ADD_ORDER", payload: order });
      dispatch({ type: "CLEAR_CART" });
      notify("Demo order confirmed", "success");
      return order;
    },
    deleteOrder: (id) => dispatch({ type: "DELETE_ORDER", id }),
    setTheme: (theme) => dispatch({ type: "SET_THEME", payload: theme }),
  }), [notify, state.cart, state.coupon]);

  const value = useMemo(() => ({ state, ...actions, notify, toast, hydrated }), [actions, hydrated, notify, state, toast]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used inside AppProvider");
  return context;
}
