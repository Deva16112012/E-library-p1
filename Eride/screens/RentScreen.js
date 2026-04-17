import React from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';

export default function RentScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>🚴 Rent a Ride</Text>
      <Text>Select a bicycle and start riding!</Text>

      <Button title="Rent Bicycle" onPress={() => alert("Ride Started!")} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    marginBottom: 10,
  },
});