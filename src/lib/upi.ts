/** A UPI ID such as name@bank. */
export const isUpiId = (v: string) => /^[a-zA-Z0-9._-]{2,120}@[a-zA-Z][a-zA-Z0-9.-]{1,60}$/.test(v);

/** The text inside a UPI QR code: scanning it opens the payment app with this amount already filled in. */
export function upiLink({ upiId, payeeName, amount, note }: { upiId: string; payeeName: string; amount: number; note: string }) {
  const tn = note.replace(/[^a-zA-Z0-9 ]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 50);
  return `upi://pay?pa=${upiId}&pn=${encodeURIComponent(payeeName)}&am=${amount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(tn)}`;
}

/** Reads the UPI ID and name out of a scanned UPI QR code, or null when it is some other code. */
export function parseUpiQr(text: string): { upiId: string; payeeName: string } | null {
  if (!/^upi:\/\/pay\/?\?/i.test(text.trim())) return null;
  const params: Record<string, string> = {};
  new URLSearchParams(text.trim().replace(/^[^?]*\?/, "")).forEach((v, k) => {
    params[k.toLowerCase()] = v.trim();
  });
  const upiId = params.pa || "";
  return isUpiId(upiId) ? { upiId, payeeName: params.pn || "" } : null;
}
