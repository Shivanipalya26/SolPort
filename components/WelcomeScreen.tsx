import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  StatusBar,
  ScrollView,
  Animated,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { connectToWallet } from "@/lib/wallet/connectToWallet";
import { printAllAsyncStorage } from "@/utils/storage";
import { useWallet } from "@/context/WalletContext";
import { LinearGradient } from 'expo-linear-gradient';

const WelcomeScreen = () => {
  const router = useRouter();
  const { refreshWalletBalance } = useWallet();
  const [isChecked, setIsChecked] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const floatingAnims = useRef([...Array(6)].map(() => new Animated.Value(0))).current;

  useEffect(() => {
    printAllAsyncStorage();
    startAnimations();
  }, []);

  const startAnimations = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();

    floatingAnims.forEach((anim, index) => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(anim, {
            toValue: 1,
            duration: 2000 + index * 200,
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0,
            duration: 2000 + index * 200,
            useNativeDriver: true,
          }),
        ])
      ).start();
    });
  };

  const showOwnershipDialog = () => {
    if (!isChecked) {
      Alert.alert("Terms Required", "Please agree to the Terms of Service to continue.");
      return;
    }

    Alert.alert(
      "Wallet Ownership",
      "Is this your own wallet or are you connecting to track someone else's wallet?",
      [
        {
          text: "My Wallet",
          onPress: () => handleGetStarted(true),
          style: "default"
        },
        {
          text: "Track Someone Else's",
          onPress: () => handleGetStarted(false),
          style: "default"
        },
        {
          text: "Cancel",
          style: "cancel"
        }
      ]
    );
  };

  const handleGetStarted = async (isOwnedWallet: boolean) => {
    await AsyncStorage.setItem("hasLaunched", "true");
    await AsyncStorage.removeItem("auth_token");

    try {
      const result = await connectToWallet(true, isOwnedWallet);

      if (result?.accounts?.[0]?.address) {
        await refreshWalletBalance();
        router.replace("/(tabs)/dashboard");
      }
    } catch (error: any) {
      console.error("Connection failed:", error);
    }
  };

  const FloatingElement = ({ children, animValue, style }) => (
    <Animated.View
      style={[
        style,
        {
          transform: [{
            translateY: animValue.interpolate({
              inputRange: [0, 1],
              outputRange: [0, -10],
            })
          }],
          opacity: animValue.interpolate({
            inputRange: [0, 0.5, 1],
            outputRange: [0.3, 1, 0.3],
          })
        }
      ]}
    >
      {children}
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <LinearGradient
        colors={['#000000', '#0A1A1A', '#001B1F', '#000000']}
        style={styles.backgroundGradient}
      />
      <View style={styles.floatingElements}>
        {floatingAnims.map((anim, index) => (
          <FloatingElement
            key={index}
            animValue={anim}
            style={[
              styles.floatingShape,
              {
                top: `${15 + index * 15}%`,
                left: `${10 + (index % 2) * 70}%`,
                backgroundColor: [
                  'rgba(78, 205, 196, 0.15)',
                  'rgba(38, 166, 154, 0.15)',
                  'rgba(26, 47, 47, 0.3)',
                  'rgba(78, 205, 196, 0.1)',
                  'rgba(38, 166, 154, 0.1)',
                  'rgba(78, 205, 196, 0.2)'
                ][index],
              }
            ]}
          >
            <View style={styles.floatingShapeInner} />
          </FloatingElement>
        ))}
      </View>

      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Animated.View 
          style={[
            styles.header,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }, { scale: scaleAnim }]
            }
          ]}
        >
          <Text style={styles.appName}>SolPort</Text>
          <Text style={styles.tagline}>Connect. Track. Conquer</Text>
        </Animated.View>

        <Animated.View 
          style={[
            styles.mainIllustration,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }]
            }
          ]}
        >
          <View style={styles.illustrationBackground}>
            <View style={styles.centralHub}>
              <LinearGradient
                colors={['#4ECDC4', '#26A69A']}
                style={styles.centralIcon}
              >
                <Text style={styles.centralIconText}>＄</Text>
              </LinearGradient>
            </View>
            
            <View style={styles.glowingRings}>
              <View style={styles.ring1} />
              <View style={styles.ring2} />
              <View style={styles.ring3} />
            </View>
          </View>
        </Animated.View>

        <Animated.View 
          style={[
            styles.valueSection,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <Text style={styles.valueTitle}>Ready to Take Control?</Text>
          <Text style={styles.valueDescription}>
            To get started, connect a wallet and get insights.
          </Text>
        </Animated.View>

        <Animated.View 
          style={[
            styles.bottomSection,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <View style={styles.termsContainer}>
            <TouchableOpacity 
              style={styles.checkbox}
              onPress={() => setIsChecked(!isChecked)}
            >
              <View style={[styles.checkboxInner, isChecked && styles.checkboxChecked]}>
                {isChecked && <Text style={styles.checkmark}>✓</Text>}
              </View>
            </TouchableOpacity>
            <Text style={styles.termsText}>
              I agree to the <Text style={styles.termsLink}>Terms of Service</Text>
            </Text>
          </View>

          <TouchableOpacity 
            onPress={showOwnershipDialog} 
            style={[styles.primaryButton, !isChecked && styles.buttonDisabled]}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={isChecked ? ['#4ECDC4', '#26A69A'] : ['#666666', '#555555']}
              style={styles.buttonGradient}
            >
              <Text style={styles.primaryButtonText}>Connect Wallet</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={styles.secondaryButton} activeOpacity={0.7}>
            <Text style={styles.secondaryButtonText}>Import Existing Wallet</Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </View>
  );
};

export default WelcomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
    paddingTop: 70
  },
  backgroundGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  floatingElements: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    zIndex: 1,
  },
  floatingShape: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(78, 205, 196, 0.15)',
  },
  floatingShapeInner: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(78, 205, 196, 0.2)',
  },
  scrollView: {
    flex: 1,
    zIndex: 2,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    paddingTop: StatusBar.currentHeight + 30,
    paddingBottom: 40,
    paddingHorizontal: 24,
  },
  appName: {
    fontSize: 36,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: -2,
    marginBottom: 8,
  },
  tagline: {
    fontSize: 16,
    color: '#9E9E9E',
    fontWeight: '500',
    letterSpacing: 0.5,
  },
  mainIllustration: {
    height: 300,
    marginHorizontal: 24,
    marginBottom: 40,
  },
  illustrationBackground: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    backgroundColor: 'transparent'
  },
  centralHub: {
    shadowColor: '#4ECDC4',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
  },
  centralIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centralIconText: {
    fontWeight: 'bold',
    fontSize: 44,
    color: '#000000',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.25)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 3,
  },
  glowingRings: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring1: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 1,
    borderColor: 'rgba(78, 205, 196, 0.3)',
  },
  ring2: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: 'rgba(78, 205, 196, 0.2)',
  },
  ring3: {
    position: 'absolute',
    width: 250,
    height: 250,
    borderRadius: 125,
    borderWidth: 1,
    borderColor: 'rgba(78, 205, 196, 0.15)',
  },
  valueSection: {
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 40,
  },
  valueTitle: {
    fontSize: 30,
    fontWeight: '800',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 6,
    letterSpacing: -1,
  },
  valueDescription: {
    fontSize: 16,
    color: '#9E9E9E',
    textAlign: 'center',
    lineHeight: 24,
    letterSpacing: 0.3,
  },
  bottomSection: {
    paddingHorizontal: 24,
  },
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  checkbox: {
    marginRight: 12,
  },
  checkboxInner: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(78, 205, 196, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#4ECDC4',
    borderColor: '#4ECDC4',
  },
  checkmark: {
    color: '#000000',
    fontSize: 14,
    fontWeight: '700',
  },
  termsText: {
    fontSize: 14,
    color: '#9E9E9E',
  },
  termsLink: {
    color: '#4ECDC4',
    fontWeight: '600',
  },
  primaryButton: {
    width: '100%',
    marginBottom: 16,
    shadowColor: '#4ECDC4',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  buttonDisabled: {
    shadowOpacity: 0,
  },
  buttonGradient: {
    paddingVertical: 20,
    borderRadius: 16,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#000000',
    fontSize: 18,
    fontWeight: '800',
  },
  secondaryButton: {
    width: '100%',
    paddingVertical: 16,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#9E9E9E',
    fontSize: 16,
    fontWeight: '500',
  },
});