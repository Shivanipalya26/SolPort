import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Pressable,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useState, useCallback, JSX } from "react";
import PortfolioSummary from "@/components/PortfolioSummary";
import QuickActions from "@/components/QuickActions";
import { useWallet } from "@/context/WalletContext";
import Header from "./Header";

export default function DashboardScreen(): JSX.Element {
  const { walletData, refreshWalletData, totalPortfolioValueUsd, isLoading } =
    useWallet();
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [activeWalletIndex, setActiveWalletIndex] = useState<number>(0);

  const onRefresh = useCallback(async (): Promise<void> => {
    setRefreshing(true);
    try {
      await refreshWalletData();
    } catch (error) {
      console.error("Failed to refresh:", error);
    } finally {
      setRefreshing(false);
    }
  }, [refreshWalletData]);

 const enhancedWalletData = walletData;

  const ownedWallets = enhancedWalletData.filter((w) => w.type === "owned");
  const watchOnlyWallets = enhancedWalletData.filter(
    (w) => w.type === "watch-only"
  );

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#0a0a0a" />
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingTop: 60,
            paddingBottom: 100,
          }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#4ECDC4"
              colors={["#4ECDC4"]}
            />
          }
        >
          <Header />
          <PortfolioSummary />
          <QuickActions />

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>All Wallets</Text>
              <View style={styles.walletStats}>
                <View style={styles.walletStatItem}>
                  <View
                    style={[styles.statusDot, { backgroundColor: "#00FF87" }]}
                  />
                  <Text style={styles.walletStatText}>
                    {ownedWallets.length} Owned
                  </Text>
                </View>
                <View style={styles.walletStatItem}>
                  <View
                    style={[styles.statusDot, { backgroundColor: "#4ECDC4" }]}
                  />
                  <Text style={styles.walletStatText}>
                    {watchOnlyWallets.length} Watch-Only
                  </Text>
                </View>
              </View>
            </View>

            {enhancedWalletData.length === 0 ? (
              <View style={styles.emptyState}>
                <View style={styles.emptyStateIconContainer}>
                  <View style={styles.emptyStateIconGradient}>
                    <MaterialCommunityIcons
                      name="wallet-plus-outline"
                      size={48}
                      color="#4ECDC4"
                    />
                  </View>
                </View>
                <Text style={styles.emptyStateTitle}>No Wallets Connected</Text>
                <Text style={styles.emptyStateSubtitle}>
                  Connect your Solana wallet to the native Web3 mobile
                  experience
                </Text>
                <TouchableOpacity style={styles.addWalletButton}>
                  <View style={styles.addWalletGradient}>
                    <Ionicons name="add" size={20} color="white" />
                    <Text style={styles.addWalletText}>Connect Wallet</Text>
                  </View>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.walletsContainer}>
                {enhancedWalletData.map((wallet, index) => (
                  <TouchableOpacity
                    key={wallet.address || index}
                    style={[
                      styles.walletCardWrapper,
                      index === activeWalletIndex &&
                        styles.activeWalletCardWrapper,
                      index === 0 && styles.firstWalletCard,
                      index === enhancedWalletData.length - 1 &&
                        styles.lastWalletCard,
                    ]}
                    onPress={() => setActiveWalletIndex(index)}
                  >
                    <View style={styles.walletCardContent}>
                      <View style={styles.walletCardHeader}>
                        <View style={styles.walletCardInfo}>
                          <View style={styles.walletCardNameRow}>
                            <View
                              style={[
                                styles.statusDot,
                                {
                                  backgroundColor:
                                    wallet.type === "owned"
                                      ? wallet.connected
                                        ? "#00FF87"
                                        : "#FF9500"
                                      : "#4ECDC4",
                                },
                              ]}
                            />
                            <Text style={styles.walletCardName}>
                              {wallet.name}
                            </Text>
                            <View
                              style={[
                                styles.walletTypeBadgeSmall,
                                {
                                  backgroundColor:
                                    wallet.type === "owned"
                                      ? "rgba(0, 255, 135, 0.1)"
                                      : "rgba(0, 212, 255, 0.1)",
                                  borderColor:
                                    wallet.type === "owned"
                                      ? "#00FF87"
                                      : "#4ECDC4",
                                },
                              ]}
                            >
                              <Text
                                style={[
                                  styles.walletTypeBadgeSmallText,
                                  {
                                    color:
                                      wallet.type === "owned"
                                        ? "#00FF87"
                                        : "#4ECDC4",
                                  },
                                ]}
                              >
                                {wallet.type === "owned" ? "Owned" : "Watch"}
                              </Text>
                            </View>
                          </View>
                          <Text style={styles.walletCardAddress}>
                            {wallet.address?.slice(0, 6)}...
                            {wallet.address?.slice(-6)}
                          </Text>
                        </View>
                        {index === activeWalletIndex && (
                          <View style={styles.activeIndicator}>
                            <Ionicons
                              name="checkmark-circle"
                              size={20}
                              color="#4ECDC4"
                            />
                          </View>
                        )}
                      </View>
                      <View style={styles.walletCardFooter}>
                        <Text style={styles.walletBalance}>
                          ${totalPortfolioValueUsd.toFixed(4) || '0.0000'}
                        </Text>
                        <View style={styles.walletConnectionStatus}>
                          {wallet.type === "owned" && (
                            <Text
                              style={[
                                styles.connectionStatusText,
                                {
                                  color: wallet.connected
                                    ? "#00FF87"
                                    : "#FF9500",
                                },
                              ]}
                            >
                              {wallet.connected ? "Connected" : "Disconnected"}
                            </Text>
                          )}
                        </View>
                      </View>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {enhancedWalletData.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Recent Activity</Text>
                <TouchableOpacity style={styles.viewAllButton}>
                  <Text style={styles.viewAllText}>View All</Text>
                  <Ionicons name="chevron-forward" size={16} color="#4ECDC4" />
                </TouchableOpacity>
              </View>

              <View style={styles.activityCard}>
                <View style={styles.activityIconContainer}>
                  <View style={styles.activityIconGradient}>
                    <MaterialCommunityIcons
                      name="history"
                      size={24}
                      color="#4ECDC4"
                    />
                  </View>
                </View>
                <Text style={styles.noActivityText}>No recent activity</Text>
                <Text style={styles.noActivitySubtext}>
                  Your Solana transactions will appear here
                </Text>
              </View>
            </View>
          )}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Native Features</Text>
            <View style={styles.featuresGrid}>
              <Pressable style={styles.featureCard}>
                <View style={styles.featureIconContainer}>
                  <MaterialCommunityIcons
                    name="shield-lock"
                    size={24}
                    color="#4ECDC4"
                  />
                </View>
                <Text style={styles.featureTitle}>Seed Vault</Text>
                <Text style={styles.featureSubtitle}>Hardware secured</Text>
              </Pressable>

              <Pressable style={styles.featureCard}>
                <View style={styles.featureIconContainer}>
                  <MaterialCommunityIcons
                    name="storefront-outline"
                    size={24}
                    color="#4ECDC4"
                  />
                </View>
                <Text style={styles.featureTitle}>dApp Store</Text>
                <Text style={styles.featureSubtitle}>Native Web3 apps</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0a0a0a",
  },
  section: {
    marginBottom: 28,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    color: "white",
    fontSize: 18,
    fontWeight: "600",
    letterSpacing: 0.3,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  walletStats: {
    flexDirection: "row",
    gap: 12,
  },
  walletStatItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  walletStatText: {
    color: "#888",
    fontSize: 12,
    marginLeft: 6,
  },
  viewAllButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  viewAllText: {
    color: "#4ECDC4",
    fontSize: 14,
    fontWeight: "500",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 48,
    paddingHorizontal: 24,
    backgroundColor: "#111",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#222",
  },
  emptyStateIconContainer: {
    marginBottom: 20,
  },
  emptyStateIconGradient: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(0, 212, 255, 0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  emptyStateTitle: {
    color: "white",
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
  },
  emptyStateSubtitle: {
    color: "#888",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 28,
  },
  addWalletButton: {
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#4ECDC4",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 12,
  },
  addWalletGradient: {
    backgroundColor: "#4ECDC4",
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 16,
  },
  addWalletText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  activityCard: {
    backgroundColor: "#111",
    borderRadius: 16,
    padding: 28,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#222",
  },
  activityIconContainer: {
    marginBottom: 16,
  },
  activityIconGradient: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(0, 212, 255, 0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  noActivityText: {
    color: "white",
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 6,
  },
  noActivitySubtext: {
    color: "#888",
    fontSize: 14,
  },
  featuresGrid: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
    marginBottom: 16,
  },
  featureCard: {
    flex: 1,
    backgroundColor: "#111",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#222",
  },
  featureIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(0, 212, 255, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  featureTitle: {
    color: "white",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 4,
  },
  featureSubtitle: {
    color: "#888",
    fontSize: 12,
    textAlign: "center",
  },
  walletsContainer: {
    gap: 12,
  },
  walletCardWrapper: {
    backgroundColor: "#111",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#222",
    overflow: "hidden",
  },
  activeWalletCardWrapper: {
    borderColor: "#4ECDC4",
  },
  firstWalletCard: {
    // Additional styling for first wallet if needed
  },
  lastWalletCard: {
    marginBottom: 8,
  },
  walletCardContent: {
    padding: 16,
  },
  walletCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  walletCardInfo: {
    flex: 1,
  },
  walletCardNameRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  walletCardName: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
    marginRight: 8,
  },
  walletTypeBadgeSmall: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
  },
  walletTypeBadgeSmallText: {
    fontSize: 10,
    fontWeight: "600",
  },
  walletCardAddress: {
    color: "#666",
    fontSize: 12,
    fontFamily: "monospace",
    marginLeft: 16,
  },
  activeIndicator: {
    marginLeft: 8,
  },
  walletCardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  walletBalance: {
    color: "white",
    fontSize: 14,
    fontWeight: "600",
  },
  walletConnectionStatus: {
    alignItems: "flex-end",
  },
  connectionStatusText: {
    fontSize: 10,
    fontWeight: "500",
  },
});