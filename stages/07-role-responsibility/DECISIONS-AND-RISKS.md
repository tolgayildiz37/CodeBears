# 07 — Karar ve risk kaydı

Durum: **D07-01–08 27.12.2026 tarihinde kullanıcı tarafından onaylandı; R07-01–06 açık kalır.** [Kabul](ACCEPTANCE.md).

| ID | Tasarım kararı | Sınır |
|---|---|---|
| D07-01 | 06 birimleriyle ilişkili 11 mantıksal rol | Ayrı kişi/agent sayısı veya otomatik görevlendirme değil. |
| D07-02 | R-HUMAN yalnız yetkili insan | İnsan ataması, yedek ve gerçek yetki henüz belirlenmedi. |
| D07-03 | 33 asgari rol-yetkinlik ve L2/L3 önerisi | Gerekli seviye gerçek Validated/Certified değildir; görev ve gate bağlamı genişletebilir. |
| D07-04 | Görev matrisi tek A ve gerekli R/C/I | Aynı özne çıkar çatışması veya kendi kendine review yasağını aşamaz. |
| D07-05 | R-QA ürün testi, R-ASSURE bağımsız AI/assurance incelemesi | Bağımsızlık rapor adıyla değil konuya özgü kişi/özne ayrımıyla gösterilir. |
| D07-06 | Teknik izinler görev, kaynak ve ortama göre kesişir; unknown deny | Yetki profilleri adaydır, kullanıcı/agent hesabına verilmez. |
| D07-07 | Kritik dış etki, üretim ve politika değişikliğinde gerekli insan kararı ve kontrol | Risk kabulü veya bütçe baskısı zorunlu kontrolü kaldıramaz. |
| D07-08 | Minimum roller işlev olarak birleştirilebilir | Aynı işte çatışan roller birleştirilemez; reviewer yoksa bekle. |

| Risk | Açık durum |
|---|---|
| R07-01 Bağımsız reviewer / yetkili insan | Somut insan, yedek ve kapasite ataması yok; yoksa ilgili kapı bloklu. |
| R07-02 Seviye eşikleri | Önerilen L2/L3 için göreve ve riske özgü fixture/başarı eşiği ve gerçek değerlendirme yok. |
| R07-03 Kapsam | 33 bağ tabanı tamamlayıcı gate ve 647 kayıt için kapsamlı atama değildir; pilot/feature ile tamamlanmalı. |
| R07-04 Kaynak boşluğu | S01/S02/S06, M04/M05 ve Agent Anatomy/A0–A4 gerçek kaynağı halen açık; özellikle 08 öncesi gözden geçirilmeli. |
| R07-05 Platform enforcement | Native izin, sandbox, policy ve denetim henüz çalıştırılmadı; 11/12'de doğrulama gerekir. |
| R07-06 Ürün, pilot ve maliyet | İlk repo/görev, ortam, maliyet, zaman, gerçek değerlendirme ve onaylı stack henüz belirlenmedi. |

07 onayı gerçek bir kişiye yetki veya sertifika vermez.
