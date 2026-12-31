/** Turns any way of writing an Indian phone number into digits for tel: and WhatsApp links. */
export function phoneDigits(phone: unknown): string {
  const first = String(phone ?? "").split(/[,/|]/)[0];
  const digits = first.replace(/\D/g, "").replace(/^0+/, "");
  return digits.length <= 10 ? `91${digits}` : digits;
}
