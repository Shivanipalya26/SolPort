import { useWallet } from "@/context/WalletContext";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { TouchableOpacity, Alert, Text, TextInput, StyleSheet } from "react-native";
import { View } from "react-native-reanimated/lib/typescript/Animated";

export function SwapScreen() {
  const navigation = useNavigation();
  const { walletData } = useWallet();
  const [fromAmount, setFromAmount] = useState('');
  const [toAmount, setToAmount] = useState('');

  const ownedWallet = walletData.find(wallet => wallet.type === 'owned' && wallet.connected);
  const availableBalance = ownedWallet ? parseFloat(ownedWallet.balance) : 0;

  const handleSwap = () => {
    Alert.alert(
      'Swap Initiated',
      `Swapping ${fromAmount} SOL for approximately ${toAmount} USDC`,
      [{ text: 'OK', onPress: () => navigation.goBack() }]
    );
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
          <Text style={styles.headerTitle}>Swap Tokens</Text>
          <View style={styles.placeholder} />
        </View>

        <View style={styles.swapContent}>
          <View style={styles.tokenContainer}>
            <Text style={styles.tokenLabel}>From</Text>
            <View style={styles.tokenInputWrapper}>
              <View style={styles.tokenInfo}>
                <MaterialCommunityIcons name="circle" size={24} color="#4ECDC4" />
                <Text style={styles.tokenSymbol}>SOL</Text>
              </View>
              <TextInput
                style={styles.tokenInput}
                value={fromAmount}
                onChangeText={setFromAmount}
                placeholder="0.0"
                placeholderTextColor="#666666"
                keyboardType="decimal-pad"
              />
            </View>
            <Text style={styles.balanceText}>Balance: {availableBalance.toFixed(4)} SOL</Text>
          </View>

          <TouchableOpacity style={styles.swapIcon}>
            <MaterialCommunityIcons name="swap-vertical" size={24} color="#4ECDC4" />
          </TouchableOpacity>

          <View style={styles.tokenContainer}>
            <Text style={styles.tokenLabel}>To</Text>
            <View style={styles.tokenInputWrapper}>
              <View style={styles.tokenInfo}>
                <MaterialCommunityIcons name="circle" size={24} color="#FFA726" />
                <Text style={styles.tokenSymbol}>USDC</Text>
              </View>
              <TextInput
                style={styles.tokenInput}
                value={toAmount}
                onChangeText={setToAmount}
                placeholder="0.0"
                placeholderTextColor="#666666"
                keyboardType="decimal-pad"
              />
            </View>
          </View>

          <TouchableOpacity 
            style={[styles.sendButton, !fromAmount && styles.disabledButton]} 
            onPress={handleSwap}
            disabled={!fromAmount}
          >
            <LinearGradient
              colors={['#4ECDC4', '#26A69A']}
              style={styles.sendButtonGradient}
            >
              <Text style={styles.sendButtonText}>Swap Tokens</Text>
            </LinearGradient>
          </TouchableOpacity>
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
   swapContent: {
    flex: 1,
    padding: 20,
  },
   tokenContainer: {
    marginVertical: 12,
  },
  tokenLabel: {
    fontSize: 14,
    color: '#AAAAAA',
    marginBottom: 8,
  },
  tokenInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(78, 205, 196, 0.1)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(78, 205, 196, 0.2)',
  },
  tokenInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  tokenSymbol: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  tokenInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'right',
  },
   balanceText: {
    fontSize: 12,
    color: '#AAAAAA',
    marginTop: 8,
  },
  swapIcon: {
    alignSelf: 'center',
    backgroundColor: 'rgba(78, 205, 196, 0.1)',
    borderRadius: 20,
    padding: 8,
    marginVertical: 8,
  },
   sendButton: {
    marginTop: 24,
    borderRadius: 12,
    overflow: 'hidden',
  },
  disabledButton: {
    opacity: 0.5,
  },
  sendButtonGradient: {
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  }
})