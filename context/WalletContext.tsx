import { getWalletBalance } from "@/utils/solana";
import { getWalletData, updateWalletOwnership } from "@/utils/storage";
import { getTokenBalances } from "@/utils/getSplTokens"; 
import { createContext, ReactNode, useContext, useEffect, useState } from "react";

type WalletType = 'owned' | 'watch-only';

type TokenInfo = {
    mint: string;
    symbol: string;
    name: string;
    balance: number;
    decimals: number;
    uiAmount: number;
    priceUsd?: number;
    valueUsd?: number;
};

type NFTInfo = {
    mint: string;
    name: string;
    symbol: string;
    uri: string;
    image?: string;
    floorPrice?: number;
};

type Token = {
    mint: string;
    amount: string;
    decimals: number;
    uiAmount: number;
    metadata?: {
        name: string;
        symbol: string;
        image?: string;
        verified?: boolean;
    };
    price?: number;
    value?: number;
    priceChange24h?: number;
};

type Wallet = {
    name: string;
    balance: string;
    address: string;
    type: WalletType;
    connected?: boolean;
    hasPrivateKey?: boolean;
    connectionMethod?: 'mobile-wallet-adapter' | 'private-key' | 'watch-only';
    tokens?: TokenInfo[];
    nfts?: NFTInfo[];
    lastUpdated?: Date;
}

type WalletContextType = {
    walletData: Wallet[];
    setWalletData: React.Dispatch<React.SetStateAction<Wallet[]>>;
    refreshWalletBalance: () => Promise<void>;
    refreshWalletData: () => Promise<void>;
    totalPortfolioValue: string;
    totalPortfolioValueUsd: number;
    totalTokenCount: number;
    totalNFTCount: number;
    solPriceUsd: number;
    change24h: number;
    isLoading: boolean;
    addWallet: (address: string, name: string, type: WalletType, privateKey?: string) => Promise<void>;
    updateWalletOwnership: (isOwned: boolean) => Promise<void>;
    portfolioTokens: Token[];
    portfolioChange24h: number;
};

const WalletContext = createContext<WalletContextType | null>(null);

export const WalletProvider = ({ children }: { children: ReactNode }) => {
    const [walletData, setWalletData] = useState<Wallet[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [totalPortfolioValue, setTotalPortfolioValue] = useState<string>("0.0000");
    const [totalPortfolioValueUsd, setTotalPortfolioValueUsd] = useState<number>(0);
    const [totalTokenCount, setTotalTokenCount] = useState<number>(0);
    const [totalNFTCount, setTotalNFTCount] = useState<number>(0);
    const [solPriceUsd, setSolPriceUsd] = useState<number>(0);
    const [change24h, setChange24h] = useState<number>(0);
    const [portfolioTokens, setPortfolioTokens] = useState<Token[]>([]);
    const [portfolioChange24h, setPortfolioChange24h] = useState<number>(0);

    // Fetch SOL price from CoinGecko
    const fetchSolPrice = async () => {
        try {
            const response = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd&include_24hr_change=true');
            const data = await response.json();
            const price = data.solana.usd;
            const change = data.solana.usd_24h_change;
            setSolPriceUsd(price);
            setChange24h(change);
            return price;
        } catch (error) {
            console.error('Failed to fetch SOL price:', error);
            return 0;
        }
    };

    const calculatePortfolioValues = (tokens: Token[], solBalance: number, solPrice: number) => {
        let totalTokenValue = 0;
        let totalChangeValue = 0;

        tokens.forEach((token) => {
            if (token.value) {
                totalTokenValue += token.value;
                if (token.priceChange24h && token.price) {
                    const yesterdayPrice = token.price / (1 + token.priceChange24h / 100);
                    const yesterdayValue = token.uiAmount * yesterdayPrice;
                    totalChangeValue += token.value - yesterdayValue;
                }
            }
        });

        const solValueUsd = solBalance * solPrice;
        const totalValue = totalTokenValue + solValueUsd;
        
        const totalChange24hPercent = totalValue > 0 
            ? (totalChangeValue / (totalValue - totalChangeValue)) * 100 
            : 0;

        return {
            totalValue,
            totalChange24hPercent
        };
    };

    const fetchWalletTokens = async (address: string): Promise<TokenInfo[]> => {
        try {
            const response = await fetch(`https://api.mainnet-beta.solana.com`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    jsonrpc: '2.0',
                    id: 1,
                    method: 'getTokenAccountsByOwner',
                    params: [
                        address,
                        {
                            programId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
                        },
                        {
                            encoding: 'jsonParsed',
                        },
                    ],
                }),
            });

            const data = await response.json();
            if (data.result?.value) {
                const tokens: TokenInfo[] = data.result.value
                    .map((account: any) => {
                        const tokenInfo = account.account.data.parsed.info;
                        return {
                            mint: tokenInfo.mint,
                            symbol: 'Unknown',
                            name: 'Unknown Token',
                            balance: parseInt(tokenInfo.tokenAmount.amount),
                            decimals: tokenInfo.tokenAmount.decimals,
                            uiAmount: parseFloat(tokenInfo.tokenAmount.uiAmountString),
                        };
                    })
                    .filter((token: TokenInfo) => token.uiAmount > 0);

                return tokens;
            }
            return [];
        } catch (error) {
            console.error('Failed to fetch wallet tokens:', error);
            return [];
        }
    };

    // Fetch NFTs for a wallet using Metaplex
    const fetchWalletNFTs = async (address: string): Promise<NFTInfo[]> => {
        try {
            const response = await fetch(`https://api.helius.xyz/v0/addresses/${address}/nfts?api-key=YOUR_API_KEY`);
            
            if (!response.ok) {
                return [];
            }

            const nfts = await response.json();
            return nfts.map((nft: any) => ({
                mint: nft.id,
                name: nft.content?.metadata?.name || 'Unknown NFT',
                symbol: nft.content?.metadata?.symbol || '',
                uri: nft.content?.json_uri || '',
                image: nft.content?.files?.[0]?.uri || nft.content?.metadata?.image,
                floorPrice: nft.floorPrice || 0,
            }));
        } catch (error) {
            console.error('Failed to fetch wallet NFTs:', error);
            return [];
        }
    };

    const refreshWalletBalance = async () => {
        setIsLoading(true);
        try {
            const { walletAddress, authToken, isOwned } = await getWalletData();
            
            if (!walletAddress) {
                console.warn('No wallet address found');
                setWalletData([]);
                setTotalPortfolioValue("0.0000");
                setTotalPortfolioValueUsd(0);
                setTotalTokenCount(0);
                setTotalNFTCount(0);
                setPortfolioTokens([]);
                setPortfolioChange24h(0);
                return;
            }

            console.log("wallet address: ", walletAddress);
            console.log("auth token exists: ", !!authToken);
            console.log("wallet is owned: ", isOwned);

            const solPrice = await fetchSolPrice();
            console.log("sol price: ", solPrice)

            const balance = await getWalletBalance(walletAddress);
            console.log("ctx balance: ", balance);

            const balanceStr = balance !== null ? balance.toFixed(4) : "0.0000";
            
            const [detailedTokens, basicTokens, nfts] = await Promise.all([
                getTokenBalances(walletAddress), 
                fetchWalletTokens(walletAddress), 
                fetchWalletNFTs(walletAddress)
            ]);
            console.log("detailedTokens: ", detailedTokens)

            const solBalance = balance || 0;
            const { totalValue, totalChange24hPercent } = calculatePortfolioValues(
                detailedTokens, 
                solBalance, 
                solPrice
            );

            const wallet: Wallet = {
                name: isOwned ? "My Wallet" : "Tracked Wallet",
                address: walletAddress,
                balance: balanceStr,
                type: isOwned ? 'owned' : 'watch-only',
                connected: !!authToken,
                hasPrivateKey: isOwned,
                connectionMethod: authToken ? 'mobile-wallet-adapter' : 'watch-only',
                tokens: basicTokens,
                nfts,
                lastUpdated: new Date()
            };

            setWalletData([wallet]);
            setTotalPortfolioValue(balanceStr);
            setTotalPortfolioValueUsd(totalValue);
            setTotalTokenCount(detailedTokens.length);
            setTotalNFTCount(nfts.length);
            setPortfolioTokens(detailedTokens);
            setPortfolioChange24h(totalChange24hPercent);

            console.log(
                `Portfolio updated: $${totalValue.toFixed(2)}, ${detailedTokens.length} tokens, change: ${totalChange24hPercent.toFixed(2)}%`
            );

        } catch (error) {
            console.error("Failed to refresh wallet balance", error);
            setTotalPortfolioValue("0.0000");
            setTotalPortfolioValueUsd(0);
            setTotalTokenCount(0);
            setTotalNFTCount(0);
            setPortfolioTokens([]);
            setPortfolioChange24h(0);
            setWalletData([]);
        } finally {
            setIsLoading(false);
        }
    }

    const updateWalletOwnershipFunc = async (isOwned: boolean) => {
        try {
            await updateWalletOwnership(isOwned);
            await refreshWalletBalance();
            console.log(`Wallet ownership updated to: ${isOwned ? 'owned' : 'watch-only'}`);
        } catch (error) {
            console.error("Failed to update wallet ownership", error);
        }
    };

    const addWallet = async (address: string, name: string, type: WalletType, privateKey?: string) => {
        setIsLoading(true);
        try {
            const balance = await getWalletBalance(address);
            const balanceStr = balance !== null ? balance.toFixed(4) : "0.0000";

            const [detailedTokens, basicTokens, nfts] = await Promise.all([
                getTokenBalances(address),
                fetchWalletTokens(address),
                fetchWalletNFTs(address)
            ]);

            const newWallet: Wallet = {
                name,
                address,
                balance: balanceStr,
                type,
                connected: type === 'owned',
                hasPrivateKey: type === 'owned' && !!privateKey,
                connectionMethod: type === 'owned' ? 'private-key' : 'watch-only',
                tokens: basicTokens,
                nfts,
                lastUpdated: new Date()
            };

            setWalletData(prevWallets => {
                const existingIndex = prevWallets.findIndex(w => w.address === address);
                if (existingIndex >= 0) {
                    const updatedWallets = [...prevWallets];
                    updatedWallets[existingIndex] = { ...updatedWallets[existingIndex], ...newWallet };
                    return updatedWallets;
                } else {
                    return [...prevWallets, newWallet];
                }
            });

            setTimeout(() => {
                refreshWalletData();
            }, 100);
        } catch (error) {
            console.error("Failed to add wallet", error);
        } finally {
            setIsLoading(false);
        }
    };

    const refreshWalletData = refreshWalletBalance;

    useEffect(() => {
        refreshWalletBalance();
        
        const priceInterval = setInterval(fetchSolPrice, 60000); 
        
        return () => {
            clearInterval(priceInterval);
        };
    }, []);

    return (
        <WalletContext.Provider value={{ 
            walletData, 
            setWalletData, 
            refreshWalletBalance,
            refreshWalletData,
            totalPortfolioValue,
            totalPortfolioValueUsd,
            totalTokenCount,
            totalNFTCount,
            solPriceUsd,
            change24h: portfolioChange24h, 
            isLoading,
            addWallet,
            updateWalletOwnership: updateWalletOwnershipFunc,
            portfolioTokens,
            portfolioChange24h
        }}>
            {children}
        </WalletContext.Provider>
    );
}

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) throw new Error("useWallet must be used inside WalletProvider");
  return context;
};