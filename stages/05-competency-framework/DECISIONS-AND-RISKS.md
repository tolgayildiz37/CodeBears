# 05 — Karar ve risk kaydı

**Güncel durum:** Kullanıcı 05 karar ve risk paketini 27.12.2026 tarihinde kabul etti. Tablodaki “öneri” ifadeleri sunulan tasarımın geçmiş anlatımıdır; D05-01–05, D05-07 ve D05-08 tasarım olarak kabul edildi. D05-06 ve R05-01–04 bilgi/kanıt veya gelecek karar beklemeye devam eder. Bkz. [kabul](ACCEPTANCE.md).

| ID | Karar / risk | Durum ve öneri | 06'ya etkisi |
|---|---|---|---|
| D05-01 | ID/alias | Önceki 02'nin 347→345 eşlemesi korundu; yeni merge yapılmaması 05 önerisi. M04/M05 bekler. | Kimlikler korunur. |
| D05-02 | 30 aile | F01–F21 kaynak, F22–F30 ve primary family öneri. | Aile, departman veya yetki değildir. |
| D05-03 | Sahiplik | Definition steward onaylı katalogdan; rol/organizasyon otoritesine dönüşmez. | 06 organizasyon sahipliğini ayrı tasarlar. |
| D05-04 | Cross-catalog / dependency | 72 hedefli ilişki ve 35 koşullu edge öneri; exhaustive semantik duplicate kontrolü değildir. | 06 kritik bağımsızlık ve kontrol noktalarını inceler. |
| D05-05 | L1–L5 ve durumlar | Rubric ve Required/Validated/Certified ayrımı 05 önerisi; kişiye/agent'a seviye atanmadı. | Rol şartları 07'de belirlenir. |
| D05-06 | Certification | Eşik, değerlendirici, kapsam, bağımsızlık ve iptal kuralları açık. | Yönetim ve bağımsız review sınırları gerekir. |
| D05-07 | P0–P3 | 02 AI öncelikleri onaylı; SW/OM öneri, feature gate fail-closed. | MVP organizasyonu kontrol yükünü dikkate almalı. |
| D05-08 | .NET | 12 specialization koşullu, certification inheritance yok; teknoloji seçilmedi. | Önceden stack seçilmez. |
| R05-01 | Kaynak eksikliği | PE/CE/HE özgün ayrıntıları, Agent Anatomy/A0–A4, S01/S02/S06 ve M04/M05 açık. | Özellikle 08 öncesinde açıklığa kavuştur. |
| R05-02 | Graph closure | Gate geri referansları ve koşullu üst sınır kontrol edildi; gerçek feature selection/runtime kanıtı yok. | Koşulsuz dependency veya operasyonel güvenlik garantisi varsayma. |
| R05-03 | Rubric/evidence | 30 family rubric yapısal olarak mevcut; 647 satır için çalıştırılmış yetkinlik özel senaryo/eşik yok. | 06 yetki ayırımı; 13 gerçek doğrulama. |
| R05-04 | Kullanım ve teknoloji | İlk pilot görev, kapsam, bütçe, stack, performans ve veri politikaları açık. | Kullanıcı seçimleri ve sonraki aşamalar. |

05 tasarımı kabul edilmiştir; açık risk ve eksik kanıtlar kapanmış gösterilmez ve 06’ya taşınır.
