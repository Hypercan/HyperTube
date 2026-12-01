# Çok kullanıcılı demo, Sahip varsayılan kotası

HyperTube artık tek kişilik değil: Google ile giriş yapan herkes demoyu kullanabilir (davet kodu yok). Aynı anda en fazla 100 aktif oturum; dolunca yeni gelenler giriş kuyruğuna alınır, boşalan yere sırayla girer. Oturumlar 60 dakika sonra sonlanır. Kişisel veri (Hedef, Kaynak kanal, Ön eleme, Akış) kullanıcıya aittir; video metaverisi ve Syllabus ortaktır. Kendi Google (Gemini) bağlantısı olmayan kullanıcı ana sayfada demo vitrinini görür ve kota harcayan işlem yapamaz (bakınız ADR-0008); bağlantı girince kendi akışı günlük işle hazırlanır. Sahibin mevcut verisi ilk kullanıcı kimliğine taşınır (ADR-0002 kapsamı kalkar).

## Considered Options

- Kapalı izin listesi veya davet kodu: demo için fazla sürtünme.
- 30 eşzamanlı oturum: grup büyüyünce gereksiz reddetme; 100 + kuyruk tercih edildi.