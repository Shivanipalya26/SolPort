import { View, Button } from 'react-native';
import { setHasSeenWelcome } from '../utils/storage';
import { useRouter } from 'expo-router';
import WelcomeScreen from '@/components/WelcomeScreen';

export default function Welcome() {
  const router = useRouter();

  const handleContinue = async () => {
    await setHasSeenWelcome();
    router.replace('/(tabs)');
  };

  return (
    <View style={{ flex: 1 }}>
      <WelcomeScreen />
      {/* <Button title="Continue" onPress={handleContinue} /> */}
    </View>
  );
}
