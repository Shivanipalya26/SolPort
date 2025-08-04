import DashboardScreen from "@/components/DashboardScreen";
import { StyleSheet, View } from "react-native";

export default function Dashboard() {
  return (
    <View style={styles.container}>
    <DashboardScreen />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000', // Add background color to see if container is rendering
  },
});