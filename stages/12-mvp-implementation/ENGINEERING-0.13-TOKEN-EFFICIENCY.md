# CodeBears 0.13 — Token verimliliği uygulama ve doğrulama

2027-01-02 · Kullanıcı tarafından onaylanan TE-01–07 uygulandı. Ek ücretli veya harici model çalıştırma çağrısı yapılmadı.

## Teslim edilen paketler

| Paket | Uygulama | Yerel doğrulama |
|---|---|---|
| TE-01 | token-efficiency-report; aşama/kullanım/cache/eksik veri/süre/tool raporu; terminal usage sonradan artifact hatası olsa da saklanır | Karma workflow fixture; bilinen ve bilinmeyen kullanım |
| TE-02 | Tam render overhead, ayrı byte proxy ve runtime rezervi, maxReportedTokens + reviewReserveTokens | Context sınırı, rezervin sonraki çağrıyı durdurması |
| TE-03 | Varsayılan FOCUSED story projeksiyonu, ilgili requirement ve açık çapraz referanslar, tüm business rules, mevcut tasarım/kabul kriterleri; opc. content dedup; manual packet | Context coverage fixture, FULL/FOCUSED karşılaştırma |
| TE-04 | EXCERPTS repo retrieval, 128 KiB'ye kadar güvenli izlenen dosya, satır aralığı ve iki hash; FULL seçeneği | Büyük tracked source kesiti, credential filtreleri, semantic cache regresyonu |
| TE-05 | Prompt 1.1, runtime talimat 1.2, context manifest 3; sabit prefix, kısa plan/çıktı, tool byte ölçümü, Codex ve OpenCode açık runtime tuning | Adapter argüman ve config fixture; Docker ortamındaki runtime testleri |
| TE-06 | token-route-recommend ve stageModels; risk, en az üç ayrı sonuç, kalite oranı, medyan kullanım, reasoning önerisi | Üç adaylı yerel fixture, eksik veri ve yetersiz örnek reddi |
| TE-07 | Sürümlü üç boyutlu offline token benchmark: FULL/FOCUSED, 12 bağlam kontrolü/boyut | 36/36, geçmiş 12 örnek holdout yeniden çalıştırıldı |

## Benchmark ölçümü

| Yerel fixture | FULL render byte | FOCUSED render byte | Azalma | FOCUSED kapsam |
|---|---:|---:|---:|---:|
| Küçük | 19.145 | 16.826 | %12,1 | 12/12 |
| Orta | 104.825 | 21.416 | %79,6 | 12/12 |
| Büyük | 27.686 | 21.476 | %22,4 | 12/12 |
| Toplam | 151.656 | 59.718 | %60,62 | 36/36 |

FULL büyük fixture'da 16 KiB üstü ilgili kaynak atlandığından 9/12, FOCUSED 12/12. FULL mod önceki bağlam aktarım yolunun yerel karşılığıdır, bağımsız eski CLI ile gerçek model çalıştırması değildir. Ölçüm tam render UTF-8 byte ve deterministik kapsama kontrolüdür. Gerçek tokenizer ve fatura tasarrufu bilinmiyor. Yeniden çalıştırma: product içinde npm run benchmark:tokens.

Mevcut 0.2/0.6 pilot holdout çalıştırması 7/12 ve 12/12 sonuçlarını tekrar verdi; bu tarihsel artifact kontrolüdür. 0.13'ün gerçek model kalite karşılaştırması olarak kullanılmaz.

## Regresyon ve dağıtım

- 136/136 yerel ürün testi, 11/11 ağsız Docker fixture/CLI probe testi başarılı.
- TypeScript build geçti. 0.13.0-private npm paketi üretildi; boş cache ve ayrı prefix içinde offline kurulum, CLI help ve token-efficiency-report smoke geçti.
- Paket yerel özel kullanım içindir; release-report içinde açık public release engelleri mevcuttur.
- PRD ve design feature token-efficiency revision 2 olarak kaydedildi, 7 story gerçek iş kimliğine bağlandı. Ürün kaynakları doğrudan yerel çalışma kapsamında değiştirildi, story job'larında ayrı model workflow/insan kabulü çalıştırılmadı. İş kayıtları DRAFT olarak korunur; fixture sonuçları gerçek bağımsız model review yerine geçirilmez.

## Bilinen sınırlar

- UTF-8 proxy, gerçek tokenizer veya provider-side hard token limiti değildir; ayarlar verilen runtime'a iletilir. Runtime tuning sözleşmeleri fixture seviyesinde doğrulandı, sağlayıcı model uyumu ve cache davranışı için canlı ölçüm gerekebilir.
- Terminal usage yoksa veya tamamlanmamışsa bilinmeyen kalır. Fiyat yalnız mevcut usage sınıflandırması ve açık fiyat teklifi eşleşirse hesaplanır.
- Review rezervi aşama öncesi harcama kontrolüdür; tek bir operasyonun aşımını önceden garanti etmez. Nihai bütçe denetimi kabulü engeller.
- Route önerisi yerel bildirilen istenen model ve sonuçlara bağlıdır; varsayılan rota ve insan kabul kuralları korunur. Model çağrısı eklenmez.

Kanıtlar: codebears-framework-development/token-efficiency-benchmark.json, token-efficiency-historical-holdout.json, token-efficiency-product-tests.log, token-efficiency-docker-tests.log, release-0.13/release-report.json.
Yerel npm CLI çevrimdışı olarak 0.13.0-private sürümüne yükseltildi; önceki paketle eşleşen codebears-run ve codebears-report skill dosyaları yedeklenerek güncellendi. 14/14 host skill yeni paketle eşleşti.
