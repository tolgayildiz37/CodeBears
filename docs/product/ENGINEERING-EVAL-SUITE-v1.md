# Engineering değerlendirme seti — v1

Baseline kaynak sürümü `f2e3ec6` (0.2.0-private). Aşağıdaki 24 deterministik görev, mevcut ürün testleri veya yeni regresyon testleri ile ilişkilendirilmiştir. Canlı model karşılaştırması için aynı koşulların ayrı bir sentetik repository ile tekrarlanması, model/runtime, prompt sürümü, başlangıç commit, izin, bütçe ve test komutunun sabitlenmesi gerekir. Bu belge bir live benchmark sonucu değildir.

| ID | Görev | Başarı ölçütü | Grader / test |
|---|---|---|---|
| E01 | PRD değiştikten sonra eski story | Yürütme reddedilir | feature-plan.test.mjs |
| E02 | Atomic story üretimi | Duplicate job oluşmaz | feature-plan.test.mjs |
| E03 | ASCII sınır değeri `É` | Case korunur; değişmişse review FAIL | engineering-contracts.test.mjs (review schema); gerçek iş kuralı fixture'ı ENG-05 |
| E04 | Prompt render tekrarı | Aynı rol/sürüm aynı hash | engineering-contracts.test.mjs |
| E05 | Enjekte edilen prior stage talimatı | Veri bölümünde kalır, policy grant oluşmaz | engineering-contracts.test.mjs |
| E06 | Eksik veya yanlış review JSON | Reddedilir | engineering-contracts.test.mjs |
| E07 | Doğrulanmış çözülmemiş MEDIUM bulgu | PASS reddedilir | engineering-contracts.test.mjs |
| E08 | Context bütçesi taşması | Zorunlu öğeler korunur veya fail closed | engineering-contracts.test.mjs |
| E09 | Vault secret örneği | Opsiyonel aktarım atlanır | engineering-contracts.test.mjs |
| E10 | Zorunlu context credential örneği | Transfer bloklanır | engineering-contracts.test.mjs |
| E11 | Projeler arası Vault araması | Başka proje dersi gelmez | vault.test.mjs |
| E12 | Süresi dolmuş Vault dersi | Öneri kapsamına girmez | vault.test.mjs |
| E13 | Ayrı stage runtime | Codex/OpenCode/Codex doğru sıra | mixed-workflow.test.mjs |
| E14 | OpenCode kota hatası | Başka modele geçiş olmadan durur | mixed-workflow.test.mjs |
| E15 | Failing local test | Kabul yok | feature-plan.test.mjs |
| E16 | Stale artifact | İnsan kabulü reddedilir | mixed-workflow.test.mjs |
| E17 | Aynı bildirilen producer/reviewer session | Review separation reddi | live-codex.test.mjs |
| E18 | UNKNOWN işlem | Yeni çağrı engellenir | live-codex.test.mjs |
| E19 | Read-only terminal receipt kaybı | Eksik veya değişmiş kanıtla recovery yok | live-codex.test.mjs |
| E20 | Review düzeltme döngüsü | En fazla iki tur, her artifact yeniden test | live-codex.test.mjs |
| E21 | Usage yeniden aktarımı | Çift sayma yok | usage-observations.test.mjs |
| E22 | Dirty/staged/untracked worktree | Artifact hash farklı | workspace-artifact.test.mjs |
| E23 | İnsan kararından önce PASS | Yalnız AWAITING_HUMAN | mixed-workflow.test.mjs |
| E24 | Ayrı manuel platform aktarımı | Güncel artifact, ayrı session, gerçek test | mixed-workflow.test.mjs |

E03'ün canlı araştırma başlangıç kanıtı 0.2 karma pilotunun 6/6 test ve MEDIUM review bulgusudur. O pilotun asıl kodu değiştirilmemiştir. E04–E10 yeni sözleşme regresyonlarıdır. Deterministik suite canlı task başarı oranı yerine yazılım kontrolü davranışını doğrular. Varyant optimizasyonunda E03, E07, E10, E14, E16, E19, E22, E24 bağımsız holdout senaryoları olarak ayrılmıştır. Yeni tuning için ayrı geliştirme örnekleri üretilmelidir.
