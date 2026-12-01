# Spec: Çok kullanıcılı demo, vitrin, çoklu syllabus ve video sohbeti

Durum: grilling tamamlandı (ADR-0007, ADR-0008, `GLOSSARY.md`).

## Problem Statement

HyperTube tek şifreli giriş ve tek kullanıcılı veri modeliyle çalışıyor; ziyaretçi kişisel akışa yakın bir deneyim görüyor ve video sayfası syllabus'u otomatik üretmeye çalışıyor. Demo için Google girişi, kullanıcı başına şifreli bağlantılar, kapasite kuyruğu, gizli sahip anahtarları, ~20 videoluk demo vitrini, çoklu syllabus + oylama + silme, manuel üretim, yükleme ekranı ve syllabus bağlamında video sohbeti gerekiyor.

## Solution

Supabase Auth (Google), şifreli Gemini (+ isteğe bağlı YouTube) bağlantıları, 100 aktif oturum + giriş kuyruğu, 60 dk oturum, kullanıcı başına günlük pipeline, demo vitrini, yalnızca Google LLM, çoklu syllabus sistemi, kota harcamayan ziyaretçi yüzeyi.

## User Stories

1. Ziyaretçi giriş yapmadan demo vitrinini görür.
2. Ziyaretçi demo videolarını ve mevcut syllabus'ları salt okunur okur.
3. Kullanıcı Google ile giriş yapar.
4. 100 aktif oturumda kuyruk bekler, boşalınca girer.
5. 60 dakika sonra oturum biter, yeniden giriş gerekir.
6. Gemini bağlantısı yoksa vitrin + kurulum CTA görür.
7. Ayarlar'da bağlantıları kaydeder (doğrulama + kısa yönlendirme).
8. Gemini bağlantısıyla kendi günlük Akış'ını görür.
9. Anahtar gelmeden Hedef ve Kanal tanımlayabilir.
10. Sahip ortam anahtarları istemciye sızmaz.
11. Sahip Ayarlar'da vitrin ~20 videoyu yönetir.
12. Sahip vitrin videoları için sunucu anahtarıyla syllabus üretebilir (bir kerelik demo içeriği).
13. Video sayfasında yalnızca kendi Gemini'si olan kullanıcı syllabus üretir; otomatik üretim yok.
14. Üretimde yükleme durumu gösterilir; hızlı döngü hedefi ~10sn hissi (uzun video analizi daha uzun sürebilir — UI dürüst kalır).
15. Aynı videoda birden fazla syllabus, skora göre sıralı.
16. Giriş yapmış kullanıcı syllabus oylar (+/−).
17. Üretici kendi syllabus'unu siler.
18. Syllabus'lar arasında geçiş.
19. Seçili syllabus bağlamında video sohbeti (kendi Gemini).
20. YouTube arama/keşif yalnızca kullanıcı YouTube bağlantısıyla.
21. YouTube bağlantısı yoksa ucuz metadata çağrıları sunucu varsayılanından.
22. Mevcut veri `OWNER_EMAIL` sahibine taşınır.

## Implementation Decisions

### Seams (test sınırları)

1. **Request context** — Tek çözümleyici: Supabase kullanıcı, profil/sahip, şifreli bağlantılar, oturum yuvası, kota harcayabilir mi.
2. **Data tenancy** — Kişisel tablolar `user_id`; `videos` ortak; `syllabi` çoklu + oylar.
3. **Pipeline adapter** — `runDailyPipeline(ctx)` kullanıcı anahtarlarıyla; cron kullanıcı başına fan-out.
4. **Public access** — Vitrin ve syllabus GET herkese; üretim/oy/sohbet korumalı.
5. **Video study UI** — Otomatik POST kaldır; liste, oy, sil, üret, sohbet.

### Notable removals

- `APP_PASSWORD` oturumu, çoklu LLM sağlayıcı, otomatik syllabus on mount (`VideoStudy`).

## Testing Decisions

Davranış testleri: access policy, vitrin vs Akış çözümlemesi, oy sıralaması, silme, oturum slotu saf fonksiyonları (`access.test.ts` örneği).

## Out of Scope

OpenAI/Anthropic/DeepSeek; ziyaretçinin kota harcatması; sahip Akış'ının `/` üzerinde gösterimi.

## Further Notes

Issue tracker'a `gh issue create` ile yayınlanmadı (onay gerekir). `/to-tickets` için kaynak doküman budur.