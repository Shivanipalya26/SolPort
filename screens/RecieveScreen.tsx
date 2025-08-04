import { useWallet } from "@/context/WalletContext";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { TouchableOpacity, Alert, Text, StyleSheet } from "react-native";
import { View } from "react-native-reanimated/lib/typescript/Animated";

export function ReceiveScreen() {
  const navigation = useNavigation();
  const { walletData } = useWallet();
  
  const ownedWallet = walletData.find(wallet => wallet.type === 'owned') || walletData[0];
  const walletAddress = ownedWallet?.address || '';

  const copyToClipboard = async () => {
    Alert.alert('Copied', 'Address copied to clipboard');
  };

  const shareAddress = () => {
    Alert.alert('Share', 'Share functionality');
  };

  return (
    <LinearGradient colors={['#000000', '#0A1A1A', '#001B1F']} style={styles.container}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Receive SOL</Text>
          <View style={styles.placeholder} />
        </View>

        <View style={styles.receiveContent}>
          <View style={styles.qrContainer}>
            <LinearGradient
              colors={['rgba(78, 205, 196, 0.1)', 'rgba(26, 166, 154, 0.05)']}
              style={styles.qrCodePlaceholder}
            >
              <MaterialCommunityIcons name="qrcode" size={120} color="#4ECDC4" />
            </LinearGradient>
          </View>

          <View style={styles.addressContainer}>
            <Text style={styles.addressLabel}>Your Solana Address</Text>
            <TouchableOpacity style={styles.addressWrapper} onPress={copyToClipboard}>
              <Text style={styles.addressText} numberOfLines={2}>
                {walletAddress}
              </Text>
              <MaterialCommunityIcons name="content-copy" size={20} color="#4ECDC4" />
            </TouchableOpacity>
          </View>

          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.actionButton} onPress={copyToClipboard}>
              <LinearGradient
                colors={['rgba(78, 205, 196, 0.2)', 'rgba(26, 166, 154, 0.1)']}
                style={styles.actionButtonGradient}
              >
                <MaterialCommunityIcons name="content-copy" size={20} color="#4ECDC4" />
                <Text style={styles.actionButtonText}>Copy Address</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton} onPress={shareAddress}>
              <LinearGradient
                colors={['rgba(78, 205, 196, 0.2)', 'rgba(26, 166, 154, 0.1)']}
                style={styles.actionButtonGradient}
              >
                <MaterialCommunityIcons name="share" size={20} color="#4ECDC4" />
                <Text style={styles.actionButtonText}>Share</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingTop: 50,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(78, 205, 196, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  placeholder: {
    width: 40,
  },
  receiveContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  qrContainer: {
    marginBottom: 40,
  },
  qrCodePlaceholder: {
    width: 200,
    height: 200,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addressContainer: {
    width: '100%',
    marginBottom: 40,
  },
  addressLabel: {
    fontSize: 16,
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 12,
    fontWeight: '500',
  },
  addressWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(78, 205, 196, 0.1)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(78, 205, 196, 0.2)',
  },
  addressText: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 14,
    marginRight: 12,
  },
  actionButtons: {
    flexDirection: 'row',
    width: '100%',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  actionButtonGradient: {
    padding: 16,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  actionButtonText: {
    color: '#4ECDC4',
    fontSize: 14,
    fontWeight: '600',
  },
})