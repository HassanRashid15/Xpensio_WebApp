// Currency conversion utilities
// Exchange rate: 1 USD = 280 PKR (approximate, can be updated)
export const USD_TO_PKR_RATE = 280;

/**
 * Convert USD to PKR
 */
export function usdToPkr(usd: number): number {
  return Math.round(usd * USD_TO_PKR_RATE);
}

/**
 * Convert PKR to USD
 */
export function pkrToUsd(pkr: number): number {
  return parseFloat((pkr / USD_TO_PKR_RATE).toFixed(2));
}

/**
 * Format currency with symbol
 */
export function formatCurrency(amount: number, currency: 'USD' | 'PKR'): string {
  if (currency === 'USD') {
    return `$${amount.toFixed(2)}`;
  }
  return `PKR ${amount.toLocaleString()}`;
}

/**
 * Format currency with both USD and PKR
 */
export function formatDualCurrency(usdAmount: number): string {
  const pkrAmount = usdToPkr(usdAmount);
  return `$${usdAmount.toFixed(2)} (PKR ${pkrAmount.toLocaleString()})`;
}



