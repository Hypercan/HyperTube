# Spec: Sol menü, Keşfet, Hedef/Kanal yönetimi, Not, Geçmiş ve Kütüphane

Durum: grilling tamamlandı (`GLOSSARY.md`, ADR-0009, ADR-0010). Biletler: `.scratch/sol-menu/issues/`.

## Problem Statement

Kullanıcı Hedeflerini ve Kaynak kanallarını tek bir sıkışık Ayarlar sayfasından yönetiyor; Hedef düzenlenemiyor, kanal eklemek link istemekle sınırlı. Ana sayfa tek liste; yalnızca kendi kanallarını ya da yalnızca bir Hedefi görmenin yolu yok, yeni kanal keşfetmenin ayrı bir yeri yok. Akış'ı yenilemek yeni bir hesapta 4 dakikayı aşıp hata veriyor. Syllabus neredeyse hiç üretilemiyor. İzlerken öğrendiğini yazacak, sonra izlemek için kaydedecek ya da daha önce izlediğine dönecek bir yer yok. Ayrıca kişisel veri (Ön eleme, Akış, Kaynak kanal) kullanıcılar arasında karışıyor: bir kullanıcının Ön elemesi diğerininkini eziyor, kanal silmek herkesin videolarını siliyor.

## Solution

Her sayfada YouTube benzeri bir sol menü: Akış, Keşfet, Kütüphane, Geçmiş, Hedefler (liste), Kanallar (liste), Ayarlar. Akış karışık kalır ve bir Hedefe göre süzülebilir; Keşfet yalnızca eklenmemiş kanallardan gelir; Kanallar yalnızca kullanıcının kanallarını en yeniden gösterir. Hedefler ve Kanallar kendi yönetim sayfalarına taşınır. Akış yenileme arka planda, ilerleme göstererek çalışır. Syllabus tamamen kaldırılır; video sayfasında yerini Apple Notlar kadar kullanışlı, zaman etiketli kişisel Not alır. Geçmiş otomatik tutulur ve kaldığın yerden devam eder; Kaydet ile videolar Kütüphane'ye girer. Bunların altında kişisel tablolar kullanıcı başına ayrılır. Genel arayüz, seçilen bir prototip varyantına göre yenilenir.

## User Stories

1. Kullanıcı olarak her sayfada sol menü görmek istiyorum, böylece Akış, Keşfet, Kütüphane, Geçmiş, Hedefler ve Kanallar arasında tek tıkla geçebileyim.
2. Kullanıcı olarak sol menüde Hedeflerimin listesini görmek istiyorum, böylece birine tıklayıp Akış'ı yalnızca o Hedefe göre görebileyim.
3. Kullanıcı olarak sol menüde Kaynak kanallarımı avatarlarıyla görmek istiyorum, böylece bir kanalın videolarına hızla gidebileyim.
4. Kullanıcı olarak menüden "+ Hedef ekle" ve "+ Kanal ekle"ye ulaşmak istiyorum, böylece ayar sayfası aramadan ekleme yapabileyim.
5. Mobil kullanıcı olarak menünün açılır bir panel olmasını istiyorum, böylece küçük ekranda içerik daralmasın.
6. Ziyaretçi olarak menüde yalnızca Akış'ı ve "Giriş yap" çağrısını görmek istiyorum, böylece neye erişebileceğim belli olsun.
7. Kullanıcı olarak ana sayfada kanallarımdan ve Hedeflerim için bulunan diğer kanallardan karışık, puana göre sıralı bir Akış görmek istiyorum.
8. Kullanıcı olarak Akış'ta hiçbir Hedefime hizmet etmeyen video görmek istemiyorum.
9. Kullanıcı olarak bir Hedefe tıklayınca yalnızca o Hedefe atanmış, 50 puan üstü videoları puana göre görmek istiyorum.
10. Kullanıcı olarak Kanallar'a tıklayınca yalnızca eklediğim kanalların videolarını en yeniden eskiye görmek istiyorum; Ön eleme puanı rozet olsun ama listeyi elemesin.
11. Kullanıcı olarak tek bir kanala tıklayınca yalnızca o kanalın videolarını görmek istiyorum.
12. Kullanıcı olarak Keşfet'te yalnızca henüz eklemediğim kanallardan, Hedeflerimle ilgili videoları görmek istiyorum, böylece yeni kanal bulabileyim.
13. YouTube anahtarı olmayan kullanıcı olarak Keşfet boşsa nedenini ve anahtarı nereden ekleyeceğimi görmek istiyorum.
14. Kullanıcı olarak video sayfasında kanal adının yanında "+ Kanallarıma ekle" düğmesi görmek istiyorum; kanal zaten ekliyse "✓ Kanallarında" yazsın.
15. Kullanıcı olarak Hedeflerimi yönetim sayfasında ad ve açıklamasıyla düzenleyebilmek istiyorum, silip yeniden eklemek zorunda kalmadan.
16. Kullanıcı olarak bir Hedefi silebilmek istiyorum.
17. Kullanıcı olarak her Hedef için Keşif aramasını açıp kapatabilmek istiyorum.
18. Kullanıcı olarak her Hedefin yanında kaç video bulunduğunu görmek istiyorum.
19. Kullanıcı olarak bir Hedefi düzenlediğimde yalnızca benim Ön elemelerimin yenilenmesini istiyorum, başkalarınınkinin değil.
20. Kullanıcı olarak kanalı link veya @handle ile ekleyebilmek istiyorum.
21. YouTube anahtarı olan kullanıcı olarak kanalı adıyla arayıp ekleyebilmek istiyorum.
22. Kullanıcı olarak bir kanalı sildiğimde yalnızca kendi bağlantımın kalkmasını istiyorum; başkalarının videoları silinmesin.
23. Kullanıcı olarak kanallarımın avatarını, son eşitlenme zamanını ve video sayısını görmek istiyorum.
24. İki kullanıcıdan biri olarak aynı kanalı eklediğimizde kanalın ikimizde de kalmasını istiyorum.
25. Kullanıcı olarak Ayarlar'da yalnızca API bağlantılarını, Akış'ı yenilemeyi, (Sahip isem) Demo vitrinini ve Çıkış'ı görmek istiyorum.
26. Kullanıcı olarak Akış'ı yenile'ye basınca hemen geri dönmek ve ilerlemeyi ("kanallar ✓ · keşif ✓ · ön eleme 75/250") görmek istiyorum.
27. Yeni kullanıcı olarak ilk Akış'ın bir dakika içinde görünmesini istiyorum; kalanlar arka planda dolsun.
28. Kullanıcı olarak yenileme hiçbir zaman zaman aşımı hatasıyla bitmesin istiyorum.
29. Kullanıcı olarak video sayfasında Syllabus yerine kendi Notumu yazabilmek istiyorum.
30. Kullanıcı olarak notta kalın, italik, altı çizili, vurgulama, başlık, madde ve numaralı liste ile yapılacaklar kutucukları kullanabilmek istiyorum.
31. Kullanıcı olarak ⌘B/⌘I/⌘U ve "- " / "1. " gibi kısayollar istiyorum.
32. Kullanıcı olarak "⏱ Zaman ekle" ile videonun o anını nota tıklanabilir etiket olarak koyabilmek ve etikete tıklayınca o ana gidebilmek istiyorum.
33. Kullanıcı olarak notumun otomatik kaydedilmesini ve "Kaydedildi" göstergesini görmek istiyorum.
34. Kullanıcı olarak notumu yalnızca benim görmemi istiyorum.
35. Kullanıcı olarak Video sohbetinin notumu bağlam olarak kullanmasını istiyorum.
36. Kullanıcı olarak açtığım videoların Geçmiş'e otomatik yazılmasını istiyorum.
37. Kullanıcı olarak Geçmiş'te her videonun notunun ilk satırını görmek ve "yalnızca notu olanlar" diye süzebilmek istiyorum.
38. Kullanıcı olarak Geçmiş'ten tek tek silebilmek istiyorum.
39. Kullanıcı olarak bir videoyu tekrar açtığımda kaldığım yerden devam etmek istiyorum.
40. Kullanıcı olarak video sayfasında ve kartlarda "Kaydet" ile videoyu Kütüphane'ye alıp tekrar basınca çıkarabilmek istiyorum.
41. Kullanıcı olarak Kütüphane'de kaydettiğim videoları kaydetme sırasına göre görmek istiyorum.
42. Kullanıcı olarak arayüzün genel olarak daha anlaşılır olmasını istiyorum (seçilen prototip varyantı).

## Implementation Decisions

- **Request context** (ADR-0009) her yeni sayfa ve eylemin tek giriş noktasıdır; anahtar kuralı değişmez.
- **Kişisel veri ayrımı (migration):** Kaynak kanal kullanıcıya bağlanır ve anahtarı (kullanıcı, kanal) olur; Ön eleme'ye kullanıcı eklenir, anahtarı (kullanıcı, video); Akış girdilerine kullanıcı eklenir. Mevcut Ön elemelerin kullanıcısı bağlı oldukları Hedeften bulunur; Hedefsiz olanlar silinir. Hedef düzenleme yalnızca o kullanıcının Ön elemelerini geçersiz kılar. Kanal silme yalnızca bağlantıyı siler; ortak videolar kalır. Manuel yenileme bekleme süresi kullanıcı başınadır. Video sayfası ve Arama yalnızca kullanıcının kendi Ön elemesini gösterir.
- **Syllabus kaldırma** (ADR-0010): üretim, oylama, silme, arka plan işi, ilgili API'ler, tipler ve Gemini çağrısı silinir; tabloları migration ile düşer.
- **Video görünümleri modülü:** Akış (günlük, karışık), Hedef görünümü (Hedefe atanmış, puan ≥ 50, puana göre), Kanallar ve tek kanal görünümü (kullanıcının kanalları, en yeni önce, puan rozet), Keşfet (Ön elemeden geçmiş ve kullanıcının Kaynak kanalı olmayan kanallara ait videolar), Kütüphane ve Geçmiş tek bir derin modülün arkasında, "bu kullanıcı için şu görünümün videoları" arayüzüyle durur. Sayfalar yalnızca bu arayüzü çağırır.
- **Yenileme işi:** Akış yenileme arka planda çalışır (Derin analizdeki `after` + yoklama deseni), adım adım ilerlemeyi kullanıcı başına bir satırda saklar; kanal tarama ve keşif aramaları paralelleşir; ilk Ön eleme partileri küçük tutulup Akış erken kurulur. Düzeltme, önce kurulan zamanlama ölçümünün rakamlarına göre yapılır.
- **Hedef yönetimi:** düzenleme, silme, Hedef başına Keşif araması açık/kapalı (yeni sütun), video sayısı. Ağırlık/öncelik yok.
- **Kanal yönetimi:** link/@handle ile ekleme; adıyla arama yalnızca `youtubeSearch` anahtarı varsa; avatar, son eşitlenme, video sayısı; kanalı Hedefe elle bağlama yok.
- **Not:** her (kullanıcı, video) için tek not; zengin metin editörü Tiptap (StarterKit + altı çizili + vurgulama + yapılacaklar listesi + zaman etiketi düğümü); içerik JSON olarak saklanır; otomatik kaydetme gecikmeli. Zaman etiketi tıklanınca oynatıcı o saniyeye gider. Video sohbeti bağlamı: video metaverisi + notun düz metni.
- **Geçmiş:** video sayfası açılınca (giriş yapmış kullanıcı) kayıt güncellenir; oynatıcı konumu birkaç saniyede bir kaydedilir ve açılışta kullanılır; tek tek silme.
- **Kütüphane:** (kullanıcı, video) kaydı ve kaydetme zamanı; durum ve Hedef bağlantısı yok.
- **Sol menü / uygulama kabuğu:** tüm sayfaları saran yerleşim; görsel yön, ana sayfada `?variant=` ile karşılaştırılan 3 prototip varyantından kullanıcının seçtiğine göre belirlenir. Ayarlar yalnızca API bağlantıları, yenileme, Demo vitrini (Sahip) ve Çıkış'ı içerir.
- Ziyaretçiye açık yüzey (ADR-0006/0008): Akış yerine Demo vitrini, video sayfası salt okunur; Not, Geçmiş, Kütüphane ve kanal ekleme giriş ister.

## Testing Decisions

- İyi test dış davranışı, modülün arayüzünden sınar; Supabase'e değil saf seçim/kural fonksiyonlarına dayanır. Örnekler: `feed.test.ts`, `key-policy.test.ts`, `access.test.ts`.
- Test edilecekler: video görünümlerinin seçim kuralları (Keşfet'in eklenmiş kanalları dışlaması, Hedef görünümünün eşik ve sıralaması, Kanallar'ın tarih sırası), notun düz metin/ilk satır çıkarımı ve zaman etiketleri, yenileme ilerleme durum geçişleri, erişim politikası (yeni sayfaların ziyaretçiye kapalı olması).
- Yenileme hızı için bir zamanlama düzeneği: adım başına süre raporlayan, gerçek bir kullanıcı bağlamıyla elle çalıştırılan komut; düzeltme öncesi ve sonrası rakamları karşılaştırılır.
- Migration, yerelde uygulanıp iki kullanıcıyla elle doğrulanır (aynı kanal iki kullanıcıda, ayrı Ön elemeler).

## Out of Scope

- Transkript tabanlı ya da bölüm zaman damgalarından üretilen taslak (ADR-0010).
- Hedef dışı "tesadüfi" içerik.
- YouTube aboneliklerini içe aktarma.
- Ayrı "Notlarım" sayfası ve notlarda arama.
- Kütüphane'de durum ya da Hedef bağlantısı.
- Vercel Deployment Protection (kullanıcı ayarladı; kodla ilgisi yok).

## Further Notes

Push yok: her bilet `feature/sol-menu` üzerinde yerelde biter; migration'lar uygulanmadan önce kullanıcıya gösterilir ve SQL Editor'den kullanıcı uygular. Prototip seçimi kullanıcıyı bekler. Prototip varyantları seçimden sonra `prototype/sol-menu` dalına taşınır.
