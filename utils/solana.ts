import { clusterApiUrl, Connection, PublicKey } from "@solana/web3.js";

export const getWalletBalance = async (walletAddress: string) => {
  try {
    console.log("add: ", walletAddress)
    const connection = new Connection(clusterApiUrl('mainnet-beta'), 'confirmed');
     console.log("connection: ", connection);
    const publicKey = new PublicKey(walletAddress);
    console.log("publickey: ", publicKey);
    const lamports = await connection.getBalance(publicKey);
   
    
    console.log("lamports: ", lamports)

    return lamports / 1e9;
  } catch (error: any) {
    console.error("Error fetching balance:", error);

    if(error instanceof Error) {
        console.log("error name: ", error.name);
        console.log("cause:", error.cause)
        console.log("msg", error.message)
        
    }
    return null;
  }
};
