// Ek kural 1 için özel gösterge: sırayla farklı gezegenler sağdan kayarak gelir,
// büyür, dönerek sallanır ve sola kayarak gider. Her gezegenin kendi esprili mesajı var.
// Hem ilk yüklemede hem de liste aşağı çekilip yenilenirken görünür.
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

// Gezegen listesi: renkler ve süslemeler (halka, şerit, kıta, krater)
export const PLANETS = [
  { name: 'Dünya', color: '#2F7DE1', detail: 'land', message: 'Dünya’dan haberler toplanıyor…' },
  { name: 'Mars', color: '#E0603A', detail: 'craters', message: 'Mars’tan sinyal alınıyor…' },
  { name: 'Satürn', color: '#E8C27A', detail: 'ring', message: 'Satürn’ün halkalarında haber aranıyor…' },
  { name: 'Jüpiter', color: '#D9A066', detail: 'stripes', message: 'Jüpiter’in fırtınası geçsin, geliyoruz…' },
  { name: 'Neptün', color: '#3FB6C9', detail: 'stripes', message: 'Neptün çok uzak, biraz sabır…' },
];

const STEP_DURATION = 1100; // bir gezegenin gelip gitmesi (milisaniye)

// Tek bir gezegeni View'lardan çizen bileşen (haber kartlarındaki süsler de bunu kullanır)
export function Planet({ planet, size }) {
  return (
    <View style={{ width: size * 1.7, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {/* Gezegenin gövdesi: yuvarlak bir View (borderRadius = boyutun yarısı) */}
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: planet.color,
          overflow: 'hidden', // süslemeler dairenin dışına taşmasın
        }}
      >
        {planet.detail === 'stripes' && (
          <>
            <View style={[styles.stripe, { top: size * 0.25 }]} />
            <View style={[styles.stripe, { top: size * 0.5, height: size * 0.08 }]} />
            <View style={[styles.stripe, { top: size * 0.7 }]} />
          </>
        )}
        {planet.detail === 'land' && (
          <>
            <View style={[styles.blob, { width: size * 0.45, height: size * 0.3, top: size * 0.15, left: size * 0.1 }]} />
            <View style={[styles.blob, { width: size * 0.35, height: size * 0.4, top: size * 0.5, left: size * 0.55 }]} />
          </>
        )}
        {planet.detail === 'craters' && (
          <>
            <View style={[styles.crater, { width: size * 0.2, height: size * 0.2, top: size * 0.2, left: size * 0.55 }]} />
            <View style={[styles.crater, { width: size * 0.13, height: size * 0.13, top: size * 0.6, left: size * 0.25 }]} />
          </>
        )}
        {/* Parlama: sol üstte yarı saydam beyaz daire, gezegene hacim verir */}
        <View
          style={{
            position: 'absolute',
            width: size * 0.35,
            height: size * 0.35,
            borderRadius: size,
            top: size * 0.12,
            left: size * 0.15,
            backgroundColor: 'rgba(255,255,255,0.25)',
          }}
        />
      </View>

      {/* Satürn'ün halkası: yassı ve eğik bir elips */}
      {planet.detail === 'ring' && (
        <View
          style={{
            position: 'absolute',
            width: size * 1.7,
            height: size * 0.45,
            borderRadius: size,
            borderWidth: size * 0.06,
            borderColor: '#F5DEB3',
            transform: [{ rotate: '-18deg' }],
          }}
        />
      )}
    </View>
  );
}

export default function PlanetLoader({ size = 110 }) {
  // anim: her gezegen için 0'dan 1'e giden sayı; konum, boyut ve açı bundan hesaplanır
  const anim = useRef(new Animated.Value(0)).current;
  // Hangi gezegenle başlanacağı rastgele seçilir
  const [index, setIndex] = useState(() => Math.floor(Math.random() * PLANETS.length));

  // index her değiştiğinde (yeni gezegen) animasyonu baştan başlat
  useEffect(() => {
    anim.setValue(0);
    const animation = Animated.timing(anim, {
      toValue: 1,
      duration: STEP_DURATION,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true, // animasyonu telefonun kendisi çalıştırır, akıcı olur
    });
    // Animasyon bitince sıradaki gezegene geç (sondan sonra başa dön: % ile)
    animation.start(({ finished }) => {
      if (finished) setIndex((i) => (i + 1) % PLANETS.length);
    });
    return () => animation.stop(); // ekrandan kalkınca durdur
  }, [index]);

  // 0 → 1 değerini farklı hareketlere çeviriyoruz (interpolate):
  // sağdan gel (140 → 0), ortada dur, sola git (0 → -140)
  const translateX = anim.interpolate({
    inputRange: [0, 0.3, 0.7, 1],
    outputRange: [140, 0, 0, -140],
  });
  // küçük gel, büyü (1.2), normale dön, giderken tekrar küçül
  const scale = anim.interpolate({
    inputRange: [0, 0.3, 0.5, 0.7, 1],
    outputRange: [0.2, 1.2, 1, 1.2, 0.2],
  });
  // giriş ve çıkışta görünmez, ortada tam görünür
  const opacity = anim.interpolate({
    inputRange: [0, 0.2, 0.8, 1],
    outputRange: [0, 1, 1, 0],
  });
  // gelirken ve giderken kendi etrafında dönsün
  const rotate = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ['-120deg', '120deg'],
  });

  const planet = PLANETS[index];

  return (
    <View style={styles.container}>
      <Animated.View style={{ opacity, transform: [{ translateX }, { scale }, { rotate }] }}>
        <Planet planet={planet} size={size} />
      </Animated.View>
      <Text style={styles.text}>{planet.message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 24,
    overflow: 'hidden', // kayarak gelen gezegen ekranın dışında görünmesin
  },
  text: {
    color: colors.textMuted,
    fontSize: 14,
    marginTop: 16,
  },
  stripe: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 8,
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  blob: {
    position: 'absolute',
    borderRadius: 100,
    backgroundColor: '#4CB963', // kıtalar (yeşil)
  },
  crater: {
    position: 'absolute',
    borderRadius: 100,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
});
