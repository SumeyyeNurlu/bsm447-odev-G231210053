// Kaydedilen haberleri tutan ortak depo (Context).
// Hem Detay hem Kaydedilenler ekranı aynı listeyi kullandığı için listeyi burada tutuyoruz.
// Kalıcı veri yöntemi: AsyncStorage. Uygulama kapatılıp açılınca kayıtlar buradan geri okunur.
import { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'kaydedilen_haberler'; // AsyncStorage'daki anahtar adı

const SavedContext = createContext(null);

export function SavedProvider({ children }) {
  const [saved, setSaved] = useState([]); // kaydedilen haberlerin dizisi
  const [loaded, setLoaded] = useState(false); // AsyncStorage'dan okuma bitti mi?

  // 1) Uygulama açılınca kayıtları AsyncStorage'dan oku (yalnızca bir kez)
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((json) => {
      if (json) setSaved(JSON.parse(json)); // metni tekrar diziye çevir
      setLoaded(true);
    });
  }, []);

  // 2) Liste her değiştiğinde AsyncStorage'a yaz (okuma bitmeden yazma ki boş liste üstüne yazılmasın)
  useEffect(() => {
    if (loaded) {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    }
  }, [saved, loaded]);

  // Bu haber kaydedilmiş mi?
  function isSaved(id) {
    return saved.some((item) => item.id === id);
  }

  // Kayıtlıysa çıkar, değilse ekle
  function toggleSaved(article) {
    if (isSaved(article.id)) {
      setSaved(saved.filter((item) => item.id !== article.id));
    } else {
      setSaved([...saved, article]);
    }
  }

  return (
    <SavedContext.Provider value={{ saved, isSaved, toggleSaved }}>
      {children}
    </SavedContext.Provider>
  );
}

// Ekranlarda kısaca: const { saved, toggleSaved } = useSaved();
export function useSaved() {
  return useContext(SavedContext);
}
