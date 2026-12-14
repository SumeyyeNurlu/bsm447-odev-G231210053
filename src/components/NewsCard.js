// Listede tek bir haberi gösteren kart. Hem Haberler hem Kaydedilenler ekranı kullanır.
// Listede gösterilecekler: title, image_url, news_site (+ "x saat önce")
// Süsler: köşeden taşan küçük gezegen, yıldızlar, yarı saydam "cam" görünüm.
// Animasyon: kart ilk göründüğünde aşağıdan kayarak belirir; kartlar sırayla gelir.
import { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';
import { timeAgo } from '../utils/time';
import { Planet, PLANETS } from './PlanetLoader';
import NewsImage from './NewsImage';

export default function NewsCard({ article, onPress, index = 0 }) {
  // Her haber için id'ye göre bir gezegen seç: aynı haber hep aynı gezegeni alır
  const planet = PLANETS[article.id % PLANETS.length];

  // Giriş animasyonu: 0 → 1
  const appear = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(appear, {
      toValue: 1,
      duration: 450,
      delay: Math.min(index, 8) * 70, // sıradaki kart biraz daha geç gelsin (en fazla 8 adım)
      useNativeDriver: true,
    }).start();
  }, []);

  const translateY = appear.interpolate({ inputRange: [0, 1], outputRange: [40, 0] });

  return (
    <Animated.View style={{ opacity: appear, transform: [{ translateY }] }}>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      >
        {/* Sağ üst köşedeki gezegen (yarısı kartın dışında kalır, overflow: hidden keser) */}
        <View style={styles.planetCorner} pointerEvents="none">
          <Planet planet={planet} size={34} />
        </View>

        {/* Sağ alttaki yıldızlar */}
        <Text style={styles.stars} pointerEvents="none">
          ✦ ·  ✧
        </Text>

        {/* Görsel yüklenemezse yerinde gezegen görünür */}
        <NewsImage uri={article.image_url} style={styles.image} planetIndex={article.id + 1} planetSize={30} />
        <View style={styles.body}>
          <Text style={styles.site}>{article.news_site}</Text>
          <Text style={styles.title} numberOfLines={3}>
            {article.title}
          </Text>
          <Text style={styles.time}>{timeAgo(article.published_at)}</Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row', // görsel solda, yazılar sağda
    backgroundColor: colors.card,
    borderColor: colors.cardBorder,
    borderWidth: 1,
    // Dikdörtgen olmasın: çapraz köşeler çok yuvarlak, diğerleri az yuvarlak (yaprak / kapsül biçimi)
    borderTopLeftRadius: 40,
    borderBottomRightRadius: 40,
    borderTopRightRadius: 12,
    borderBottomLeftRadius: 12,
    padding: 10,
    marginHorizontal: 16,
    marginBottom: 14,
    overflow: 'hidden', // köşeden taşan gezegeni kartın sınırında kes
  },
  pressed: {
    transform: [{ scale: 0.97 }], // basılınca hafifçe içeri göçsün
    borderColor: colors.accent,
  },
  planetCorner: {
    position: 'absolute', // kartın içindeki diğer öğeleri itmeden üstüne yerleşir
    top: -12,
    right: -18,
    opacity: 0.9,
  },
  stars: {
    position: 'absolute',
    right: 14,
    bottom: 6,
    color: colors.star,
    opacity: 0.6,
    fontSize: 14,
    letterSpacing: 2,
  },
  image: {
    width: 96,
    height: 96,
    // Görsel de kartla aynı biçimde: sol üst köşesi daha yuvarlak
    borderTopLeftRadius: 32,
    borderBottomRightRadius: 12,
    borderTopRightRadius: 12,
    borderBottomLeftRadius: 8,
  },
  body: {
    flex: 1,
    marginLeft: 12,
    paddingRight: 22, // yazılar sağ üstteki gezegenin altına girmesin
    justifyContent: 'space-between',
  },
  site: {
    color: colors.site,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  title: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 20,
  },
  time: {
    color: colors.textMuted,
    fontSize: 12,
  },
});
