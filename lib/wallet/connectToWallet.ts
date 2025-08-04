import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  transact,
  Web3MobileWallet,
} from "@solana-mobile/mobile-wallet-adapter-protocol-web3js";
import { PublicKey } from "@solana/web3.js";
import { Buffer } from 'buffer';
import { setWalletData } from "@/utils/storage";

export const APP_IDENTITY = {
  name: "SolPort",
  uri: "https://solport.com",
  icon: "favicon.ico",
};

export async function connectToWallet(forceNewAuth = false, isOwnedWallet = false) {
  if (forceNewAuth) {
    await AsyncStorage.removeItem("auth_token");
  }

  const storedAuthToken = await AsyncStorage.getItem("auth_token");

  const result = await transact(async (wallet: Web3MobileWallet) => {
    const authorizationResult = await wallet.authorize({
      chain: "solana:mainnet",
      identity: APP_IDENTITY,
      auth_token: storedAuthToken || undefined,
    });

    const walletAddressBase64 = authorizationResult.accounts[0].address;
    const walletBytes = Buffer.from(walletAddressBase64, "base64");
    const publicKey = new PublicKey(walletBytes);

    await setWalletData(
      authorizationResult.auth_token,
      publicKey.toBase58(),
      isOwnedWallet 
    );

    console.log("authresult: ", authorizationResult);
    console.log("wallet marked as owned: ", isOwnedWallet);

    return authorizationResult;
  });

  console.log("result", result);
  return result;
}