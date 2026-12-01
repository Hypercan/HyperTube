# Derin analiz transkript yerine video linkiyle

> **Durum:** ADR-0010 ile geçersiz; derin analiz kaldırıldı.

YouTube'un altyazı indirme API'si yalnızca video sahibine açık; "Transkripti göster" panelini besleyen iç uç noktaları kazımak YouTube şartlarına aykırı, bulut IP'lerinden engelleniyor ve her videoda altyazı yok. Bu yüzden derin analizde Gemini'ye videonun herkese açık YouTube linki doğrudan verilir; model konuşmayı ve ekrandaki slayt/kod gibi görselleri birlikte inceler. Bedeli: özellik Gemini'de önizlemede, ücretsiz katmanda günde 8 saat video ile sınırlı ve fiyatı değişebilir. Ücretsiz katmanın dakikada 250K token sınırı yüzünden video tek istekte gönderilir ama uzun videolarda saniyedeki kare sayısı düşürülür (ses tam kalır); 2 saatten uzun videolar bu yüzden analiz edilmez. Video yolu pratikte sorun çıkarırsa ve uygulama yerelde çalışıyorsa transkript yedek olarak yeniden değerlendirilebilir.
