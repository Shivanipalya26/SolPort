import { Keypair, PublicKey } from "@solana/web3.js";
import * as Crypto from 'expo-crypto';

export class WalletVerification {
  static verifyOwnership(privateKey: string, expectedAddress: string): boolean {
    try {
      const keypair = Keypair.fromSecretKey(
        new Uint8Array(JSON.parse(privateKey))
      );
      
      return keypair.publicKey.toBase58() === expectedAddress;
    } catch (error) {
      console.error('Failed to verify wallet ownership:', error);
      return false;
    }
  }

  static generateNewWallet(): { publicKey: string; privateKey: string } {
    const keypair = Keypair.generate();
    return {
      publicKey: keypair.publicKey.toBase58(),
      privateKey: JSON.stringify(Array.from(keypair.secretKey))
    };
  }

  static getPublicKeyFromPrivate(privateKey: string): string | null {
    try {
      const keypair = Keypair.fromSecretKey(
        new Uint8Array(JSON.parse(privateKey))
      );
      return keypair.publicKey.toBase58();
    } catch (error) {
      console.error('Failed to derive public key:', error);
      return null;
    }
  }

  static async encryptPrivateKey(privateKey: string, password: string): Promise<string> {
    const encrypted = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      privateKey + password
    );
    return encrypted;
  }

  static isValidSolanaAddress(address: string): boolean {
    try {
      new PublicKey(address);
      return true;
    } catch {
      return false;
    }
  }
}