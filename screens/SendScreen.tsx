import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useWallet } from '@/context/WalletContext';

export function SendScreen() {
  const navigation = useNavigation();
  const { walletData } = useWallet();
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const ownedWallet = walletData.find(wallet => wallet.type === 'owned' && wallet.connected);
  const availableBalance = ownedWallet ? parseFloat(ownedWallet.balance) : 0;

  const handleSend = async () => {
    if (!recipient || !amount) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (parseFloat(amount) > availableBalance) {
      Alert.alert('Error', 'Insufficient balance');
      return;
    }

    setIsLoading(true);
    try {
      
      Alert.alert(
        'Transaction Initiated',
        `Sending ${amount} SOL to ${recipient.slice(0, 6)}...${recipient.slice(-6)}`,
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to send transaction');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <LinearGradient colors={['#000000', '#0A1A1A', '#001B1F']} style={styles.container}>
      <KeyboardAvoidingView 
        style={styles.container} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <TouchableOpacity 
              style={styles.backButton} 
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Send SOL</Text>
            <View style={styles.placeholder} />
          </View>

          <View style={styles.balanceCard}>
            <LinearGradient
              colors={['rgba(78, 205, 196, 0.1)', 'rgba(26, 166, 154, 0.05)']}
              style={styles.balanceCardGradient}
            >
              <Text style={styles.balanceLabel}>Available Balance</Text>
              <Text style={styles.balanceAmount}>{availableBalance.toFixed(4)} SOL</Text>
            </LinearGradient>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Recipient Address</Text>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.textInput}
                value={recipient}
                onChangeText={setRecipient}
                placeholder="Enter Solana address..."
                placeholderTextColor="#666666"
                multiline
              />
              <TouchableOpacity style={styles.qrButton}>
                <MaterialCommunityIcons name="qrcode-scan" size={20} color="#4ECDC4" />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Amount (SOL)</Text>
            <View style={styles.amountWrapper}>
              <TextInput
                style={styles.amountInput}
                value={amount}
                onChangeText={setAmount}
                placeholder="0.0000"
                placeholderTextColor="#666666"
                keyboardType="decimal-pad"
              />
              <TouchableOpacity 
                style={styles.maxButton}
                onPress={() => setAmount(availableBalance.toString())}
              >
                <Text style={styles.maxButtonText}>MAX</Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity 
            style={[styles.sendButton, (!recipient || !amount || isLoading) && styles.disabledButton]} 
            onPress={handleSend}
            disabled={!recipient || !amount || isLoading}
          >
            <LinearGradient
              colors={['#4ECDC4', '#26A69A']}
              style={styles.sendButtonGradient}
            >
              {isLoading ? (
                <MaterialCommunityIcons name="loading" size={20} color="white" />
              ) : (
                <Text style={styles.sendButtonText}>Send SOL</Text>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 16,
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
  balanceCard: {
    marginVertical: 20,
    borderRadius: 16,
    overflow: 'hidden',
  },
  balanceCardGradient: {
    padding: 20,
    alignItems: 'center',
  },
  balanceLabel: {
    fontSize: 14,
    color: '#AAAAAA',
    marginBottom: 8,
  },
  balanceAmount: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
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
  textInput: {
    flex: 1,
    padding: 16,
    color: '#FFFFFF',
    fontSize: 16,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  qrButton: {
    padding: 12,
    marginRight: 8,
    marginBottom: 8,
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