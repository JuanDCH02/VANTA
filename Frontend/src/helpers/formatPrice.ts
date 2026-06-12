// Formatea precios en pesos argentinos (ARS).
const formatter = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0,
});

export function formatPrice(amount: number): string {
  return formatter.format(amount);
}

/** Aplica un porcentaje de descuento (0-100) al precio base. */
export function applyDiscount(price: number, discount: number): number {
  if (!discount) return price;
  return Math.round(price * (1 - discount / 100));
}
