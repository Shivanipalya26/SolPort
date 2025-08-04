import AsyncStorage from '@react-native-async-storage/async-storage';

export const hasSeenWelcome = async (): Promise<boolean> => {
  const value = await AsyncStorage.getItem('hasSeenWelcome');
  return value === 'true';
};

export const setHasSeenWelcome = async () => {
  await AsyncStorage.setItem('hasSeenWelcome', 'true');
};

export const setWalletData = async (
  authToken: string, 
  walletAddress: string, 
  isOwned: boolean = false 
) => {
  await AsyncStorage.setItem('auth_token', authToken);
  await AsyncStorage.setItem('wallet_address', walletAddress);
  await AsyncStorage.setItem('wallet_is_owned', isOwned ? 'true' : 'false');
  console.log("authtoken: ", authToken, "walletAddress: ", walletAddress, "isOwned: ", isOwned);
};

export const getWalletData = async (): Promise<{
  authToken: string | null;
  walletAddress: string | null;
  isOwned: boolean;
}> => {
  const authToken = await AsyncStorage.getItem('auth_token');
  const walletAddress = await AsyncStorage.getItem('wallet_address');
  const isOwnedStr = await AsyncStorage.getItem('wallet_is_owned');
  const isOwned = isOwnedStr === 'true';
  
  return { authToken, walletAddress, isOwned };
};

export const updateWalletOwnership = async (isOwned: boolean) => {
  await AsyncStorage.setItem('wallet_is_owned', isOwned ? 'true' : 'false');
};

export const printAllAsyncStorage = async () => {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const stores = await AsyncStorage.multiGet(keys);

    stores.forEach(([key, value]) => {
      console.log(`Key: ${key}, Value: ${value}`);
    })
  } catch (error) {
    console.error('Failed to load AsyncStorage data:', error);
  }
}