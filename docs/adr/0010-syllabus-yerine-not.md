# Syllabus kaldırıldı, yerine kullanıcının Notu geldi

Derin analiz (Gemini'nin YouTube videosunu izleyip syllabus üretmesi) pratikte sonuç vermedi: uzun videolarda dakikalar sürüyor, ücretsiz katmanın kotası çoğu zaman yetmiyor ve kullanıcılar neredeyse hiç syllabus göremedi. Transkript üzerinden üretmek de mümkün değil: altyazı indirme API'si yalnızca video sahibine açık, transkript panelini kazımak YouTube şartlarına aykırı ve bulut IP'lerinden engelleniyor (ADR-0004). Bu yüzden syllabus, oylaması ve arka plan analizi tamamen kaldırıldı, tabloları silindi. Video sayfasındaki yerini kullanıcının kendi yazdığı, yalnızca kendisinin gördüğü biçimli **Not** aldı; zaman etiketleri videonun anlarına götürür, Video sohbeti bağlam olarak notu kullanır. Ön eleme artık tek değerlendirmedir.

Bu ADR, ADR-0003'ün iki aşamalı değerlendirmesini, ADR-0004'ü ve ADR-0008'in çoklu syllabus kısmını geçersiz kılar.

## Considered Options

- Daha az kare veya daha hızlı modelle derin analizi sürdürmek: kota sorunu kalır, görsel içerik kaybolur.
- Açıklamadaki bölüm zaman damgalarından metin tabanlı taslak: yalnızca bölüm eklenmiş videolarda çalışır; ileride ayrı bir özellik olarak düşünülebilir.
