import TokenScreen from "@/components/TokenScreen";
import { StyleSheet, View } from "react-native";

export default function Tokens() {
  return (
    <View style={styles.container}>
      <TokenScreen />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000', // Add background color to see if container is rendering
  },
});