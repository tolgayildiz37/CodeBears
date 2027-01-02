# CodeBears 0.6.0-private — Gerçek karma pilot karşılaştırması

Tarih 2027-01-01. Kullanıcının açık izni ile üç model aşaması tamamlandı. Yeni pilot, 0.2.0-private sentetik slug görevindeki aynı başlangıç commit'i `dd5bce0588c266f7545726c00662a49b96d096ea`, PRD, tasarım, story ve `node --test` komutunu kullandı. Rota Codex → `opencode/nemotron-3.5-lightning-free` → Codex; her iki pilotta aynı istenen OpenCode model ID'si. Codex gerçek model kimliği ve sağlayıcı faturasının bilinmediği koşul devam eder. 0.6'da repo context ve requirement/gate eşlemesi etkinleştirildi, üç işlem sınırı korundu.

| Ölçüm | 0.2 | 0.6 |
|---|---:|---:|
| Model aşamaları | 3 | 3 |
| Node testleri | 6/6 | 8/8 |
| Bağımsız sonradan çalıştırılan 12 iş kuralı örneği | 7/12 | 12/12 |
| Review | FAIL | PASS |
| Doğrulanmış review bulgusu | 1 MEDIUM | 0 |
| İş durumu | NEEDS_ATTENTION | AWAITING_HUMAN |
| Input token | 220.914 | 199.735 |
| Output token | 7.409 | 6.447 |
| Toplam token | 228.323 | 206.182 |
| Cache read token | 193.907 | 172.320 |
| Model aşamalarının toplam gözlenen süresi | 146,501 sn | 136,218 sn |

Toplam token yaklaşık %9,70, aşama süresi %7,02 azaldı. 0.6 toplam duvar saati 140,4 saniye. Bir tek paired pilot; rastlantısal model davranışı, cache ve runtime sürüm etkileri control edilmedi. Sonuçlar tüm model/iş kategorilerine genellenmemelidir. Ücret tahmini mevcut değildir.

0.2 uygulaması genel `toLowerCase()` kullanıyordu ve `É`, `İ`, `ẞ`, `Ç` korunmuyordu. 0.6 uygulaması `[A-Z]` regex'iyle yalnız ASCII büyük harflerini küçük harfe çevirdi ve anlamlı Unicode regression testini ekledi. Sonradan oluşturulan 12 örnek her iki artifact'e aynı şekilde yürütüldü, kaynak kodu değiştirilmedi. 0.6 reviewer'ın PASS sonucu bağımsız yerel iş kuralı örnekleriyle uyumlu. Bu örnekler benchmark çiftinde yalnız sonradan test amaçlı kullanıldı, model prompt'una eklenmedi.

0.6 prompt sözleşmesi `1.0.0`; planning/implementation/review context boyutları sırasıyla 2404/3745/3496 byte. Her aşamanın manifesti kaynak ve artifact hash ile bağlı. Primary test gate BR-1 ve FR-1 ile deklaratif eşleşti. İş kimliği `307a2da4-e8f0-4bdb-983d-c44d64cabfd8`, revision 3, artifact `e639b6018d9db9ed1eec6edcf1bd2fe04b99d1516d951736b016404af297d2f6`. İnsan kabulü ayrıca bekliyor.

Sonradan her iki pilotun terminal JSONL'leri yeni tool özetleyicisiyle incelendi. 0.2 implementation 18 tanınan tool event (9 hata), 0.6 implementation 14 (7 hata); ikisinde de 7 hata kapalı bash/shell denemesinden kaynaklandı. 0.7'ye OpenCode runtime capability talimatı ve hata sayacı eklendi. Bu değişikliğin gerçek model davranışına etkisi sonraki yetkili trial ile ölçülmelidir. Araç karşılaştırması `tool-comparison.json` içindedir.

Kanıtlar: `codebears-06-real-pilot-1798804527` klasöründeki `pilot-meta.json`, `pilot-settings.json`, `pilot-result.json`, `independent-holdout.json`, `stage-context-report.json`, `verification-report.json`, `loop-report.json` ve SQLite defteri. Baseline [0.2 doğrulama raporu](MULTI-PLATFORM-VALIDATION.md). Geliştirme sırasında başka model çağrısı yapılmadı.

**Kullanıcı kabulü, 2027-01-01:** Kullanıcı açıkça pilotu kabul etti. `job-accept` revision 3 ile çalıştırıldı; aynı artifact için `ACCEPTED`, revision 4 ve `LOCAL_OPERATOR` kabul kaynağı kaydedildi. `pilot-acceptance.json` dosyası ve iş kaydı bu kararı doğrular.
