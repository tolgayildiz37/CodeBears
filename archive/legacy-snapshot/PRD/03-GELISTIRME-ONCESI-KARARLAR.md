# Geliştirme öncesi karar kaydı

Durumlar: **Mevcut yön** sohbetlerde ifade edilen; **Öneri** bu doküman için hazırlanmış, onaylanmamış; **Açık** karar sahibi ve kanıt bekliyor.

| ID | Konu | Durum / öneri | Ön koşul veya kabul |
|---|---|---|---|
| D01 | Uygulama ortamı | Mevcut yön: Tasarım kararlarından sonra Codex üzerinde geliştirme. | [01] |
| D02 | Model ve platform | Mevcut yön: Model ve harness bağımsızlığı; platform eşdeğerliği garanti değil. | Her adaptörün güvenlik ve yetenek uyumu test edilmeli. |
| D03 | Yetkilendirme | Mevcut yön: En az yetki, sınırlı özerklik, insan egemenliği ve fail-closed. | Risk seviyeleri, onay mercii ve teknik uygulama açık. |
| D04 | Kaynak bütünlüğü | Kısmen çözüldü: 02–04 onaylı paketler ve 05 RC edinildi; 05 matrisi kaynak tanımlarıyla uzlaştırıldı; semantik graph closure ve 05 nihai kabulü açık. | Sürümler, hash/kimlikler, eşlemeler ve çelişkiler doğrulansın; 05 blokajı çözülsün. |
| D05 | Hedef kullanıcı ve senaryo | Açık: İlk kullanıcı kim; hangi somut yazılım işi uçtan uca çözülecek? | İş sahibi ve başarı ölçütü belirlenmeli. |
| D06 | MVP | Öneri: Sınırlı bir repository üzerinde insan gözetimli tek görev akışı seçilsin. | Roller, görev sınırı ve kapsam dışı işlemler onaylanmalı. |
| D07 | Organizasyon ve roller | Açık: 06–08 aşamalarında yetki, personel ve sorumluluklar belirlenecek. | 05 kaynağı doğrulanmalı; ayrıntılı yetki matrisi çıkarılmalı. |
| D08 | Ölçüm ve sertifikasyon | Açık: Referans veri, rubric, başarı eşikleri, bağımsız değerlendirici ve tekrar sıklığı. | 05 RC ve 13 ile uyumlu değerlendirme onaylanmalı. |
| D09 | Veri ve hafıza | Açık: Sahiplik, erişim, hassas veri sınıfları, saklama/silme ve geri alma. | Somut ortam ve veri türleri belirlenmeli. |
| D10 | Mimari ve teknoloji | Açık: Dil, depolama, deployment, entegrasyon, adapter sınırı ve platform yetenekleri. | Önce MVP ve tehdit modeli; seçenekler maliyet ve taşınabilirlikle karşılaştırılmalı. |
| D11 | Araç ve onay | Öneri: Başlangıçta dar kapsamlı araç sözleşmeleri, geri alınabilir işlemler ve kritik işlemlerde insan onayı. | İşlem bazlı risk, güven sınırı ve uygulanabilir kontrol test edilmeli. |
| D12 | Operasyon | Açık: Bütçe, gecikme, kullanılabilirlik, log kapsamı, hata/retry, yedekleme ve acil durdurma hedefleri. | Ölçülebilir eşikler ve sahip belirlenmeli. |
| D13 | Teslimat ve yönetişim | Açık: Sorumlular, zaman/bütçe, değişiklik onayı, proje kaynağı ve yayın kabulü. | Karar sahibi ve sürümleme prosedürü atanmalı. |

## Önerilen sıra
1. Özgün onaylı paketleri geri kazan; 05 kaynak farklılıklarını gider ve RC için karar al.
2. 06–11 tasarım aşamalarını bağımlılıklarıyla tamamla; kullanıcı ve MVP senaryosunu netleştir.
3. Risk, yetki, veri ve teknik mimari kararlarını uygulanabilir kabul kriterleriyle onayla.
4. 12'de Codex üzerinde geliştirmeye başla; 13 değerlendirmesini gerçek kanıtlarla yürüt.

Kaynak numaraları [proje durumundaki](02-PROJE-DURUMU-VE-KAYNAKLAR.md) sohbetlere karşılık gelir. Öneriler kullanıcı tarafından onaylanmış karar değildir.

Güncel kaynak ve karşılaştırma sonuçları: [Kaynak doğrulama raporu](05-KAYNAK-DOGRULAMA-RAPORU.md).

05 için ayrıntılı [açık karar kaydı](06-05-UZLASTIRMA-VE-ACIK-KARARLAR.md) bu listedeki güncel teknik ayrıntıları tamamlar.
