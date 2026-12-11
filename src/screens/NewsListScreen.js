// LİSTE EKRANI
// - API'den haberleri çeker (fetch + useEffect)
// - Arama kutusu listeyi süzer (büyük/küçük harfe duyarsız)
// - Haber sitelerine (news_site) göre filtre çipleri
// - Ek kural 1: Aşağı çekince yenileme (RefreshControl)
import { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import NewsCard from '../components/NewsCard';
import PlanetLoader from '../components/PlanetLoader';
import Starfield from '../components/Starfield';
import OrbitBanner from '../components/OrbitBanner';
import RocketTopButton from '../components/RocketTopButton';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { colors } from '../theme';

// Varyant a · Haberler
const API_URL = 'https://api.spaceflightnewsapi.net/v4/articles/?limit=30';

export default function NewsListScreen({ navigation }) {
  const [articles, setArticles] = useState([]); // API'den gelen haberler
  const [loading, setLoading] = useState(true); // ilk yükleme göstergesi
  const [refreshing, setRefreshing] = useState(false); // aşağı çekince dönen gösterge
  const [error, setError] = useState(null); // hata mesajı
  const [search, setSearch] = useState(''); // arama kutusundaki metin
  const [selectedSite, setSelectedSite] = useState('Tümü'); // seçili çip
  const [showRocket, setShowRocket] = useState(false); // "yukarı çık" roketi görünsün mü
  const listRef = useRef(null); // FlatList'e kodla ulaşmak için (en başa kaydırma)

  // Veriyi API'den çeken fonksiyon
  async function fetchArticles() {
    try {
      setError(null);
      const response = await fetch(API_URL);
      const data = await response.json();
      setArticles(data.results); // haberler "results" dizisinin içinde geliyor
    } catch (e) {
      setError('Haberler yüklenemedi. İnternet bağlantını kontrol et.');
    } finally {
      setLoading(false);
    }
  }

  // Ekran ilk açıldığında bir kez çalışır ([] boş bağımlılık dizisi)
  useEffect(() => {
    fetchArticles();
  }, []);

  // Ek kural 1: Liste aşağı çekilince veriyi yeniden çek
  async function onRefresh() {
    setRefreshing(true); // dönen gezegeni göster
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); // telefon hafifçe titresin
    // API çok hızlı cevap veriyor; gezegen görünsün diye en az 2,2 saniye bekliyoruz.
    // Promise.all: hem veri gelsin hem 2,2 sn dolsun, ikisi de bitince devam et.
    await Promise.all([fetchArticles(), new Promise((resolve) => setTimeout(resolve, 2200))]);
    setRefreshing(false); // gezegeni gizle
  }

  // Çipler için haber sitelerinin listesi (tekrarsız): ["Tümü", "NASA", "SpaceNews", ...]
  const sites = ['Tümü', ...new Set(articles.map((a) => a.news_site))];

  // Yörünge kartı için: son 24 saatte yayımlanan haber sayısı
  const todayCount = articles.filter(
    (a) => Date.now() - new Date(a.published_at).getTime() < 24 * 60 * 60 * 1000
  ).length;

  // Önce çipe göre, sonra arama metnine göre süz
  const filtered = articles
    .filter((a) => selectedSite === 'Tümü' || a.news_site === selectedSite)
    .filter((a) => a.title.toLowerCase().includes(search.toLowerCase()));

  // İlk yükleme sırasında ortada dönen kocaman gezegen
  if (loading) {
    return (
      <View style={styles.center}>
        <Starfield />
        <PlanetLoader size={140} />
      </View>
    );
  }

  // Hata olursa mesaj ve "Tekrar dene" düğmesi
  if (error && articles.length === 0) {
    return (
      <View style={styles.center}>
        <Starfield />
        <Text style={styles.errorText}>{error}</Text>
        <Pressable
          style={styles.retryButton}
          onPress={() => {
            setLoading(true);
            fetchArticles();
          }}
        >
          <Text style={styles.retryText}>Tekrar dene</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Arkada yanıp sönen yıldızlar ve kayan yıldız */}
      <Starfield />

      {/* Arama kutusu (solunda büyüteç simgesi) */}
      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color={colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Haberlerde ara…"
          placeholderTextColor={colors.textMuted}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* Haber sitesi çipleri (yatay kaydırılır) */}
      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
        >
          {sites.map((site) => (
            <Pressable
              key={site}
              onPress={() => {
                Haptics.selectionAsync(); // çip seçilince minik "tık" titreşimi
                setSelectedSite(site);
              }}
              style={[styles.chip, selectedSite === site && styles.chipSelected]}
            >
              <Text
                style={[styles.chipText, selectedSite === site && styles.chipTextSelected]}
              >
                {site}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Haber listesi */}
      <FlatList
        ref={listRef}
        data={filtered}
        keyExtractor={(item) => item.id.toString()} // her satırın anahtarı: id
        renderItem={({ item, index }) => (
          <NewsCard
            article={item}
            index={index} // giriş animasyonunun sırası için
            // Detay'a haberi navigasyon parametresiyle gönderiyoruz (route.params)
            onPress={() => navigation.navigate('Detail', { article: item })}
          />
        )}
        // Yenilenirken listenin en üstünde dönen gezegen
        // Listenin en üstü: yenilenirken dönen gezegenler, her zaman yörünge kartı
        ListHeaderComponent={
          <>
            {refreshing && <PlanetLoader />}
            <OrbitBanner todayCount={todayCount} />
          </>
        }
        // Kaydırma 600 pikseli geçince roket düğmesini göster
        onScroll={(e) => setShowRocket(e.nativeEvent.contentOffset.y > 600)}
        scrollEventThrottle={100}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="transparent" // iOS'un küçük göstergesini gizle, gezegen yeter
            colors={[colors.accent]} // Android gösterge rengi
            progressBackgroundColor={colors.header} // Android gösterge arka planı
          />
        }
        ListEmptyComponent={<Text style={styles.empty}>Sonuç bulunamadı</Text>}
        contentContainerStyle={{ paddingTop: 4, paddingBottom: 24 }}
      />

      {/* Sağ altta beliren roket: basınca liste en başa döner */}
      <RocketTopButton
        visible={showRocket}
        onPress={() => listRef.current.scrollToOffset({ offset: 0, animated: true })}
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
    padding: 24,
  },
  errorText: {
    color: colors.text,
    textAlign: 'center',
    fontSize: 16,
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: colors.accent,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retryText: {
    color: '#fff',
    fontWeight: '700',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.card,
    borderColor: colors.cardBorder,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    marginHorizontal: 16,
    marginTop: 12,
  },
  searchInput: {
    flex: 1,
    color: colors.text,
    fontSize: 15,
    paddingVertical: 11,
  },
  chips: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  chip: {
    borderColor: colors.cardBorder,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  chipSelected: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  chipText: {
    color: colors.textMuted,
    fontSize: 13,
  },
  chipTextSelected: {
    color: '#fff',
    fontWeight: '700',
  },
  empty: {
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 40,
  },
});
