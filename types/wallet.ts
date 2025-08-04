export type WalletType = 'owned' | 'watch-only';

export interface StoredWalletData {
  address: string;
  name: string;
  type: WalletType;
  privateKey?: string; 
  dateAdded: string;
  lastUpdated: string;
}

export interface Wallet extends StoredWalletData {
  balance: string;
  connected?: boolean;
  hasPrivateKey?: boolean;
}