import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { JSX } from "react";
import { useWallet } from "@/context/WalletContext";

export default function PortfolioSummary(): JSX.Element {
  const { 
    walletData, 
    totalPortfolioValueUsd, 
    totalTokenCount, 
    totalNFTCount, 
    change24h, 
    isLoading 
  } = useWallet();

  const formatValue = (value: number): string => {
    if (isLoading) return "Loading...";
    if (!value || value === 0) return "$0.00";
    
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(value);
  };

  const changeColor: string = change24h >= 0 ? "#4ADE80" : "#F87171";

  return (
    <LinearGradient
      colors={["#4ECDC440", "#26A69A20"]}
      style={styles.container}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Total Portfolio Value</Text>
        <TouchableOpacity style={styles.eyeButton}>
          <MaterialCommunityIcons name="eye-outline" size={20} color="#888" />
        </TouchableOpacity>
      </View>

      <Text style={styles.totalValue}>
        {formatValue(totalPortfolioValueUsd)}
      </Text>
            
      <View style={styles.changeContainer}>
        <MaterialCommunityIcons 
          name={change24h >= 0 ? "trending-up" : "trending-down"}
          size={16}
          color={changeColor}
        />
        <Text style={[styles.changeText, { color: changeColor }]}>
          {change24h >= 0 ? '+' : ''}{change24h.toFixed(2)}% (24h)
        </Text>
      </View>

      <View style={styles.stats}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{walletData.length}</Text>
          <Text style={styles.statLabel}>Wallets</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{totalTokenCount}</Text>
          <Text style={styles.statLabel}>Tokens</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{totalNFTCount}</Text>
          <Text style={styles.statLabel}>NFTs</Text>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: "rgba(78, 205, 196, 0.15)",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  title: {
    color: "#888",
    fontSize: 14,
    fontWeight: "500",
  },
  eyeButton: {
    padding: 4,
  },
  totalValue: {
    color: "white",
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: 8,
  },
  changeContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    gap: 4,
  },
  changeText: {
    fontSize: 14,
    fontWeight: "500",
  },
  stats: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  statItem: {
    alignItems: "center",
    flex: 1,
  },
  statValue: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },
  statLabel: {
    color: "#888",
    fontSize: 12,
    marginTop: 4,
  },
  divider: {
    width: 1,
    height: 24,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
});