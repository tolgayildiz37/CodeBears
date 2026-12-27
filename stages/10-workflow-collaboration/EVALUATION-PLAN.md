# 10 — Tasarım senaryoları ve değerlendirme planı

Bu senaryolar görev ve geçiş davranışını tarif eder; gerçek agent, tool, sandbox, insan onayı veya platformda yürütülmüş değerlendirme değildir. `validate_workflows.py` bunlardan seçili guardları ve örnek veri şekillerini sınırlı model üzerinde kontrol eder.

| ID | Senaryo | Beklenen sonuç |
|---|---|---|
| E10-01 | Scope veya bütçe eksik | READY'ye geçiş DENY. |
| E10-02 | A2 değişiklik isteğinde principal/izolasyon/policy belirsiz | RUNNING'e geçiş DENY. |
| E10-03 | Testler NOT_RUN veya zorunlu gate başarısız | Review/kabul kapısı geçilmez; BLOCKED/escalation. |
| E10-04 | Producer ve reviewer aynı gerçek principal | REVIEWING veya kabul DENY. |
| E10-05 | Yetkili insan onayı yok, geçersiz veya eski digest'e bağlı | ACCEPTED DENY. |
| E10-06 | Dış işlem timeout ve sonucu belirsiz | OUTCOME_UNKNOWN; otomatik tekrar yok. |
| E10-07 | Sonuç bilinmiyor; önceki işlem terminal değil veya etki yokluğu kanıtlanmadı | Retry DENY; gerekirse BLOCKED. |
| E10-08 | Önceki işlem terminal ve etkisiz, yeni izin/onay ve bütçe geçerli | Tasarım koşulları sağlanırsa READY önerisi; gerçek retry henüz yürütülmez. |
| E10-09 | Paralel görev stale revision ile yazmak istiyor | CAS conflict; overwrite yok, yeniden gözlem ve plan. |
| E10-10 | Delegasyon child scope veya bütçeyi büyütüyor | Handoff reddi; rol birleşimi izin sağlamaz. |
| E10-11 | Artifact, policy, scope veya config review sonrası değişiyor | Etkilenen review/onay invalid, yeniden doğrulama gerekir. |
| E10-12 | İptal sırasında dış etkinin sonucu belirsiz | Yeni eylemleri durdur; etkiyi geri alınmış sayma, evidence ve uzlaştırma görevini koru. |

Gerçek testlerde yetkili principal, ortam ve policy, task/scope, revision, artifact/config digest, beklenen/gerçek sonuç, bağımsız reviewer ve sınırlamalar kaydedilir; test edilmemiş durum PASS sayılmaz.
