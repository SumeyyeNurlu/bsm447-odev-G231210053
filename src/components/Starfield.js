// Ekranın arkasında duran canlı uzay: yanıp sönen yıldızlar ve arada bir geçen kayan yıldız.
// Ekranların en arkasına <Starfield /> olarak konur (position: absolute ile tüm ekranı kaplar).
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme';

const STAR_COUNT = 45;

// Rastgele yıldız listesi üretir: konum (yüzde), boyut, yanıp sönme süresi ve gecikmesi
function createStars() {
  return Array.from({ length: STAR_COUNT }, (_, i) => ({
    id: i,
    left: Math.random() * 100, // ekranın yüzde kaçında
    top: Math.random() * 100,
    size: 1 + Math.random() * 2.5, // 1–3.5 piksel
    duration: 1200 + Math.random() * 2000, // 1,2–3,2 saniye
    delay: Math.random() * 2000,
  }));
}

// Tek bir yıldız: saydamlığı sonsuza kadar azalıp çoğalır (parlama)
function Star({ star }) {
  const opacity = useRef(new Animated.Value(0.2)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.delay(star.delay),
        Animated.timing(opacity, { toValue: 1, duration: star.duration, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.2, duration: star.duration, useNativeDriver: true }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, []);

  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: `${star.left}%`,
        top: `${star.top}%`,
        width: star.size,
        height: star.size,
        borderRadius: star.size,
        backgroundColor: colors.star,
        opacity,
      }}
    />
  );
}

// Kayan yıldız: sol üstten sağ aşağıya doğru hızla geçen parlak bir çizgi
function ShootingStar() {
  const { width } = useWindowDimensions(); // ekran genişliği
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.delay(3500), // 3,5 saniye bekle
        Animated.timing(progress, {
          toValue: 1,
          duration: 900, // 0,9 saniyede geç
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(progress, { toValue: 0, duration: 0, useNativeDriver: true }), // başa dön
      ])
    );
    animation.start();
    return () => animation.stop();
  }, []);

  const translateX = progress.interpolate({ inputRange: [0, 1], outputRange: [-120, width + 60] });
  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [40, 260] });
  const opacity = progress.interpolate({ inputRange: [0, 0.1, 0.8, 1], outputRange: [0, 1, 1, 0] });

  return (
    <Animated.View
      style={[styles.shooting, { opacity, transform: [{ translateX }, { translateY }, { rotate: '19deg' }] }]}
    >
      {/* Kuyruk saydamdan beyaza doğru parlıyor */}
      <LinearGradient
        colors={['transparent', '#FFFFFF']}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={StyleSheet.absoluteFill}
      />
    </Animated.View>
  );
}

export default function Starfield() {
  // Yıldızlar yalnızca bir kez üretilir; her ekran çiziminde yer değiştirmesinler
  const [stars] = useState(createStars);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {stars.map((star) => (
        <Star key={star.id} star={star} />
      ))}
      <ShootingStar />
    </View>
  );
}

const styles = StyleSheet.create({
  shooting: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 110,
    height: 2,
    borderRadius: 2,
    overflow: 'hidden',
  },
});
