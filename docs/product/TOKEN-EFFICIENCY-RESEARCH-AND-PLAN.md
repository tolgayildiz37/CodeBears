# CodeBears token verimliliği araştırması ve geliştirme taslağı

2027-01-02 · 0.12.0-private · Araştırma ve kullanıcı tarafından onaylanan geliştirme planı

## Mevcut kanıt

0.2 ve 0.6 aynı slug görevinde üç model aşamasıyla karşılaştırıldı. Kaynak: [gerçek pilot](../../stages/12-mvp-implementation/ENGINEERING-0.6-LIVE-PILOT.md).

| Gösterge | 0.2 | 0.6 | Değişim |
|---|---:|---:|---:|
| Toplam raporlanan token | 228.323 | 206.182 | −%9,70 |
| Input | 220.914 | 199.735 | −%9,59 |
| Output | 7.409 | 6.447 | −%12,99 |
| Cache read | 193.907 | 172.320 | −%11,13 |
| Input eksi cache read | 27.007 | 27.415 | +%1,51 |
| Bağımsız örnek | 7/12 | 12/12 | +5 |
| Review | FAIL | PASS | 0.6 kabul edildi |

Input eksi cache read, varsa cache write'ı da içerir. Fatura değildir. Tek eşleştirilmiş pilot, model/cache koşulları kontrolsüz. 0.12 için yeni canlı karşılaştırma yok. Framework geliştirme profilindeki kullanım raporu 0 gözlem döndürdü; geçmiş pilot raporu ayrı kanıt. 0.6 planning/implementation/review ilk context boyutları 2.404/3.745/3.496 byte; yaklaşık 206 bin toplam token, maliyetin yalnız ilk pakette aranamayacağını gösterir. Çok turlu araç çıktıları, runtime başlangıç içeriği ve tekrar gönderilen geçmiş ayrıca ölçülmelidir.

## Dünya örnekleri

- [Aider repo map](https://aider.chat/docs/repomap.html): semboller, bağımlılık sıralaması ve varsayılan 1.000 token harita bütçesi. CodeBears yerel lexical/symbol ve embedding retrieval'a sahip, ancak seçilen dosyaları bütün içerikle gönderiyor; 16 KiB üstü dosyaları atlıyor.
- [Anthropic context engineering](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents): seçici bilgi alma, compaction, yapılandırılmış notlar ve eski araç sonuçlarının temizlenmesi. CodeBears checkpoint tutuyor; runtime içi compaction/araç çıktısı bütçesi ölçümü ve kontrolü görünmüyor.
- [OpenAI prompt caching](https://developers.openai.com/api/docs/guides/prompt-caching): kararlı ortak prefix, model ve zaman koşullarına bağlı reuse. CodeBears cache usage ölçüyor; renderPrompt değişken context'i rol/runtime talimatından önce yerleştiriyor ve adapter cache başarısını henüz optimize/kanıtlamıyor.
- [OpenCode compaction](https://opencode.ai/docs/compaction): context limitine yakın otomatik sıkıştırma, korunan geçmiş ve context rezervi. CodeBears bu runtime'a yönlendirebiliyor; aşama riskine göre compaction ve output/effort kontrolü ortak sözleşmede yok.
- [Anthropic long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents): dışarıda saklanan ilerleme dosyaları ve incremental ilerleme. CodeBears SDD, revision, checkpoint ve artifact hash ile bunun önemli kısmına sahip.

## Kod denetimi ve öncelikler

| Öncelik | Mevcut durum / eksik | Öneri |
|---|---|---|
| P0 | [stage-context](../../product/src/stage-context.mts) 128 KiB varsayılan; UTF8 byte değerini tokenEstimate diye raporluyor, model token kapasitesini byte limitiyle karşılaştırıyor. | Byte güvenlik sınırı ile tokenizer tahminini ayrı tut; tokenizer yoksa byte üst sınırını açık isimle sun. Tam prompt, araç şemaları, output ve runtime rezervini ayrı ölç. |
| P0 | [loop-checkpoint](../../product/src/loop-checkpoint.mts) maxReportedTokens opsiyonel ve tamamlanan işlemler üzerinden kontrol ediliyor. | Aşama öncesi bütçe, kalan review rezervi, adapter destekliyorsa request limitleri; başarısız/yarıda kesilen kullanım ve bilinmeyen veriyi izle. Terminal sonrası sınır aşımı olasılığını açık göster. |
| P0 | [live-codex](../../product/src/live-codex.mts) her aşamada spec, story, plan, Vault ve varsa repo/MCP kaynaklarını yeniden hazırlıyor. | Requirement/acceptance bilgisi korunarak aşama bazlı projeksiyon, tekrarların kaldırılması, yalnız ilgili referans ve aşama çıktısı. |
| P1 | [repo-context](../../product/src/repo-context.mts) 12 dosya, 64 KiB, tam içerik; 120 dosya tarama sınırı; embedding cache mevcut. | Sembol ve satır aralığı haritası, büyük dosyadan ilgili kesit, içerik/satır hash ve kaynağa erişim; büyük repoda relevance ölçümü. |
| P1 | [prompt-contract](../../product/src/prompt-contract.mts) sabit rol ve runtime talimatı; review yapılandırılmış fakat planlama/implementation serbest metin. | Kararlı prefix, kısa plan/sonuç sözleşmesi, tool çıktısı ve diff için özet + kaynak; runtime desteklediğinde reasoning/output sınırı ve compaction. |
| P1 | [routed-job](../../product/src/routed-job.mts) sabit üç aşama (3–6 işlem), Codex/OpenCode routing ve ayrı reviewer mevcut. | Risk ve görev boyutuna göre planlama eforu, düşük maliyetli model seçimi, ancak mevcut zorunlu review/test/insan kapıları korunmalı. Başarısızlıkta sınırlı escalation. |
| P2 | [usage](../../product/src/usage.mts) ve usage-report cache/usage normalizasyonu var; kabul edilen iş başına maliyet ve aşama bazlı token nedenleri eksik. | Sağlayıcı/model/runtime/aşama sınıfında kullanım, fatura bilgisi varsa maliyet, tekrar/araç hatası/başarı, cache oranı ve kapsam. |

## Geliştirme PRD taslağı (token-efficiency, revision 0)

Amaç: Kabul edilen, doğrulanmış iş başına token ve maliyetin düşürülmesi.

- BR-1: Mevcut revision, artifact, trust boundary, review, test ve insan kabul kuralları korunur.
- BR-2: Kullanımı bilinmeyen çağrı sıfır sayılmaz. Cache read ve reasoning, sağlayıcı semantiklerine göre çifte sayılmaz. Ücretli model çağrısı ayrıca yetkilendirilir.
- BR-3: Tasarruf ancak aynı kabul kriterleri ve bağımsız holdout sonuçlarıyla karşılaştırılır.
- TE-01: Aşama ve iş bazında gerçek raporlanan kullanım, tahmin, cache, varsa maliyet ve kapsama raporu; başarısız çağrılar dahil.
- TE-02: Tam prompt için ayrı byte ve token bütçeleri, aşama öncesi tahmin ve review rezervi, runtime limit yeteneğinin açık raporlanması.
- TE-03: Aşama bazlı minimal ve tekrarları giderilmiş context; zorunlu requirement/acceptance, artifact ve güven sınırları korunur.
- TE-04: Yerel repo map ve ilişkili sembol/satır kesitleri, büyük dosya desteği ve relevance/coverage değerlendirmesi.
- TE-05: Kararlı prompt prefix, kısa çıktı sözleşmesi, tool çıktı sınırı ve runtime compaction/capability profilleri; sadece desteklenen özellik kullanılır.
- TE-06: İş riski ve geçmiş kalite/maliyet verisine göre model/effort önerisi, açık kullanıcı/runtime politikasına tabi escalation.
- TE-07: Sürümlü offline benchmark ve kontrol grubu; kalite düşüşü olmaksızın ilk pilotta ≥%20 toplam token veya maliyet iyileşmesi hedefi. Bu deney hedefidir; sonuç garantisi değildir.

## Ucuz geliştirme sırası

1. Ölçüm ve küçük deterministik fixture'lar. Aynı mevcut kayıtları replay et. Tokenizer, byte proxy, eksik usage, rezerv ve limit testleri.
2. Mevcut stage assembler içinde context projeksiyonu ve dedup; aynı görev için öncesi/sonrası byte ve gereksinim kapsamını ölç.
3. Mevcut retrieval içinde sembol/kesit haritası; yalnız yerel işlemle küçük, orta ve büyük repo fixture'ları.
4. Runtime özellikleri, cache düzeni, tool ve output limitleri; adapter fixture ile doğrula.
5. Mevcut test suite, geçmiş 12 örnek holdout, en az üç farklı büyüklükte offline benchmark. Gerçek token ve başarı karşılaştırması için daha sonra açık izinli sınırlı pilot.

KPI: kabul edilen iş başına toplam input+output token, uncached/cache-write/cache-read, bilinen maliyet, süre, ilk seferde başarı, tekrar ve tool hata sayısı, acceptance coverage. Aynı model ve başlangıç commit'iyle sıcak/soğuk cache sonuçlarını kaydet. Fixture yalnız paket ve mekanizma verimini ölçer; gerçek LLM kalitesi ve fatura tasarrufu canlı kanıt gerektirir.

Araştırma aşamasında harici model işi başlatılmadı. Kullanıcının onayından sonra TE-01–07 yerel olarak geliştirildi. [Uygulama ve doğrulama raporu](../../stages/12-mvp-implementation/ENGINEERING-0.13-TOKEN-EFFICIENCY.md).
