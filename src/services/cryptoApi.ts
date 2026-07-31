/**
 * cryptoApi.ts
 * Typed wrappers for crypto-specific endpoints not covered by the generic api.ts.
 * Used primarily by StockDetails when rendering a crypto coin.
 */

import type { CryptoProfile } from '../types';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export interface CryptoOHLCBar {
  time: number; // milliseconds
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface FearGreedData {
  value: number;
  value_classification: string;
  timestamp: string;
}

/**
 * Fetch OHLC candlestick history for a crypto coin.
 * `days` maps to CoinGecko days param: 1 | 7 | 14 | 30 | 90 | 180 | 365 | 'max'
 */
export async function getCryptoHistory(
  symbol: string,
  days: number | 'max',
): Promise<CryptoOHLCBar[]> {
  try {
    const res = await fetch(
      `${BASE_URL}/api/crypto/${symbol.toUpperCase()}/history?days=${days}`,
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  } catch (e) {
    console.warn('[cryptoApi] getCryptoHistory failed:', e);
    return [];
  }
}

/**
 * Fetch coin profile / metadata (name, description, image, ATH, etc.).
 */
export async function getCryptoProfile(symbol: string): Promise<CryptoProfile | null> {
  try {
    const res = await fetch(
      `${BASE_URL}/api/crypto/${symbol.toUpperCase()}/profile`,
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  } catch (e) {
    console.warn('[cryptoApi] getCryptoProfile failed:', e);
    return null;
  }
}

/**
 * Fetch the current Fear & Greed index.
 */
export async function getFearGreed(): Promise<FearGreedData> {
  try {
    const res = await fetch(`${BASE_URL}/api/crypto/feargreed`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  } catch (e) {
    console.warn('[cryptoApi] getFearGreed failed:', e);
    return { value: 50, value_classification: 'Neutral', timestamp: '' };
  }
}

/** Known crypto symbols so StockDetails can auto-detect crypto mode */
export const CRYPTO_SYMBOLS = new Set([
  'BTC', 'ETH', 'SOL', 'BNB', 'XRP', 'DOGE', 'ADA', 'AVAX',
  'DOT', 'MATIC', 'LINK', 'LTC', 'UNI', 'ATOM', 'NEAR',
  'SHIB', 'TRX', 'ICP', 'APT', 'ARB',
]);

export function isCryptoSymbol(symbol: string): boolean {
  return CRYPTO_SYMBOLS.has(symbol.toUpperCase());
}
