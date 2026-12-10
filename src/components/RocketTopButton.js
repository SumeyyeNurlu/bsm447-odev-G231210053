// Liste aşağı kaydırılınca sağ altta beliren roket düğmesi.
// Basınca roket yukarı fırlar ve liste en başa döner.
import { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { gradients } from '../theme';

export default function RocketTopButton({ visible, onPress }) {
  const appear = useRef(new Animated.Value(0)).current; // 0: gizli, 1: görünür
  const launch = useRef(new Animated.Value(0)).current; // 0: yerinde, 1: fırlamış

  // visible değiştikçe düğmeyi büyüterek göster / küçülterek gizle
  useEffect(() => {
    Animated.spring(appear, {
      toValue: visible ? 1 : 0,
      friction: 6,
      useNativeDriver: true,
    }).start();
  }, [visible]);

  function handlePress() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy); // telefon "güm" diye titrer
    onPress(); // listeyi en başa kaydır
    // Roket yukarı fırlasın, sonra sessizce yerine dönsün
    Animated.sequence([
      Animated.timing(launch, { toValue: 1, duration: 450, useNativeDriver: true }),
      Animated.timing(launch, { toValue: 0, duration: 0, useNativeDriver: true }),
    ]).start();
  }

  const rocketY = launch.interpolate({ inputRange: [0, 1], outputRange: [0, -500] });

  return (
    <Animated.View
      style={[styles.wrap, { opacity: appear, transform: [{ scale: appear }] }]}
      pointerEvents={visible ? 'auto' : 'none'} // gizliyken dokunulamasın
    >
      <Pressable onPress={handlePress}>
        <LinearGradient colors={gradients.button} style={styles.button}>
          <Animated.View style={{ transform: [{ translateY: rocketY }, { rotate: '-45deg' }] }}>
            {/* rocket simgesi sağ üste bakar; -45° çevirince tam yukarı bakar */}
            <Ionicons name="rocket" size={26} color="#fff" />
          </Animated.View>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    right: 20,
    bottom: 24,
  },
  button: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FF5FA2', // pembe parıltı (iOS)
    shadowOpacity: 0.8,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 0 },
    elevation: 10, // gölge (Android)
  },
});
