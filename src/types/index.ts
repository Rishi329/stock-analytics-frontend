export interface StockData {
  timestamps: number[];
  open: number[];
  high: number[];
  low: number[];
  close: number[];
  volume: number[];
}

export interface StockResponse {
  [symbol: string]: StockData;
}

export interface User {
  uid: string;
  email: string;
  displayName?: string;
  favorites?: string[];
}