# Ücretsiz katmanda iki aşamalı değerlendirme

> **Durum:** ADR-0010 ile iki aşamalı kısmı geçersiz; derin analiz kaldırıldı.

HyperTube'un Gemini maliyeti sıfır hedeflidir: Google AI Studio ücretsiz katmanında çalışmalıdır. Videonun kendisini analiz etmek pahalı olduğundan değerlendirme iki aşamalıdır: tüm adaylar yalnızca metin bilgileriyle ucuz bir ön elemeden geçer ve akış bu puanla sıralanır; derin analiz (syllabus) yalnızca günün öne çıkan ~10 videosu için gece önceden, diğerleri için kullanıcı açtığında yapılır ve sabit bir günlük derin analiz sınırına tabidir. Ücretli katmana geçilirse aylık harcama tavanı konur.
