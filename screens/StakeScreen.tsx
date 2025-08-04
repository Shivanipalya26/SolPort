import { useWallet } from "@/context/WalletContext";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { TouchableOpacity, Alert, Text, TextInput, StyleSheet } from "react-native";
import { View } from "react-native-reanimated/lib/typescript/Animated";

export function StakeScreen() {
  const navigation = useNavigation();
  const { walletData } = useWallet();
  const [stakeAmount, setStakeAmount] = useState('');

  const ownedWallet = walletData.find(wallet => wallet.type === 'owned' && wallet.connected);
  const availableBalance = ownedWallet ? parseFloat(ownedWallet.balance) : 0;

  const handleStake = () => {
    Alert.alert(
      'Staking Initiated',
      `Staking ${stakeAmount} SOL with validator`,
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
          <Text style={styles.headerTitle}>Stake SOL</Text>
          <View style={styles.placeholder} />
        </View>

        <View style={styles.stakeContent}>
          <View style={styles.stakingInfoCard}>
            <LinearGradient
              colors={['rgba(78, 205, 196, 0.1)', 'rgba(26, 166, 154, 0.05)']}
              style={styles.stakingInfoGradient}
            >
              <Text style={styles.stakingInfoTitle}>Staking Rewards</Text>
              <Text style={styles.stakingInfoRate}>~6.8% APY</Text>
              <Text style={styles.stakingInfoDescription}>
                Stake your SOL to secure the network and earn rewards
              </Text>
            </LinearGradient>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Amount to Stake (SOL)</Text>
            <View style={styles.amountWrapper}>
              <TextInput
                style={styles.amountInput}
                value={stakeAmount}
                onChangeText={setStakeAmount}
                placeholder="0.0000"
                placeholderTextColor="#666666"
                keyboardType="decimal-pad"
              />
              <TouchableOpacity 
                style={styles.maxButton}
                onPress={() => setStakeAmount(Math.max(0, availableBalance - 0.01).toString())}
              >
                <Text style={styles.maxButtonText}>MAX</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.balanceText}>Available: {availableBalance.toFixed(4)} SOL</Text>
          </View>

          <TouchableOpacity 
            style={[styles.sendButton, !stakeAmount && styles.disabledButton]} 
            onPress={handleStake}
            disabled={!stakeAmount}
          >
            <LinearGradient
              colors={['#4ECDC4', '#26A69A']}
              style={styles.sendButtonGradient}
            >
              <Text style={styles.sendButtonText}>Stake SOL</Text>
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
    stakeContent: {
    flex: 1,
    padding: 20,
  },
  stakingInfoCard: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 30,
  },
  stakingInfoGradient: {
    padding: 20,
    alignItems: 'center',
  },
  stakingInfoTitle: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: '600',
    marginBottom: 8,
  },
  stakingInfoRate: {
    fontSize: 24,
    color: '#4ECDC4',
    fontWeight: 'bold',
    marginBottom:8
   },
   stakingInfoDescription: {
    fontSize: 14,
    color: '#AAAAAA',
    textAlign: 'center',
    lineHeight: 20,
  },
   inputContainer: {
    marginVertical: 12,
  },
  inputLabel: {
    fontSize: 14,
    color: '#FFFFFF',
    marginBottom: 8,
    fontWeight: '500',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: 'rgba(78, 205, 196, 0.1)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(78, 205, 196, 0.2)',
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
  },
  amountWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(78, 205, 196, 0.1)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(78, 205, 196, 0.2)',
  },
  amountInput: {
    flex: 1,
    padding: 16,
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  maxButton: {
    backgroundColor: 'rgba(78, 205, 196, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginRight: 12,
  },
  maxButtonText: {
    color: '#4ECDC4',
    fontSize: 12,
    fontWeight: 'bold',
  },
   balanceText: {
    fontSize: 12,
    color: '#AAAAAA',
    marginTop: 8,
  },

})