export const DELIVERY_FEE = 40; // ₹ — flat delivery charge
export const FREE_DELIVERY_ABOVE = 999; // ₹ — free delivery above this subtotal

export function formatINR(amount) {
  return "₹" + Number(amount || 0).toLocaleString("en-IN");
}

export function calcTotals(items, orderType = "Delivery") {
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const deliveryCharge =
    orderType === "Delivery" && subtotal > 0 && subtotal < FREE_DELIVERY_ABOVE
      ? DELIVERY_FEE
      : 0;
  return { subtotal, deliveryCharge, total: subtotal + deliveryCharge };
}

export function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}
