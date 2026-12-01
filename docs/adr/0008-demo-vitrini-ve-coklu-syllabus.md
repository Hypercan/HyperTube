# Demo vitrini ve çoklu syllabus

> **Durum:** Çoklu syllabus kısmı ADR-0010 ile geçersiz.

Giriş yapmadan veya Google API bağlantısı olmadan ana sayfada sahibin kişisel Akış'ı yerine sabit bir **demo vitrini** (yaklaşık 20, genel kavramı gösteren küratörlü video) gösterilir; sahip ortam değişkenlerindeki anahtarları gizli tutar ve kişisel akışı demoda sergilenmez. LLM bağlantısı yalnızca **Google (Gemini)**; diğer sağlayıcılar kapsam dışı. Bir videoda birden fazla syllabus olabilir; giriş yapmış ve kendi Gemini bağlantısı olan kullanıcı video sayfasında syllabus üretebilir. Syllabus'lar oylanır (yukarı/aşağı); skor sıralaması varsayılan görünümü belirler. Kota harcatan işlemler yine yalnızca bağlantısı olan oturumlarla sınırlıdır (ADR-0003 ile uyumlu). Syllabus sayfada otomatik başlamaz; üretim sırasında yüklenme durumu gösterilir. Video sohbeti aynı bağlantıyla syllabus bağlamında soru-cevap sunar; gerçek süre Gemini kotasına bağlıdır, hedef hızlı ilk yanıt deneyimidir.

## Considered Options

- Sahipsiz ziyaretçinin Akış'ta sahibin günlük listesi: kişisel hedefleri ve zevki sızdırır; vitrin tercih edildi.
- Çok sağlayıcı LLM: ücretsiz katman odağı Gemini'de kaldı; çoklu entegrasyon ertelendi.
- Tek syllabus per video: topluluk kalitesi ve farklı üretim denemeleri için çoklu + oylama seçildi.