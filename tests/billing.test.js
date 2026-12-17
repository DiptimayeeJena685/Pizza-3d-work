import { describe, expect, it } from "vitest";
import { calculateCart, calculateConfig, defaultConfig, getCoupon } from "../utils/billing";

describe("PizzaCraft billing", () => {
  it("keeps a plain medium pizza at the illustrative base price", () => {
    expect(calculateConfig(defaultConfig).unitTotal).toBe(29900);
  });

  it("charges half-price for a half-pizza topping", () => {
    const whole = calculateConfig({ ...defaultConfig, toppings: { mushroom: "whole" } });
    const half = calculateConfig({ ...defaultConfig, toppings: { mushroom: "left" } });
    expect(whole.unitTotal - half.unitTotal).toBe(2000);
  });

  it("applies a percentage coupon without allowing a negative total", () => {
    const coupon = getCoupon("PIZZA10");
    const totals = calculateCart([{ id: "one", quantity: 1, config: { ...defaultConfig, size: "extra-large" } }], coupon);
    expect(totals.discount).toBeGreaterThan(0);
    expect(totals.total).toBeGreaterThan(0);
  });

  it("makes delivery free for FREESHIP", () => {
    const totals = calculateCart([{ id: "one", quantity: 1, config: defaultConfig }], getCoupon("FREESHIP"));
    expect(totals.delivery).toBe(0);
  });
});
