// Uygulamanın tüm renkleri tek yerde: bir rengi değiştirmek için sadece burayı düzenlemek yeterli.
// Tema: "Kozmik Neon" · derin uzay laciverti üstünde pembe-turuncu ve camgöbeği parıltılar
export const colors = {
  background: '#070B1F', // derin uzay
  header: '#0B1030', // üst başlık ve alt sekme çubuğu
  card: 'rgba(255,255,255,0.06)', // yarı saydam "cam" kart
  cardBorder: 'rgba(140,160,255,0.22)', // kartın ince parlak kenarı
  text: '#F4F6FF', // ana yazı rengi
  textMuted: '#A3ABD1', // ikincil yazı rengi
  accent: '#FF5FA2', // neon pembe: seçili çip, aktif sekme
  accentSoft: 'rgba(255,95,162,0.15)', // "Kaydet" düğmesinin arka planı
  danger: '#FF5C7A', // "Kaydedilenlerden çıkar"
  site: '#5CE1FF', // haber sitesi adı (camgöbeği)
  star: '#FFE9A8', // yıldız rengi
};

// Gradyanlar (renk geçişleri): LinearGradient bileşenine verilir
export const gradients = {
  button: ['#FF5FA2', '#FFB547'], // pembe → turuncu
  imageFade: ['transparent', '#070B1F'], // görselin altını arka plana erit
};
