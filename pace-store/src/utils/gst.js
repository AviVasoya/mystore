export const calcGST = (price, rate = 18, enabled = true) => {
  if (!enabled) return { base: price, gst: 0, total: price };
  const base = price / (1 + rate / 100);
  const gst = price - base;
  return { base: +base.toFixed(2), gst: +gst.toFixed(2), total: price };
};
export const fmtINR = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
