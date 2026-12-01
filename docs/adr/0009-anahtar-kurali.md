# Hangi Google anahtarının harcanacağı tek kuralla belirlenir

Her istek ve günlük iş, kullanıcının etkin anahtarlarını tek bir yerden alır (`src/lib/request-context.ts`, kural `src/lib/key-policy.ts`):

- **Gemini:** kullanıcının kendi anahtarı; yoksa ve Sahip ise sunucu anahtarı; aksi hâlde yok (Akış, Arama, Syllabus üretimi, Video sohbeti kapalı).
- **YouTube, ucuz metaveri** (video, kanal, oynatma listesi): kullanıcının anahtarı; yoksa herkes için sunucu anahtarı.
- **YouTube, arama** (`search.list`: Arama ve Keşif araması): kullanıcının anahtarı; yoksa ve Sahip ise sunucu anahtarı; aksi hâlde yok. Günde ~100 çağrılık kota başka kullanıcılar yüzünden tükenmesin diye.

Bu, ADR-0007/0008 ve spec'teki 12, 20, 21. hikâyelerin uygulamasıdır. Önceden kural altı yerde ayrı ayrı yazılmıştı ve tutarsızdı: Sahip'in Akış'ı günlük işte kuruluyor ama ana sayfada gösterilmiyordu, bağlantısız kullanıcıların Keşif araması sunucu arama kotasını harcıyordu.

## Considered Options

- Kuralı her çağıranda yerinde tutmak: yeni bir yüzey eklendikçe yine ayrışır.
- Sunucu anahtarlarını Sahip dışında hiç kullanmamak: YouTube anahtarı olmayan kullanıcı kanal bile ekleyemezdi (hikâye 21).
