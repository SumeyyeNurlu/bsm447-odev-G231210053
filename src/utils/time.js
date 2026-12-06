// Konuya özel beklenti: yayın zamanını "3 saat önce / 2 gün önce" biçiminde göstermek.
// API'den gelen tarih "2026-12-01T17:00:05Z" gibi bir metin.
export function timeAgo(dateString) {
  const published = new Date(dateString).getTime();
  const now = Date.now();
  const seconds = Math.floor((now - published) / 1000); // aradaki fark (saniye)

  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 1) return 'az önce';
  if (minutes < 60) return `${minutes} dakika önce`;
  if (hours < 24) return `${hours} saat önce`;
  if (days < 30) return `${days} gün önce`;
  return `${Math.floor(days / 30)} ay önce`;
}

// Detay ekranı için okunur tarih: "1 Aralık 2026 20:00"
export function formatDate(dateString) {
  return new Date(dateString).toLocaleString('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
