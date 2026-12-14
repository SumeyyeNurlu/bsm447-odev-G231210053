// Haber görseli + yedek görünüm.
// Sorun: bazı haberlerin image_url'i geç yükleniyor ya da hiç yüklenmiyor; o zaman boş gri kutu kalıyordu.
// Çözüm: altta her zaman bir gezegen yedeği durur, görsel yüklenince üstünü kaplar.
// Görsel hata verirse (onError) veya adres hiç yoksa yalnızca yedek gösterilir.
import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { colors } from '../theme';
import { Planet, PLANETS } from './PlanetLoader';

export default function NewsImage({ uri, style, planetIndex = 0, planetSize = 36 }) {
  const [failed, setFailed] = useState(false); // görsel yüklenemedi mi?
  const planet = PLANETS[planetIndex % PLANETS.length];

  return (
    <View style={[styles.box, style]}>
      {/* Yedek: ortada küçük bir gezegen */}
      <Planet planet={planet} size={planetSize} />

      {/* Asıl görsel: yedeğin üstüne biner; hata olursa hiç çizilmez */}
      {uri && !failed ? (
        <Image source={{ uri }} style={StyleSheet.absoluteFill} onError={() => setFailed(true)} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: colors.header,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden', // görsel kutunun yuvarlak köşelerinden taşmasın
  },
});
