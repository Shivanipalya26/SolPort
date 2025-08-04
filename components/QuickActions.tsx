import { View, Text, Pressable, StyleSheet, Alert } from "react-native";
import { MaterialCommunityIcons, Ionicons } from "@expo/vector-icons";
import { LinearGradient } from 'expo-linear-gradient';
import { JSX } from "react";
import { useWallet } from "@/context/WalletContext";

interface QuickAction {
  id: string;
  title: string;
  icon: string;
  iconType: 'MaterialCommunityIcons' | 'Ionicons';
  colors: string[];
  bgColor: string;
}

interface QuickActionsProps {
  onNavigateToSend?: () => void;
  onNavigateToReceive?: () => void;
  onNavigateToSwap?: () => void;
  onNavigateToStake?: () => void;
}

export default function QuickActions({ 
  onNavigateToSend,
  onNavigateToReceive,
  onNavigateToSwap,
  onNavigateToStake
}: QuickActionsProps): JSX.Element {
  const { walletData, isLoading } = useWallet();
  const ownedWallet = walletData.find(wallet => wallet.type === 'owned' && wallet.connected);
  const hasWallet = !!ownedWallet;
  const walletBalance = hasWallet ? parseFloat(ownedWallet.balance) : 0;
  const actions: QuickAction[] = [
    {
      id: 'send',
      title: 'Send',
      icon: 'send',
      iconType: 'MaterialCommunityIcons',
      colors: ['#4ECDC4', '#26A69A'],
      bgColor: 'rgba(78, 80, 205, 0.1)',
    },
    {
      id: 'receive',
      title: 'Receive',
      icon: 'qr-code-outline',
      iconType: 'Ionicons',
      colors: ['#4ECDC4', '#26A69A'],
      bgColor: 'rgba(78, 205, 196, 0.1)',
    },
    {
      id: 'swap',
      title: 'Swap',
      icon: 'swap-horizontal',
      iconType: 'MaterialCommunityIcons',
      colors: ['#4ECDC4', '#26A69A'],
      bgColor: 'rgba(78, 205, 196, 0.1)',
    },
    {
      id: 'stake',
      title: 'Stake',
      icon: 'trending-up',
      iconType: 'MaterialCommunityIcons',
      colors: ['#4ECDC4', '#26A69A'],
      bgColor: 'rgba(78, 205, 196, 0.1)',
    },
  ];

  const handleActionPress = (actionId: string): void => {
    if (!hasWallet) {
      Alert.alert(
        "Wallet Required",
        "You need to connect or create a wallet to use this feature.",
        [{ text: "OK", style: "default" }]
      );
      return;
    }

    switch (actionId) {
      case 'send':
        if (walletBalance <= 0) {
          Alert.alert(
            "Insufficient Balance",
            "You need funds in your wallet to send tokens.",
            [{ text: "OK", style: "default" }]
          );
          return;
        }
        onNavigateToSend?.();
        break;
      
      case 'receive':
        onNavigateToReceive?.();
        break;
      
      case 'swap':
        if (walletBalance <= 0) {
          Alert.alert(
            "Insufficient Balance",
            "You need funds in your wallet to swap tokens.",
            [{ text: "OK", style: "default" }]
          );
          return;
        }
        onNavigateToSwap?.();
        break;
      
      case 'stake':
        if (walletBalance <= 0) {
          Alert.alert(
            "Insufficient Balance",
            "You need funds in your wallet to stake tokens.",
            [{ text: "OK", style: "default" }]
          );
          return;
        }
        onNavigateToStake?.();
        break;
      
      default:
        console.log(`${actionId} pressed`);
    }
  };

  const renderIcon = (action: QuickAction): JSX.Element => {
    const IconComponent = action.iconType === 'MaterialCommunityIcons' 
      ? MaterialCommunityIcons 
      : Ionicons;
    
    const iconColor = hasWallet ? "#4ECDC4" : "#666666";
    
    return (
      <IconComponent 
        name={action.icon as any} 
        size={24} 
        color={iconColor} 
      />
    );
  };

  const getActionOpacity = (actionId: string): number => {
    if (!hasWallet) return 0.5;
    if ((actionId === 'send' || actionId === 'swap' || actionId === 'stake') && walletBalance <= 0) {
      return 0.6;
    }
    return 1.0;
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Quick Actions</Text>
        <View style={styles.headerAccent} />
      </View>
      
      {!hasWallet && !isLoading && (
        <View style={styles.warningContainer}>
          <MaterialCommunityIcons name="wallet-outline" size={16} color="#FFA726" />
          <Text style={styles.warningText}>
            {walletData.length > 0 && walletData[0].type === 'watch-only' 
              ? "Connect an owned wallet to access all features" 
              : "Connect wallet to access all features"
            }
          </Text>
        </View>
      )}
      
      {isLoading && (
        <View style={styles.loadingContainer}>
          <MaterialCommunityIcons name="loading" size={16} color="#4ECDC4" />
          <Text style={styles.loadingText}>Loading wallet data...</Text>
        </View>
      )}
      
      <View style={styles.actionsGrid}>
        {actions.map((action, index) => (
          <Pressable
            key={action.id}
            style={({ pressed }) => [
              styles.actionButton,
              { marginLeft: index > 0 ? 12 : 0 },
              { opacity: getActionOpacity(action.id) },
              pressed && styles.actionButtonPressed
            ]}
            onPress={() => handleActionPress(action.id)}
            android_ripple={{ color: 'rgba(78, 205, 196, 0.2)' }}
          >
            <LinearGradient
              colors={hasWallet ? 
                ['rgba(26, 47, 47, 0.4)', 'rgba(26, 47, 47, 0.2)'] :
                ['rgba(26, 47, 47, 0.2)', 'rgba(26, 47, 47, 0.1)']
              }
              style={styles.actionGradient}
            >
              <View style={styles.iconContainer}>
                
                  {renderIcon(action)}
              </View>
              <Text style={[
                styles.actionTitle,
                { color: hasWallet ? "#FFFFFF" : "#AAAAAA" }
              ]}>
                {action.title}
              </Text>

              <View style={[
                styles.glowAccent,
                { backgroundColor: hasWallet ? "rgba(78, 205, 196, 0.3)" : "rgba(102, 102, 102, 0.2)" }
              ]} />
            </LinearGradient>
          </Pressable>
        ))}
      </View>

      {hasWallet && ownedWallet && (
        <View style={styles.walletStatus}>
          <MaterialCommunityIcons name="check-circle" size={14} color="#4ECDC4" />
          <Text style={styles.walletStatusText}>
            {ownedWallet.name} Connected • Balance: {ownedWallet.balance} SOL
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 28,
  },
  header: {
    marginBottom: 16,
    position: "relative",
  },
  title: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
    letterSpacing: 0.3,
  },
  headerAccent: {
    position: "absolute",
    bottom: -4,
    left: 0,
    width: 30,
    height: 2,
    backgroundColor: "#4ECDC4",
    borderRadius: 1,
  },
  warningContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 167, 38, 0.1)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "rgba(255, 167, 38, 0.2)",
  },
  warningText: {
    color: "#FFA726",
    fontSize: 13,
    marginLeft: 8,
    flex: 1,
  },
  actionsGrid: {
    flexDirection: "row",
    marginBottom: 12,
  },
  actionButton: {
    flex: 1,
    borderRadius: 10,
    overflow: "hidden",
  },
  actionButtonPressed: {
    transform: [{ scale: 0.98 }],
  },
  actionGradient: {
    padding: 20,
    alignItems: "center",
    minHeight: 90,
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(78, 205, 196, 0.15)",
    position: "relative",
  },
  iconContainer: {
    marginBottom: 12,
    
  },
  iconBackground: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(78, 205, 196, 0.2)",
    shadowColor: "#4ecdc5",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  actionTitle: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center",
  },
  glowAccent: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: "rgba(78, 205, 196, 0.3)",
  },
  walletStatus: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
  },
  walletStatusText: {
    color: "#4ECDC4",
    fontSize: 12,
    marginLeft: 6,
    fontWeight: "500",
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(78, 205, 196, 0.1)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "rgba(78, 205, 196, 0.2)",
  },
  loadingText: {
    color: "#4ECDC4",
    fontSize: 13,
    marginLeft: 8,
    flex: 1,
  },
  watchOnlyStatus: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
  },
  watchOnlyText: {
    color: "#FFA726",
    fontSize: 12,
    marginLeft: 6,
    fontWeight: "500",
  },
});