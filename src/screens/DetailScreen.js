// DETAY EKRANI
// - Haberi navigasyon parametresinden alır: route.params.article (global değişken yok)
// - Detayda gösterilecekler: summary, published_at, url
// - "Haberi aç" düğmesi (Linking.openURL)
// - "Kaydet / Kaydedilenlerden çıkar" düğmesi
// Görsel efektler:
// - Paralaks: sayfa kaydırılınca üstteki görsel yazılardan daha yavaş kayar; aşağı çekince büyür
// - Görselin altı gradyanla arka plana erir, başlık görselin üstüne biner
// - Kaydet'e basınca yıldız zıplar, etrafa minik yıldızlar saçılır ve telefon titrer
import { useRef } from 'react';
import { Animated, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import NewsImage from '../components/NewsImage';
import { useSaved } from '../context/SavedContext';
import { colors, gradients } from '../theme';
import { formatDate, timeAgo } from '../utils/time';

const IMAGE_HEIGHT = 340;

// Yıldız patlamasındaki parçacıkların yönleri: 8 eşit açı (0°, 45°, 90° ...)
const BURST_ANGLES = Array.from({ length: 8 }, (_, i) => (i * Math.PI * 2) / 8);
const BURST_COLORS = ['#FF5FA2', '#FFB547', '#5CE1FF', '#FFE9A8'];

export default function DetailScreen({ route }) {
  const { article } = route.params; // Liste ya da Kaydedilenler ekranından gelen haber
  const { isSaved, toggleSaved } = useSaved();
  const saved = isSaved(article.id);

  // Sayfanın ne kadar kaydırıldığını tutan değer (paralaks için)
  const scrollY = useRef(new Animated.Value(0)).current;
  // Kaydet düğmesindeki yıldızın boyutu (zıplama için)
  const starScale = useRef(new Animated.Value(1)).current;
  // Yıldız patlaması: 0 (merkezde) → 1 (dışarı saçılmış)
  const burst = useRef(new Animated.Value(0)).current;

  // Görsel, sayfanın yarı hızında kayar; aşağı çekince (negatif kaydırma) büyür
  const imageTranslate = scrollY.interpolate({
    inputRange: [-IMAGE_HEIGHT, 0, IMAGE_HEIGHT],
    outputRange: [-IMAGE_HEIGHT / 2, 0, IMAGE_HEIGHT / 2],
  });
  const imageScale = scrollY.interpolate({
    inputRange: [-IMAGE_HEIGHT, 0],
    outputRange: [2, 1],
    extrapolateRight: 'clamp', // 0'dan sonra 1'de sabit kal
  });

  function onSavePress() {
    if (!saved) {
      // Kaydediliyorsa: başarı titreşimi + yıldız patlaması
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      burst.setValue(0);
      Animated.timing(burst, { toValue: 1, duration: 600, useNativeDriver: true }).start();
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    toggleSaved(article);
    // Yıldız: büyü → küçül → normale dön (yaylanarak)
    Animated.sequence([
      Animated.timing(starScale, { toValue: 1.8, duration: 140, useNativeDriver: true }),
      Animated.spring(starScale, { toValue: 1, friction: 3, useNativeDriver: true }),
    ]).start();
  }

  return (
    <Animated.ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 40 }}
      scrollEventThrottle={16}
      // Kaydırma miktarını scrollY değerine bağla
      onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
        useNativeDriver: true,
      })}
    >
      {/* Üstteki büyük görsel (paralaks) */}
      <Animated.View style={{ transform: [{ translateY: imageTranslate }, { scale: imageScale }] }}>
        {/* Görsel yüklenemezse yerinde büyük bir gezegen görünür */}
        <NewsImage uri={article.image_url} style={styles.image} planetIndex={article.id + 1} planetSize={90} />
      </Animated.View>
      {/* Görselin alt kısmı arka plan rengine erisin */}
      <LinearGradient colors={gradients.imageFade} style={styles.imageFade} />

      <View style={styles.content}>
        <View style={styles.siteBadge}>
          <Text style={styles.site}>{article.news_site}</Text>
        </View>
        <Text style={styles.title}>{article.title}</Text>
        <Text style={styles.date}>
          {formatDate(article.published_at)} · {timeAgo(article.published_at)}
        </Text>

        <Text style={styles.summary}>{article.summary}</Text>

        {/* Haberi tarayıcıda açar · pembe → turuncu gradyan düğme */}
        <Pressable onPress={() => Linking.openURL(article.url)} style={styles.buttonWrap}>
          <LinearGradient
            colors={gradients.button}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gradientButton}
          >
            <Ionicons name="rocket" size={20} color="#fff" />
            <Text style={styles.buttonText}>Haberi aç</Text>
          </LinearGradient>
        </Pressable>

        {/* Kayıtlıysa çıkarır, değilse kaydeder */}
        <Pressable style={[styles.saveButton, saved && styles.removeButton]} onPress={onSavePress}>
          {/* Patlayan minik yıldızlar: her biri kendi açısında dışarı uçar ve kaybolur */}
          {BURST_ANGLES.map((angle, i) => (
            <Animated.Text
              key={i}
              style={[
                styles.particle,
                {
                  color: BURST_COLORS[i % BURST_COLORS.length],
                  opacity: burst.interpolate({ inputRange: [0, 0.1, 1], outputRange: [0, 1, 0] }),
                  transform: [
                    // cos ve sin ile açıyı x/y yönüne çeviriyoruz; 50 piksel uzağa uçar
                    { translateX: burst.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(angle) * 50] }) },
                    { translateY: burst.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(angle) * 50] }) },
                  ],
                },
              ]}
            >
              ✦
            </Animated.Text>
          ))}
          <Animated.View style={{ transform: [{ scale: starScale }] }}>
            <Ionicons
              name={saved ? 'star' : 'star-outline'}
              size={20}
              color={saved ? colors.danger : colors.text}
            />
          </Animated.View>
          <Text style={[styles.buttonText, saved && { color: colors.danger }]}>
            {saved ? 'Kaydedilenlerden çıkar' : 'Kaydet'}
          </Text>
        </Pressable>
      </View>
    </Animated.ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  image: {
    width: '100%',
    height: IMAGE_HEIGHT,
    backgroundColor: colors.header,
  },
  imageFade: {
    position: 'absolute',
    top: IMAGE_HEIGHT - 160,
    left: 0,
    right: 0,
    height: 160,
  },
  content: {
    padding: 20,
    marginTop: -70, // başlık görselin erimiş kısmının üstüne binsin
  },
  siteBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(92,225,255,0.15)',
    borderColor: 'rgba(92,225,255,0.4)',
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginBottom: 10,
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
    fontSize: 26,
    fontWeight: '800',
    lineHeight: 32,
  },
  date: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 10,
  },
  summary: {
    color: colors.text,
    fontSize: 16,
    lineHeight: 26,
    marginTop: 18,
    opacity: 0.92,
  },
  buttonWrap: {
    marginTop: 28,
    borderRadius: 16,
    overflow: 'hidden', // gradyan köşelerden taşmasın
  },
  gradientButton: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButton: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: colors.accentSoft,
    borderColor: 'rgba(255,95,162,0.35)',
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  particle: {
    position: 'absolute',
    left: '50%',
    fontSize: 14,
  },
  removeButton: {
    backgroundColor: 'transparent',
    borderColor: colors.danger,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
