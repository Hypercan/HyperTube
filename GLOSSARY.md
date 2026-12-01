# HyperTube

Kendini geliştirmeye odaklı, demoda herkesin Google ile giriş yapabildiği bir YouTube istemcisi: videoları her kullanıcının hedeflerine göre seçip sıralar ve her biri için bir syllabus sunar.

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
Bir adayın yalnızca metin bilgilerinden hedefe uygunluk, derinlik ve öğreticilik açısından puanlandığı ilk değerlendirme; akışın sırası bu puana göre belirlenir.
_Avoid_: Filtre, skor, ranking

**Derin analiz**:
Videonun kendi içeriğinin incelenip syllabus üretildiği ikinci değerlendirme; sayfa açılınca otomatik başlamaz, kullanıcı tetikler.
_Avoid_: Transkripsiyon, özetleme

**Video sohbeti**:
Video sayfasında, içerikle (videonun syllabus'u ve metaverisi bağlamında) soru-cevap; yanıtlar kullanıcının kendi Gemini bağlantısıyla üretilir.
_Avoid_: Chatbot, asistan

### Sunum

**Akış**:
HyperTube'un ana deneyimi; her kullanıcı için ayrı, günde bir kez hazırlanan, ön eleme puanına göre sıralanmış video listesi. Yeni ve eski videoları birlikte içerir.
_Avoid_: Feed, ana sayfa, öneriler, timeline

**Syllabus**:
Bir video için derin analizle üretilen, kalıcı olarak saklanan yapılandırılmış rehber: ana fikir, kime hitap ettiği ve ön koşullar, zaman damgalı bölümler, anahtar çıkarımlar. Video dilinden bağımsız olarak her zaman Türkçedir. Aynı videoda birden fazla syllabus olabilir (farklı üretimler); varsayılan gösterim **Syllabus oylaması** skoruna göre belirlenir.
_Avoid_: Özet, summary, transkript

**Syllabus oylaması**:
Giriş yapmış kullanıcının bir videodaki syllabus'lara yukarı veya aşağı oyu; skor yüksek olan üstte listelenir.
_Avoid_: Beğeni, like, rating

Üreticisi kendi syllabus'unu silebilir; silinince oylar da kalkar.

**Demo vitrini**:
Giriş yapmadan veya bağlantısı olmadan ana sayfada gösterilen, sabit küratörlü video listesi; HyperTube fikrini göstermek için tasarlanır, sahibin kişisel Akış'ı değildir.
_Avoid_: Örnek akış, tanıtım feed'i

**Kütüphane**:
Kullanıcının kaydettiği videoların, syllabus'larıyla birlikte durduğu yer; her video bir hedefe bağlıdır ve bir durumu vardır: izlenecek, izleniyor, tamamlandı.
_Avoid_: Kuyruk, daha sonra izle, playlist, kaydedilenler
