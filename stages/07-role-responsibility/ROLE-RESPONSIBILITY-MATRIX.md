# Rol ve sorumluluk matrisi

Durum: 07 tasarımı kullanıcı tarafından onaylandı; gerçek kişi/agent veya yetki ataması değildir. A = son hesap verebilir karar sahibi, R = işi yürüten işlev, C = danışılan, I = bilgilendirilen. Rol bazlı gösterim aynı öznenin çatışan şapkalar takmasına izin vermez. Zorunlu bağımsız reviewer yoksa kapı bekler.

| İş | R | A | C | I |
|---|---|---|---|---|
| T-01 İş hedefi ve kapsam | R-PRODUCT | R-HUMAN | R-GOV, R-PROGRAM | R-AI, R-ARCH |
| T-02 Politika ve risk değişikliği | R-GOV | R-HUMAN | R-SEC, R-ASSURE | R-PROGRAM |
| T-03 Görev planı ve koordinasyon | R-PROGRAM | R-HUMAN | R-PRODUCT, R-ARCH | R-DEV |
| T-04 AI/yazılım tasarım ve üretimi | R-AI, R-ARCH, R-DEV | R-HUMAN | R-SEC, R-QA | R-ASSURE |
| T-05 Ürün test kanıtı | R-QA | R-HUMAN | R-DEV, R-SEC | R-ASSURE |
| T-06 Bağımsız değerlendirme | R-ASSURE | R-HUMAN | R-QA, R-SEC | R-PROGRAM |
| T-07 Kritik yayın veya dış etki kararı | R-OPS | R-HUMAN | R-ASSURE, R-SEC | R-PRODUCT |
| T-08 Güvenlik olayı ve recovery | R-SEC, R-OPS | R-HUMAN | R-ASSURE, R-GOV | R-PROGRAM |

T-06 için bağımsız değerlendirici üreticiden ayrı özne olmalıdır. İnsan karar sahibi ürettiği işte tek bağımsız inceleyici olamaz. T-07 için A rolü yeterli bir runtime izin veya zorunlu kontrollerin uygulandığı kanıtı değildir.

Makinece okunur karşılığı [RESPONSIBILITY-MATRIX.yaml](RESPONSIBILITY-MATRIX.yaml); rol açıklamaları [ROLE-CATALOG.yaml](ROLE-CATALOG.yaml).
