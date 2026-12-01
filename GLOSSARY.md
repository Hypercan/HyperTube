# HyperTube

Kendini geliştirmeye odaklı, demoda herkesin Google ile giriş yapabildiği bir YouTube istemcisi: videoları her kullanıcının hedeflerine göre seçip sıralar ve izlerken not almasını sağlar.

## Language

### Kişiler

**Sahip**:
HyperTube'u kuran ve işleten Kullanıcı; bağlantıyı paylaşır. Ortam değişkenlerindeki Google anahtarları yalnızca sunucuda kalır; bağlantısı olmayanlar için isteğe bağlı YouTube kotası ve gizli kişisel Akış'ı işletir. Oturum sınırı ve giriş kuyruğundan muafiyet yoktur (60 dakika, en fazla 100 aktif oturum).
_Avoid_: Admin, owner

**Kullanıcı**:
Google ile giriş yapmış kişi; kendi Google API bağlantılarını girene kadar ana sayfada demo vitrinini görür, girdikten sonra kendi Hedef'leriyle kendi Akış'ı olur.
_Avoid_: Üye, hesap, misafir

**Giriş kuyruğu**:
Aktif oturum sayısı 100'e ulaştığında yeni girişin bekleme hâli; bir oturum kapandığında sıradaki kullanıcı içeri alınır.
_Avoid_: Kuyruk (Kütüphane anlamında)

**API bağlantısı**:
Kullanıcının Ayarlar'da kaydettiği, şifreli saklanan Google anahtarı (Gemini zorunlu kendi Akış'ı için; YouTube isteğe bağlı arama ve keşif için). Kayıtta deneme çağrısıyla doğrulanır; düz metin olarak bir daha gösterilmez. Kısa yönlendirme metni anahtarın nereden alınacağını gösterir.
_Avoid_: Credential, secret, env

### Hedefler ve içerik

**Hedef**:
Kullanıcının açıkça tanımladığı bir kendini geliştirme yönü (ör. "backend mühendisliği"); akış hedeflere göre şekillenir. Meraklar da birer hedef olarak yazılır, ayrı bir kavram değildir.
_Avoid_: İlgi alanı, kategori, konu, merak

**Kaynak kanal**:
Kullanıcının videolarını düzenli olarak aday havuzuna almak istediği, kendi seçtiği bir YouTube kanalı.
_Avoid_: Abonelik, takip edilen kanal

**Keşif araması**:
Bir hedef için, kaynak kanalların dışındaki videoları bulmak amacıyla günde bir kez otomatik yapılan arama; sorguları kullanıcının LLM bağlantısı yazar ve her gün öncekilerden farklı olur.
_Avoid_: Sorgu, search

**Arama**:
Kullanıcının elle yaptığı YouTube araması; sonuçlar ön elemeden geçirilip hedeflere göre puanıyla sıralanır.
_Avoid_: Keşif araması (o otomatiktir)

**Aday**:
Kaynak kanallardan, keşif aramasından veya aramadan gelmiş, henüz akışa girip girmeyeceği belirlenmemiş video.
_Avoid_: Sonuç, öneri

### Değerlendirme

**Ön eleme**:
Bir adayın yalnızca metin bilgilerinden hedefe uygunluk, derinlik ve öğreticilik açısından puanlandığı değerlendirme; akışın sırası bu puana göre belirlenir. Her kullanıcı için kendi hedeflerine göre ayrı yapılır.
_Avoid_: Filtre, skor, ranking

**Video sohbeti**:
Video sayfasında, videonun metaverisi ve kullanıcının o videodaki notu bağlamında soru-cevap; yanıtlar kullanıcının Gemini bağlantısıyla üretilir.
_Avoid_: Chatbot, asistan

### Sunum

**Akış**:
HyperTube'un ana deneyimi; her kullanıcı için ayrı, günde bir kez hazırlanan, ön eleme puanına göre sıralanmış video listesi. Kaynak kanallardan ve keşif aramasından gelen videoları karışık, yeni ve eskiyi birlikte içerir; hiçbir hedefe hizmet etmeyen video girmez. Bir hedefe göre süzülebilir.
_Avoid_: Feed, ana sayfa, öneriler, timeline

**Keşfet**:
Ön elemeden geçmiş videoların, yalnızca kullanıcının henüz kaynak kanal olarak eklemediği kanallara ait olanları; yeni kaynak kanal bulmak içindir. "Rastgele" burada bilinmeyen kanal demektir, hedef dışı içerik değil.
_Avoid_: Önerilenler, keşif araması (o Keşfet'i besleyen otomatik aramadır)

**Not**:
Kullanıcının bir video için kendi yazdığı, yalnızca kendisinin gördüğü biçimli metin; içinde videonun belirli anlarına götüren zaman etiketleri olabilir. Her video için kullanıcı başına tek not vardır.
_Avoid_: Syllabus, özet, yorum

**Geçmiş**:
Kullanıcının açtığı videoların en son açılandan geriye listesi; her videoda kaldığı yer ve notu buradan bulunur.
_Avoid_: İzleme listesi, history

**Demo vitrini**:
Giriş yapmadan veya bağlantısı olmadan ana sayfada gösterilen, sabit küratörlü video listesi; HyperTube fikrini göstermek için tasarlanır, sahibin kişisel Akış'ı değildir.
_Avoid_: Örnek akış, tanıtım feed'i

**Kütüphane**:
Kullanıcının sonra izlemek için kaydettiği videoların listesi; videolar bir hedefe bağlanmaz ve durum taşımaz (izlenip izlenmediğini Geçmiş gösterir).
_Avoid_: Kuyruk, daha sonra izle, playlist, kaydedilenler
