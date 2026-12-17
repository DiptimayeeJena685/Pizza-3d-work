import { formatINR } from "./billing";

export const downloadInvoicePdf = async (order) => {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const left = 48;
  let y = 52;
  const line = (label, value) => {
    doc.setFont("helvetica", "normal");
    doc.setTextColor(90, 82, 76);
    doc.text(label, left, y);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(33, 26, 23);
    doc.text(value, 545, y, { align: "right" });
    y += 22;
  };

  doc.setFillColor(255, 107, 53);
  doc.roundedRect(left, y - 28, 38, 38, 11, 11, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.text("P", left + 12, y - 3);
  doc.setTextColor(33, 26, 23);
  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  doc.text("PizzaCraft", left + 50, y);
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(110, 98, 92);
  doc.text("DEMO INVOICE · BUILD IT. BAKE IT. ENJOY IT.", left + 50, y + 18);
  y += 68;

  doc.setDrawColor(235, 226, 218);
  doc.line(left, y, 545, y);
  y += 30;
  doc.setFontSize(10);
  doc.setTextColor(110, 98, 92);
  doc.text(`Order ${order.id}`, left, y);
  doc.text(new Date(order.createdAt).toLocaleString("en-IN"), 545, y, { align: "right" });
  y += 34;

  doc.setFontSize(11);
  doc.setTextColor(33, 26, 23);
  doc.setFont("helvetica", "bold");
  doc.text(order.customer?.name || "PizzaCraft guest", left, y);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(110, 98, 92);
  doc.text(`${order.customer?.email || ""}  ·  ${order.orderType || "delivery"}`, left, y + 18);
  y += 54;

  doc.setFillColor(248, 244, 239);
  doc.roundedRect(left, y - 17, 497, 28, 8, 8, "F");
  doc.setFontSize(9);
  doc.setTextColor(110, 98, 92);
  doc.text("ITEM", left + 12, y);
  doc.text("QTY", 424, y, { align: "center" });
  doc.text("AMOUNT", 532, y, { align: "right" });
  y += 30;

  order.totals.items.forEach((item) => {
    if (y > 730) {
      doc.addPage();
      y = 54;
    }
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(33, 26, 23);
    doc.text(item.config.name || "Custom pizza", left + 12, y);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(110, 98, 92);
    const summary = `${item.config.size} · ${item.config.crust} · ${Object.keys(item.config.toppings || {}).length} toppings`;
    doc.text(summary, left + 12, y + 16);
    doc.text(String(item.quantity), 424, y + 7, { align: "center" });
    doc.setFont("helvetica", "bold");
    doc.setTextColor(33, 26, 23);
    doc.text(formatINR(item.lineTotal), 532, y + 7, { align: "right" });
    y += 44;
  });

  y += 10;
  doc.setDrawColor(235, 226, 218);
  doc.line(330, y, 545, y);
  y += 24;
  line("Subtotal", formatINR(order.totals.subtotal));
  if (order.totals.discount) line("Discount", `-${formatINR(order.totals.discount)}`);
  line("Packaging", formatINR(order.totals.packaging));
  line("Delivery", order.totals.delivery ? formatINR(order.totals.delivery) : "FREE");
  line(`Demo tax (${Math.round(order.totals.taxRate * 100)}%)`, formatINR(order.totals.tax));
  y += 4;
  doc.setFillColor(255, 107, 53);
  doc.roundedRect(330, y - 19, 215, 42, 12, 12, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("TOTAL", 346, y + 7);
  doc.text(formatINR(order.totals.total), 529, y + 7, { align: "right" });
  y += 68;
  doc.setTextColor(110, 98, 92);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text("This is a demonstration invoice. No payment was processed.", left, y);
  doc.text("Thank you for crafting with PizzaCraft 3D.", left, y + 16);
  doc.save(`pizzacraft-${order.id}.pdf`);
};
