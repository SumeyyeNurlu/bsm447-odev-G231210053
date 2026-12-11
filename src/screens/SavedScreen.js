// KAYDEDİLENLER EKRANI
// - Kaydedilen haberleri gösterir (SavedContext → AsyncStorage)
// - Uygulama kapatılıp açılınca kayıtlar yerinde durur
// - Bir kayda dokununca aynı Detay ekranı açılır
// - Boşken: uzayda süzülen bir Satürn ve bilgi yazısı
import { useEffect, useRef } from 'react';
import { Animated, Easing, FlatList, StyleSheet, Text, View } from 'react-native';
import NewsCard from '../components/NewsCard';
import Starfield from '../components/Starfield';
import { Planet, PLANETS } from '../components/PlanetLoader';
import { useSaved } from '../context/SavedContext';
import { colors } from '../theme';

// Boş ekrandaki gezegen: yukarı aşağı süzülür
function FloatingPlanet() {
  const float = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: 1, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(float, { toValue: 0, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, []);

  const translateY = float.interpolate({ inputRange: [0, 1], outputRange: [-12, 12] });
  const rotate = float.interpolate({ inputRange: [0, 1], outputRange: ['-6deg', '6deg'] });

  const saturn = PLANETS.find((p) => p.name === 'Satürn');
  return (
    <Animated.View style={{ transform: [{ translateY }, { rotate }] }}>
      <Planet planet={saturn} size={90} />
    </Animated.View>
  );
}

export default function SavedScreen({ navigation }) {
  const { saved } = useSaved();

  // Hiç kayıt yoksa ortada süzülen gezegen ve bilgi yazısı
  if (saved.length === 0) {
    return (
      <View style={styles.center}>
        <Starfield />
        <FloatingPlanet />
        <Text style={styles.emptyText}>Henüz kayıt yok</Text>
        <Text style={styles.emptyHint}>
          Beğendiğin haberleri Detay ekranından kaydet, burada yörüngeye girsinler.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Starfield />
      <FlatList
        data={saved}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item, index }) => (
          <NewsCard
            article={item}
            index={index}
            onPress={() => navigation.navigate('Detail', { article: item })}
          />
        )}
        contentContainerStyle={{ paddingTop: 14, paddingBottom: 24 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  center: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  emptyText: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '800',
    marginTop: 28,
  },
  emptyHint: {
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
});
