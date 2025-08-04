import { StyleSheet, View } from "react-native";

import Welcome from "../welcome";

export default function HomeScreen() {
  return (

    <View style={styles.container}>
      <Welcome />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000', // Add background color to see if container is rendering
  },
});
