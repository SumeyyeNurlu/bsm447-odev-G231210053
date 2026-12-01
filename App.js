// UYGULAMANIN GİRİŞ NOKTASI · Navigasyon düzeni
// Stack Navigator
//   ├─ Tabs (Bottom Tab Navigator)
//   │    ├─ Haberler      → NewsListScreen
//   │    └─ Kaydedilenler → SavedScreen
//   └─ Detail            → DetailScreen (sekmelerin üstünde açılır)
import { StatusBar } from 'expo-status-bar';
import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import NewsListScreen from './src/screens/NewsListScreen';
import DetailScreen from './src/screens/DetailScreen';
import SavedScreen from './src/screens/SavedScreen';
import { SavedProvider } from './src/context/SavedContext';
import { colors } from './src/theme';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// React Navigation'ın karanlık temasını kendi renklerimizle güncelliyoruz
const navTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.background,
    card: colors.header, // üst başlık ve alt sekme çubuğu
    text: colors.text,
    border: colors.cardBorder,
    primary: colors.accent,
  },
};

// Alt sekmeler: Haberler ve Kaydedilenler
function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShadowVisible: false, // başlığın altındaki çizgiyi kaldır
        headerTitleStyle: { fontWeight: '800' },
        tabBarStyle: { borderTopColor: colors.cardBorder },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        // Sekmeye göre simge seç
        tabBarIcon: ({ color, size, focused }) => {
          let iconName;
          if (route.name === 'Haberler') {
            iconName = focused ? 'planet' : 'planet-outline';
          } else {
            iconName = focused ? 'bookmark' : 'bookmark-outline';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="Haberler"
        component={NewsListScreen}
        options={{ title: 'Uzay Haberleri', tabBarLabel: 'Haberler' }}
      />
      <Tab.Screen name="Kaydedilenler" component={SavedScreen} />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <SavedProvider>
      <NavigationContainer theme={navTheme}>
        <Stack.Navigator>
          {/* Sekmelerin kendi başlığı var, Stack başlığını gizliyoruz */}
          <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
          <Stack.Screen
            name="Detail"
            component={DetailScreen}
            options={{
              title: '',
              headerBackTitle: 'Geri',
              headerTransparent: true, // başlık şeffaf: görsel ekranın en üstüne kadar uzansın
              headerTintColor: '#fff',
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
      <StatusBar style="light" />
    </SavedProvider>
  );
}
