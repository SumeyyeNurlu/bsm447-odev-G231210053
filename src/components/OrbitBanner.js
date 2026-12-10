// Listenin en üstündeki tanıtım kartı: ortada Dünya, etrafında dönen bir Ay,
// yanında gradyanlı başlık ve "bugün kaç haber geldi" bilgisi.
import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Planet, PLANETS } from './PlanetLoader';
import { colors } from '../theme';

const ORBIT_SIZE = 96; // Ay'ın döndüğü çemberin çapı

export default function OrbitBanner({ todayCount }) {
  // 0 → 1 sonsuz döngü: Ay'ın yörüngedeki konumu
  const orbit = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(orbit, {
        toValue: 1,
        duration: 4000, // bir tur 4 saniye
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    animation.start();
    return () => animation.stop();
  }, []);

  // Yörünge katmanını 0° → 360° döndürüyoruz; Ay o katmanın kenarında olduğu için daire çizer
  const rotate = orbit.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  const earth = PLANETS.find((p) => p.name === 'Dünya');

  return (
    <LinearGradient
      colors={['rgba(255,95,162,0.25)', 'rgba(92,225,255,0.12)']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.banner}
    >
      {/* Sol: Dünya + etrafında dönen Ay */}
      <View style={styles.orbitArea}>
        <View style={styles.orbitRing} />
        <Planet planet={earth} size={44} />
        <Animated.View style={[styles.orbitLayer, { transform: [{ rotate }] }]}>
          <View style={styles.moon} />
        </Animated.View>
      </View>

      {/* Sağ: yazılar */}
      <View style={{ flex: 1 }}>
        <Text style={styles.kicker}>UZAY BÜLTENİ</Text>
        <Text style={styles.title}>Yörüngedeki son haberler</Text>
        <Text style={styles.subtitle}>
          Bugün <Text style={styles.count}>{todayCount}</Text> yeni haber iniş yaptı
        </Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,95,162,0.35)',
  },
  orbitArea: {
    width: ORBIT_SIZE,
    height: ORBIT_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbitRing: {
    position: 'absolute',
    width: ORBIT_SIZE,
    height: ORBIT_SIZE,
    borderRadius: ORBIT_SIZE / 2,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    borderStyle: 'dashed',
  },
  orbitLayer: {
    position: 'absolute',
    width: ORBIT_SIZE,
    height: ORBIT_SIZE,
  },
  moon: {
    position: 'absolute',
    top: -7, // çemberin tam üstüne otursun
    left: ORBIT_SIZE / 2 - 7,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#E6E8F2',
  },
  kicker: {
    color: colors.accent,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
  },
  title: {
    color: colors.text,
    fontSize: 19,
    fontWeight: '800',
    marginTop: 4,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 6,
  },
  count: {
    color: colors.site,
    fontWeight: '800',
  },
});
