import { Connection, PublicKey, LAMPORTS_PER_SOL } from "@solana/web3.js";
import { AccountLayout, TOKEN_PROGRAM_ID, TOKEN_2022_PROGRAM_ID } from "@solana/spl-token";
import BN from "bn.js";
import { Buffer } from "buffer";

if (typeof global.Buffer === "undefined") {
  global.Buffer = Buffer;
}

const WSOL_MINT = "So11111111111111111111111111111111111111112";

type TokenMetadata = {
  name: string;
  symbol: string;
  image?: string;
  decimals: number;
  verified?: boolean;
};

type Token = {
  mint: string;
  amount: string;
  decimals: number;
  uiAmount: number;
  metadata?: TokenMetadata;
  price?: number;
  value?: number;
  priceChange24h?: number;
};

// Cache for token metadata to avoid repeated API calls
const metadataCache = new Map<string, TokenMetadata>();
const priceCache = new Map<string, { price: number; timestamp: number; change24h?: number }>();
const CACHE_DURATION = 5 * 60 * 1000; 

const MIN_BALANCE_THRESHOLDS = {
  MIN_USD_VALUE: 0.01, 
  MIN_TOKEN_AMOUNTS: {
    0: 1,        // For tokens with 0 decimals, minimum 1 token
    1: 0.1,      // For tokens with 1 decimal, minimum 0.1
    2: 0.01,     // For tokens with 2 decimals, minimum 0.01
    6: 0.000001, // For USDC (6 decimals), minimum 0.000001
    9: 0.000000001, // For SOL (9 decimals), minimum 1 lamport
  }
};

const SPAM_TOKENS = new Set([
  "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA",
]);

// Enhanced token database with more tokens
const KNOWN_TOKENS: Record<string, TokenMetadata> = {
  [WSOL_MINT]: {
    name: "Wrapped SOL",
    symbol: "SOL",
    decimals: 9,
    image: "https://raw.githubusercontent.com/solana-labs/token-list/main/assets/mainnet/So11111111111111111111111111111111111111112/logo.png",
    verified: true
  },
  "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v": {
    name: "USD Coin",
    symbol: "USDC",
    decimals: 6,
    image: "https://raw.githubusercontent.com/solana-labs/token-list/main/assets/mainnet/EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v/logo.png",
    verified: true
  },
  "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB": {
    name: "Tether USD",
    symbol: "USDT",
    decimals: 6,
    image: "https://raw.githubusercontent.com/solana-labs/token-list/main/assets/mainnet/Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB/logo.png",
    verified: true
  },
  "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263": {
    name: "Bonk",
    symbol: "BONK",
    decimals: 5,
    image: "https://arweave.net/hQiPZOsRZXGXBJd_82PhVdlM_hACsT_q6wqwf5cSY7I",
    verified: true
  }
};

const getMinimumBalance = (decimals: number): number => {
  return MIN_BALANCE_THRESHOLDS.MIN_TOKEN_AMOUNTS[decimals as keyof typeof MIN_BALANCE_THRESHOLDS.MIN_TOKEN_AMOUNTS] 
    || Math.pow(10, -decimals);
};

const isSpamToken = (mint: string, metadata?: TokenMetadata): boolean => {
  if (SPAM_TOKENS.has(mint)) return true;
  
  if (metadata) {
    const suspiciousPatterns = [
      /free|airdrop|claim|bonus/i,
      /\$\$\$|\$\d+/,
      /telegram|discord\.gg/i,
      /visit|website|link/i,
      /www\.|http/i
    ];
    
    const textToCheck = `${metadata.name} ${metadata.symbol}`.toLowerCase();
    return suspiciousPatterns.some(pattern => pattern.test(textToCheck));
  }
  
  return false;
};

const calculateTokenAmount = (rawAmount: Uint8Array | bigint, decimals: number): number => {
  try {
    let bnAmount: BN;
    
    if (typeof rawAmount === 'bigint') {
      bnAmount = new BN(rawAmount.toString());
    } else {
      bnAmount = new BN(rawAmount, 'le');
    }
    
    if (bnAmount.isZero()) return 0;
    
    const rawAmountStr = bnAmount.toString();
    
    if (decimals === 0) {
      return parseInt(rawAmountStr);
    }
    
    const paddedAmount = rawAmountStr.padStart(decimals + 1, '0');
    
    const beforeDecimal = paddedAmount.slice(0, -decimals) || '0';
    const afterDecimal = paddedAmount.slice(-decimals);
    
    const cleanAfterDecimal = afterDecimal.replace(/0+$/, '');
    
    if (cleanAfterDecimal === '') {
      return parseInt(beforeDecimal);
    }
    
    return parseFloat(`${beforeDecimal}.${cleanAfterDecimal}`);
  } catch (error) {
    console.warn("Error calculating token amount:", error);
    return 0;
  }
};

const fetchTokenMetadata = async (mint: string): Promise<TokenMetadata | undefined> => {
  if (metadataCache.has(mint)) {
    return metadataCache.get(mint);
  }
  
  if (KNOWN_TOKENS[mint]) {
    metadataCache.set(mint, KNOWN_TOKENS[mint]);
    return KNOWN_TOKENS[mint];
  }
  
  try {
    const jupiterResponse = await fetch(`https://token.jup.ag/strict`);
    const jupiterTokens = await jupiterResponse.json();
    
    let token = jupiterTokens.find((t: any) => t.address === mint);
    
    if (!token) {
      const allTokensResponse = await fetch(`https://tokens.jup.ag/tokens?tags=verified,community`);
      const allTokens = await allTokensResponse.json();
      token = allTokens.find((t: any) => t.address === mint);
    }
    
    if (token) {
      const metadata: TokenMetadata = {
        name: token.name,
        symbol: token.symbol,
        decimals: token.decimals,
        image: token.logoURI,
        verified: token.tags?.includes('verified') || false
      };
      metadataCache.set(mint, metadata);
      return metadata;
    }
    
    const solanaResponse = await fetch(`https://raw.githubusercontent.com/solana-labs/token-list/main/src/tokens/solana.tokenlist.json`);
    const solanaTokenList = await solanaResponse.json();
    const solanaToken = solanaTokenList.tokens.find((t: any) => t.address === mint);
    
    if (solanaToken) {
      const metadata: TokenMetadata = {
        name: solanaToken.name,
        symbol: solanaToken.symbol,
        decimals: solanaToken.decimals,
        image: solanaToken.logoURI,
        verified: true
      };
      metadataCache.set(mint, metadata);
      return metadata;
    }
    
  } catch (error) {
    console.warn(`Failed to fetch metadata for ${mint}:`, error);
  }
  
  try {
    const connection = new Connection("https://api.mainnet-beta.solana.com", "confirmed");
    const mintPubkey = new PublicKey(mint);
    const mintInfo = await connection.getParsedAccountInfo(mintPubkey);
    const decimals = (mintInfo.value?.data as any)?.parsed?.info?.decimals || 0;
    
    const metadata: TokenMetadata = {
      name: `Unknown Token`,
      symbol: mint.slice(0, 4).toUpperCase(),
      decimals,
      verified: false
    };
    
    metadataCache.set(mint, metadata);
    return metadata;
  } catch (error) {
    console.warn("Failed to get on-chain metadata:", error);
  }
  
  return undefined;
};

const fetchWithTimeout = async (url: string, options: RequestInit = {}, timeoutMs: number = 10000): Promise<Response> => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
};

const fetchTokenPrices = async (mints: string[]): Promise<Record<string, { price: number; change24h?: number }>> => {
  if (mints.length === 0) return {};
  
  const prices: Record<string, { price: number; change24h?: number }> = {};
  const now = Date.now();
  
  const uncachedMints: string[] = [];
  for (const mint of mints) {
    const cached = priceCache.get(mint);
    if (cached && (now - cached.timestamp) < CACHE_DURATION) {
      prices[mint] = { price: cached.price, change24h: cached.change24h };
    } else {
      uncachedMints.push(mint);
    }
  }
  
  if (uncachedMints.length === 0) return prices;
  
  console.log(`Fetching prices for ${uncachedMints.length} tokens...`);
  
  const priceSources = [
    // Source 1: Jupiter Price API v3
    async () => {
      try {
        const jupiterIds = uncachedMints.join(',');
        const response = await fetchWithTimeout(`https://lite-api.jup.ag/price/v3?ids=${jupiterIds}`);
        console.log("jup res: ", response)
        if (!response.ok) {
          throw new Error(`Jupiter API error: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('Jupiter API response:', data);
        
        if (data.data) {
          for (const [mint, priceData] of Object.entries(data.data)) {
            if (priceData && typeof priceData === 'object') {
              const price = (priceData as any).price;
              const change24h = (priceData as any).change24h;
              if (typeof price === 'number' && price > 0) {
                prices[mint] = { price, change24h };
                priceCache.set(mint, { price, change24h, timestamp: now });
                console.log(`Jupiter: ${mint} = $${price}`);
              }
            }
          }
        }
      } catch (error) {
        console.error('Jupiter API failed:', error);
      }
    },
    
    // Source 2: DexScreener API (good for meme coins)
    async () => {
      try {
        const remainingMints = uncachedMints.filter(mint => !prices[mint]);
        if (remainingMints.length === 0) return;
        
        const response = await fetchWithTimeout(`https://api.dexscreener.com/latest/dex/tokens/${remainingMints.join(',')}`);
        
        if (!response.ok) {
          throw new Error(`DexScreener API error: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('DexScreener API response:', data);
        
        if (data.pairs && Array.isArray(data.pairs)) {
          for (const pair of data.pairs) {
            if (pair.baseToken && pair.priceUsd) {
              const mint = pair.baseToken.address;
              const price = parseFloat(pair.priceUsd);
              const change24h = pair.priceChange?.h24 ? parseFloat(pair.priceChange.h24) : undefined;
              
              if (price > 0 && remainingMints.includes(mint)) {
                prices[mint] = { price, change24h };
                priceCache.set(mint, { price, change24h, timestamp: now });
                console.log(`DexScreener: ${mint} = $${price}`);
              }
            }
          }
        }
      } catch (error) {
        console.error('DexScreener API failed:', error);
      }
    },
    
    // Source 3: CoinGecko for major tokens
    async () => {
      try {
        const remainingMints = uncachedMints.filter(mint => !prices[mint]);
        const majorTokens = remainingMints.filter(mint => 
          mint === WSOL_MINT || 
          mint === 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v' || 
          mint === 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB'
        );
        
        if (majorTokens.length === 0) return;
        
        const coingeckoIds = majorTokens.map(mint => {
          if (mint === WSOL_MINT) return 'solana';
          if (mint === 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v') return 'usd-coin';
          if (mint === 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB') return 'tether';
          return null;
        }).filter(Boolean);
        
        if (coingeckoIds.length > 0) {
          const response = await fetchWithTimeout(
            `https://api.coingecko.com/api/v3/simple/price?ids=${coingeckoIds.join(',')}&vs_currencies=usd&include_24hr_change=true`
          );
          
          if (!response.ok) {
            throw new Error(`CoinGecko API error: ${response.status}`);
          }
          
          const cgData = await response.json();
          console.log('CoinGecko API response:', cgData);
          
          if (cgData.solana && majorTokens.includes(WSOL_MINT)) {
            const price = cgData.solana.usd;
            const change24h = cgData.solana.usd_24h_change;
            prices[WSOL_MINT] = { price, change24h };
            priceCache.set(WSOL_MINT, { price, change24h, timestamp: now });
            console.log(`CoinGecko: SOL = $${price}`);
          }
          
          if (cgData['usd-coin'] && majorTokens.includes('EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v')) {
            const price = cgData['usd-coin'].usd;
            const change24h = cgData['usd-coin'].usd_24h_change;
            prices['EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'] = { price, change24h };
            priceCache.set('EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', { price, change24h, timestamp: now });
            console.log(`CoinGecko: USDC = $${price}`);
          }
          
          if (cgData.tether && majorTokens.includes('Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB')) {
            const price = cgData.tether.usd;
            const change24h = cgData.tether.usd_24h_change;
            prices['Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB'] = { price, change24h };
            priceCache.set('Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB', { price, change24h, timestamp: now });
            console.log(`CoinGecko: USDT = $${price}`);
          }
        }
      } catch (error) {
        console.error('CoinGecko API failed:', error);
      }
    }
  ];
  
  await Promise.all(priceSources.map(source => source()));

  const foundPrices = Object.keys(prices).length;
  const totalRequested = uncachedMints.length;
  console.log(`Price fetching complete: ${foundPrices}/${totalRequested} prices found`);
  
  uncachedMints.forEach(mint => {
    if (!prices[mint]) {
      console.warn(`No price found for token: ${mint}`);
      priceCache.set(mint, { price: 0, timestamp: now });
    }
  });
  
  return prices;
};

export const calculatePortfolioValue = (tokens: Token[]): { totalValue: number; totalChange24h: number } => {
  let totalValue = 0;
  let totalChange24h = 0;
  let totalValueYesterday = 0;
  
  tokens.forEach(token => {
    if (token.value) {
      totalValue += token.value;
      
      if (token.price && token.priceChange24h !== undefined) {
        const yesterdayPrice = token.price / (1 + (token.priceChange24h / 100));
        const yesterdayValue = token.uiAmount * yesterdayPrice;
        totalValueYesterday += yesterdayValue;
      }
    }
  });
  
  if (totalValueYesterday > 0) {
    totalChange24h = ((totalValue - totalValueYesterday) / totalValueYesterday) * 100;
  }
  
  return { totalValue, totalChange24h };
};

let tokenBalanceCache: { tokens: Token[]; timestamp: number; walletAddress: string } | null = null;
const TOKEN_CACHE_DURATION = 30000;

export async function getTokenBalances(walletAddress: string, forceRefresh = false): Promise<Token[]> {
  const now = Date.now();
  
  if (!forceRefresh && tokenBalanceCache && 
      tokenBalanceCache.walletAddress === walletAddress &&
      (now - tokenBalanceCache.timestamp) < TOKEN_CACHE_DURATION) {
    console.log("Returning cached token balances");
    return tokenBalanceCache.tokens;
  }
  
  const connection = new Connection("https://api.mainnet-beta.solana.com", "confirmed");
  const tokensMap = new Map<string, { amount: number; decimals: number; accountCount: number }>();
  
  try {
    const publicKey = new PublicKey(walletAddress);
    console.log(`Fetching fresh tokens for wallet: ${walletAddress}`);
    
    // Fetch both TOKEN_PROGRAM_ID and TOKEN_2022_PROGRAM_ID accounts
    const [tokenAccounts, token2022Accounts] = await Promise.all([
      connection.getTokenAccountsByOwner(publicKey, { programId: TOKEN_PROGRAM_ID }),
      connection.getTokenAccountsByOwner(publicKey, { programId: TOKEN_2022_PROGRAM_ID })
    ]);
    
    const allAccounts = [...tokenAccounts.value, ...token2022Accounts.value];
    console.log(`Found ${allAccounts.length} token accounts (${tokenAccounts.value.length} SPL + ${token2022Accounts.value.length} TOKEN-2022)`);
    
    await Promise.all(
      allAccounts.map(async ({ account }) => {
        try {
          const data = Buffer.from(account.data);
          const decoded = AccountLayout.decode(data);
          const mint = new PublicKey(decoded.mint);
          const mintStr = mint.toBase58();
          
          if (decoded.state !== 1) {
            console.log(`Skipping uninitialized account for mint: ${mintStr}`);
            return;
          }
          
          const metadata = await fetchTokenMetadata(mintStr);
          const decimals = metadata?.decimals || 0;
          
          const uiAmount = calculateTokenAmount(decoded.amount, decimals);
          
          const minBalance = getMinimumBalance(decimals);
          if (uiAmount < minBalance) {
            console.log(`Filtered out dust amount: ${mintStr} (${uiAmount} < ${minBalance})`);
            return;
          }
          
          if (isSpamToken(mintStr, metadata)) {
            console.log(`Filtered out spam token: ${mintStr} (${metadata?.symbol})`);
            return;
          }
          
          if (tokensMap.has(mintStr)) {
            const existing = tokensMap.get(mintStr)!;
            existing.amount += uiAmount;
            existing.accountCount += 1;
          } else {
            tokensMap.set(mintStr, { amount: uiAmount, decimals, accountCount: 1 });
          }
        } catch (error) {
          console.warn("Error processing token account:", error);
        }
      })
    );
    
    // Add native SOL
    const lamports = await connection.getBalance(publicKey);
    const solAmount = lamports / LAMPORTS_PER_SOL;
    if (solAmount > getMinimumBalance(9)) {
      tokensMap.set(WSOL_MINT, {
        amount: solAmount,
        decimals: 9,
        accountCount: 1
      });
    }
    
    console.log(`Processing ${tokensMap.size} unique tokens after filtering`);
    
    // Build final tokens array
    const tokens: Token[] = [];
    const mints = Array.from(tokensMap.keys());
    
    for (const mint of mints) {
      const { amount, decimals } = tokensMap.get(mint)!;
      const metadata = await fetchTokenMetadata(mint);
      
      const token: Token = {
        mint,
        amount: amount.toString(),
        decimals: metadata?.decimals || decimals,
        uiAmount: amount,
        metadata,
      };
      
      tokens.push(token);
    }
    
    console.log("Fetching prices...");
    const prices = await fetchTokenPrices(mints);
    
    const finalTokens: Token[] = [];
    
    for (const token of tokens) {
      const priceData = prices[token.mint];
      if (priceData && priceData.price > 0) {
        token.price = priceData.price;
        token.value = token.uiAmount * priceData.price;
        token.priceChange24h = priceData.change24h;
        
        const isMajorToken = [
          WSOL_MINT,
          'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', // USDC
          'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB'  // USDT
        ].includes(token.mint);
        
        if (token.value < MIN_BALANCE_THRESHOLDS.MIN_USD_VALUE && !isMajorToken) {
          console.log(`Filtered out low value token: ${token.metadata?.symbol} ($${token.value.toFixed(4)})`);
          continue;
        }
      }
      
      finalTokens.push(token);
    }
    
    // Sort by value (highest first), then by amount
    finalTokens.sort((a, b) => {
      if (a.value && b.value) return b.value - a.value;
      if (a.value && !b.value) return -1;
      if (!a.value && b.value) return 1;
      return b.uiAmount - a.uiAmount;
    });
    
    console.log(`Returning ${finalTokens.length} tokens after all filtering`);
    
    tokenBalanceCache = {
      tokens: finalTokens,
      timestamp: now,
      walletAddress
    };
    
    return finalTokens;
    
  } catch (err) {
    console.error("Failed to fetch token balances:", err);
    return tokenBalanceCache?.tokens || [];
  }
}