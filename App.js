import React, {useState, useEffect} from 'react';
import {SafeAreaView, StyleSheet, StatusBar, View} from 'react-native';
import BootAnimation from './src/components/BootAnimation';
import InfoBanner from './src/components/InfoBanner';
import Terminal from './src/components/Terminal';

export default function App() {
  const [booted, setBooted] = useState(false);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      {!booted && <BootAnimation onComplete={() => setBooted(true)} />}
      {booted && (
        <View style={styles.inner}>
          <InfoBanner />
          <Terminal />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000'
  },
  inner: {
    flex: 1
  }
});
