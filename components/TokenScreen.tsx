import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
} from "react-native";
import { getTokenBalances } from "@/utils/getSplTokens";
import { useWallet } from "@/context/WalletContext"; 
import Header from "./Header";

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

export default function TokenScreen() {
  const [tokens, setTokens] = useState<Token[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [totalValue, setTotalValue] = useState(0);
  const [totalChange24h, setTotalChange24h] = useState(0);
  const [selectedTokenMint, setSelectedTokenMint] = useState<string | null>(null);

  const { walletData } = useWallet();
  
  const walletAddress = walletData.length > 0 ? walletData[0].address : null;

  const fetchTokens = async (isRefresh = false) => {
    if (!walletAddress) {
      console.warn("No wallet address found");
      setLoading(false);
      setRefreshing(false);
      return;
    }

    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      console.log("Fetching token balances for:", walletAddress);
      const fetchedTokens = await getTokenBalances(walletAddress);
      setTokens(fetchedTokens);

      if (fetchedTokens.length > 0 && !selectedTokenMint) {
        setSelectedTokenMint(fetchedTokens[0].mint);
      }

      let total = 0;
      let totalChangeValue = 0;

      fetchedTokens.forEach((token) => {
        if (token.value) {
          total += token.value;
          if (token.priceChange24h && token.price) {
            const yesterdayPrice =
              token.price / (1 + token.priceChange24h / 100);
            const yesterdayValue = token.uiAmount * yesterdayPrice;
            totalChangeValue += token.value - yesterdayValue;
          }
        }
      });

      setTotalValue(total);
      setTotalChange24h(
        total > 0 ? (totalChangeValue / (total - totalChangeValue)) * 100 : 0
      );

      console.log(
        `Loaded ${fetchedTokens.length} tokens, total value: $${total.toFixed(2)}`
      );
    } catch (error) {
      console.error("Error fetching tokens:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (walletAddress) {
      fetchTokens();
    }
  }, [walletAddress]); 

  const formatPrice = (price: number) => {
    if (price === 0) return "$0.00";
    if (price < 0.000001) return `$${price.toExponential(2)}`;
    if (price < 0.01) return `$${price.toFixed(6)}`;
    if (price < 1) return `$${price.toFixed(4)}`;
    if (price < 1000) return `$${price.toFixed(2)}`;
    if (price < 1000000) return `$${(price / 1000).toFixed(1)}K`;
    return `$${(price / 1000000).toFixed(2)}M`;
  };

  const formatValue = (value: number) => {
    if (value === 0) return "$0.00";
    if (value < 0.01) return `$${value.toFixed(6)}`;
    if (value < 1) return `$${value.toFixed(4)}`;
    if (value < 1000) return `$${value.toFixed(2)}`;
    if (value < 1000000) return `$${(value / 1000).toFixed(1)}K`;
    return `$${(value / 1000000).toFixed(2)}M`;
  };

  const formatAmount = (amount: number) => {
    if (amount === 0) return "0";
    if (amount < 0.000001) return amount.toExponential(2);
    if (amount < 0.01) return amount.toFixed(6);
    if (amount < 1) return amount.toFixed(4);
    if (amount < 1000) return amount.toFixed(2);
    if (amount < 1000000) return `${(amount / 1000).toFixed(1)}K`;
    if (amount < 1000000000) return `${(amount / 1000000).toFixed(1)}M`;
    return `${(amount / 1000000000).toFixed(1)}B`;
  };

  const formatPercentage = (percentage: number) => {
    const sign = percentage >= 0 ? "+" : "";
    return `${sign}${percentage.toFixed(2)}%`;
  };

  const getChangeColor = (change: number) => {
    if (change > 0) return "#00FF87";
    if (change < 0) return "#FF4757";
    return "#888";
  };

  const renderToken = ({ item, index }: { item: Token; index: number }) => (
    <TouchableOpacity
      style={[
        styles.tokenItem,
        (item.mint === selectedTokenMint ||
          (selectedTokenMint === null && index === 0)) &&
          styles.firstToken,
      ]}
      onPress={() => setSelectedTokenMint(item.mint)}
    >
      <View style={styles.tokenLeft}>
        <View style={styles.imageContainer}>
          <Image
            source={{
              uri:
                item.metadata?.image ||
                "https://via.placeholder.com/40x40/333/666?text=?",
            }}
            style={styles.tokenImage}
            defaultSource={{
              uri: "https://via.placeholder.com/40x40/333/666?text=?",
            }}
          />
          {item.metadata?.verified && (
            <View style={styles.verifiedBadge}>
              <Text style={styles.verifiedText}>✓</Text>
            </View>
          )}
        </View>

        <View style={styles.tokenInfo}>
          <Text style={styles.tokenSymbol}>
            {item.metadata?.symbol || "UNKNOWN"}
          </Text>
          <Text style={styles.tokenName} numberOfLines={1}>
            {item.metadata?.name ||
              `${item.mint.slice(0, 4)}...${item.mint.slice(-4)}`}
          </Text>
          <Text style={styles.tokenAmount}>
            {formatAmount(item.uiAmount)} {item.metadata?.symbol || ""}
          </Text>
        </View>
      </View>

      <View style={styles.tokenCenter}>
        {item.priceChange24h !== undefined && (
          <Text
            style={[
              styles.priceChange,
              { color: getChangeColor(item.priceChange24h) },
            ]}
          >
            {formatPercentage(item.priceChange24h)}
          </Text>
        )}
      </View>

      <View style={styles.tokenRight}>
        {item.value ? (
          <>
            <Text style={styles.tokenValue}>{formatValue(item.value)}</Text>
            {item.price && (
              <Text style={styles.tokenPrice}>{formatPrice(item.price)}</Text>
            )}
          </>
        ) : (
          <Text style={styles.noPrice}>No price</Text>
        )}
      </View>
    </TouchableOpacity>
  );

  if (!walletAddress) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4ECDC4" />
        <Text style={styles.loadingText}>No wallet connected</Text>
        <Text style={styles.loadingSubtext}>
          Please connect a wallet to view tokens
        </Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4ECDC4" />
        <Text style={styles.loadingText}>Loading portfolio...</Text>
        <Text style={styles.loadingSubtext}>
          Fetching token data and prices
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Header />
        <Text style={styles.walletAddress}>
          {walletAddress.slice(0, 4)}...{walletAddress.slice(-4)}
        </Text>

        {totalValue > 0 && (
          <View style={styles.portfolioValue}>
            <Text style={styles.totalValue}>{formatValue(totalValue)}</Text>
            {totalChange24h && (
              <Text
                style={[
                  styles.totalChange,
                  { color: getChangeColor(totalChange24h) },
                ]}
              >
                {formatPercentage(totalChange24h)}
              </Text>
            )}
          </View>
        )}
      </View>

      <FlatList
        data={tokens}
        renderItem={renderToken}
        keyExtractor={(item) => item.mint}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchTokens(true)}
            tintColor="#4ECDC4"
            colors={["#4ECDC4"]}
          />
        }
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No tokens found</Text>
            <Text style={styles.emptySubtext}>Pull to refresh</Text>
          </View>
        }
        ListHeaderComponent={
          tokens.length > 0 ? (
            <Text style={styles.tokenCount}>
              {tokens.length} token{tokens.length !== 1 ? "s" : ""}
            </Text>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0a0a0a",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#0a0a0a",
  },
  loadingText: {
    color: "white",
    marginTop: 16,
    fontSize: 16,
    fontWeight: "600",
  },
  loadingSubtext: {
    color: "#888",
    marginTop: 4,
    fontSize: 12,
  },
  header: {
    padding: 60,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#222",
  },
  headerTitle: {
    color: "white",
    fontSize: 28,
    fontWeight: "bold",
    paddingTop: 50,
    marginBottom: 4,
  },
  walletAddress: {
    color: "#666",
    fontSize: 12,
    fontFamily: "monospace",
    marginBottom: 12,
  },
  portfolioValue: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 12,
  },
  totalValue: {
    color: "white",
    fontSize: 24,
    fontWeight: "bold",
  },
  totalChange: {
    fontSize: 16,
    fontWeight: "600",
  },
  tokenCount: {
    color: "#888",
    fontSize: 12,
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  listContainer: {
    padding: 16,
  },
  tokenItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#111",
    padding: 16,
    marginBottom: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#222",
  },
  firstToken: {
    borderColor: "#4ECDC4",
    borderWidth: 1,
  },
  tokenLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 2,
    minWidth: 0,
  },
  imageContainer: {
    position: "relative",
    marginRight: 12,
  },
  tokenImage: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#333",
  },
  verifiedBadge: {
    position: "absolute",
    bottom: -2,
    right: -2,
    backgroundColor: "#4ecdc5d6",
    borderRadius: 8,
    width: 16,
    height: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  verifiedText: {
    color: "white",
    fontSize: 8,
    fontWeight: "bold",
  },
  tokenInfo: {
    flex: 1,
  },
  tokenHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 2,
  },
  tokenSymbol: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  priceChange: {
    fontSize: 12,
    fontWeight: "600",
  },
  tokenName: {
    color: "#888",
    fontSize: 12,
    marginBottom: 4,
  },
  tokenAmount: {
    color: "#ccc",
    fontSize: 12,
    fontFamily: "monospace",
  },
  tokenRight: {
    alignItems: "flex-end",
    justifyContent: "center",
    flex: 1,
    minWidth: 0,
  },
  tokenValue: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  tokenPrice: {
    color: "#888",
    fontSize: 12,
    marginTop: 2,
  },
  noPrice: {
    color: "#666",
    fontSize: 12,
    fontStyle: "italic",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  emptyText: {
    color: "#888",
    fontSize: 16,
    marginBottom: 4,
  },
  emptySubtext: {
    color: "#666",
    fontSize: 12,
  },
  tokenCenter: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
    paddingHorizontal: 4,
  },
});