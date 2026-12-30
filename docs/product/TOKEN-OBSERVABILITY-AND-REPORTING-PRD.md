# CodeBears — Token gözlemlenebilirliği ve etkileşimli rapor PRD

**Durum:** Kullanıcı token/cache ölçümü, OpenTelemetry ve filtrelenebilir animasyonlu grafik raporlarını istedi. Aşağıdaki formül, teknoloji ve etap ayrıntıları ürün tasarımı önerisidir. Canlı veri, çalışan sistem, kesin fatura veya platform desteği iddia edilmez.

**12.5–12.6 uygulama durumu:** Yerel sürümlü kullanım defteri, üst/alt toplam çakışmasını önleyen seçim, kapsama alanları, kullanıcı fiyatı üzerinden sınırlı tahmin ve bellekte OpenTelemetry span/histogram örneği eklendi. Yeni dashboard bu defteri, fixture kalite sonuçlarını, filtreli grafik/tablo ve JSON/token CSV indirmesini gösterir. Canlı adapter enstrümantasyonu, kalıcı/dış telemetri, eski import defteriyle birleşim ve gerçek fiyat/latency raporu henüz yoktur. Üst toplamın çocukları kapsaması kullanıcının sağladığı verinin varsayımıdır.

## 1. Amaç ve ilham alınan örnekler

Kullanıcı iş/proje/model/agent/harness/platform/aşama bazında tüketimi, önbellek kullanımını, maliyetin tahminini ve sonuç kalitesini anlamalı; yüksek tüketimin nereden geldiğini ilişkili iş ve çağrılara inerek görebilmeli. [Langfuse metrikleri](https://langfuse.com/docs/metrics/overview) kalite, latency, cost ve kullanım kırılımı; [Grafana değişkenleri](https://grafana.com/docs/grafana/latest/visualizations/dashboards/variables/) interaktif filtre; [Grafana data links](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/configure-data-links/) ayrıntıya inme; [OpenAI cache diagnostics](https://developers.openai.com/api/docs/guides/prompt-caching/diagnostics) cache reuse ve teşhis; [Phoenix pricing](https://arize.com/blog/phoenix-automatic-model-pricing-updates/) sürümlü maliyet kataloğu için incelendi. Kendi ürünümüze uyarlama, bu araçların kurulumu veya birebir arayüz kopyası değildir.

## 2. İşlevsel gereksinimler

| ID | Gereksinim / ölçülebilir sonuç |
|---|---|
| TEL-01 | Adapter bir model çağrısı için kullanım verisi mevcutsa input/output, cache-read/cache-write, reasoning ve diğer yayımlanan alanları, ham alan eşlemesi ve kaynak sürümüyle toplayabilir; yoksa UNKNOWN/NOT_EXPOSED. |
| TEL-02 | Standart OTel span/metric, job→stage→adapter→model çağrısı correlation ve açık veri kaynağı; host toplamlarıyla model çağrılarını çifte toplama yok. |
| TEL-03 | İş/çağrı/proje ve zaman için token, cache, maliyet, süre, kalite görünümü; filter durumları bağlantı ile korunur; tüm sayılar kapsam/eksik veri etiketi taşır. |
| TEL-04 | Gerçek veri yoksa boş/unknown, sıfır veya sahte grafik gösterilmez. Kaynağı, örneklem kapsamını, güncelleme zamanını gör. |
| TEL-05 | Cache etkisi ve fırsatları model/sağlayıcı/stage kırılımıyla; bir providerın hit semantiği diğerine genellenmez. |
| TEL-06 | Dinamik, animasyonlu ve filtrelenebilir grafikler, zaman serisi, stacked bar, heatmap, ayrıntıya inme ve tablo; hareket azaltma, klavye ve ekran okuyucu desteği. |
| TEL-07 | Başarı oranı, token/başarılı iş, review turu, bulgu ve maliyet birlikte; düşük örnekli ve kategoriler arası karşılaştırma riskleri belirtilir. |
| TEL-08 | Yerel dashboard önerisi, varsayılan yerel veri ve no-export; OTLP/harici observability ve veri dışa aktarımı açık kullanıcı ayar ve yetkisine bağlı. |
| TEL-09 | Seçilen zaman/filtreden CSV/JSON export, gizlilik kontrolü ve dosya hedefi; PDF/scheduled raporlar sonraki faz adayı. |
| TEL-10 | Sağlayıcı/kaynak, gerçek/fiyat-tahmini/fatura-dışı, sürüm ve para birimi ayrımı; bilinmeyen fiyat/süre/abonelik sözleşmesinde cost UNKNOWN. |

## 3. OpenTelemetry ve veri akışı

`host/adapter → usage evidence normalizer → OTel spans/metrics + yerel usage store → aggregate query → etkileşimli rapor`. OTel GenAI `gen_ai.client.token.usage` histogram (input/output) ve operation duration vardır; [OTel örneği](https://opentelemetry.io/blog/2026/genai-observability/). [GenAI attributes](https://opentelemetry.io/docs/specs/semconv/registry/attributes/gen-ai/) içindeki `gen_ai.usage.input_tokens`, `output_tokens`, cache-read/cache-creation alanları destek ve sürüm bazında kullanılır. Semconv değişebilir; uygulamada sabit sürüm ve migration politikası zorunlu. Cache alanları input'un alt bileşenidir; toplama tekrar eklenmez. OTel bir toplama/aktarma standardıdır; her CLI/host'un usage alanlarını sağlamasını garanti etmez.

Ölçüm granülaritesi `per_model_call`, `turn_total`, `session_total`, `job_total`, `unknown` kayıtlarında korunur. `usage_source=provider_reported|cli_reported|estimated|not_exposed`, timestamp/model/effective version, provider/runtime/adaptor, job/run/stage ve canonical request ID, span/parent, gözlem completeness ve revizyon kaydedilir. Çocuk çağrıları ve session toplamları aynı faturada tekrar toplanmaz; aggregation seçilen en ayrıntılı tutarlı katmandan yapılır ve coverage açıklanır. Gecikmeli düzeltme, duplicate event ve retry için eşsiz anahtar/upsert + revizyon; bilinmeyen token sayısı null; 0 sadece gerçek ölçülmüş sıfır.

**Veri minimizasyonu:** varsayılan prompt/response/tool payload, sır veya kod içeriği kaydetme; yalnız ihtiyaç duyulan metadata ve sayımlar. Host/sağlayıcı policy ve proje veri sınırı geçerli. Trace örneklemesi usage accounting'i eksiltmemeli: sayaçlar trace sampling'den ayrı korunur veya coverage kısıtı raporlanır. Job ID ve model gibi çok değişken kimlikler metrik label cardinality'sini büyütmemeli; bunlar trace/event/yerel store'da, metriklerde düşük kardinaliteli boyutlar kullanılmalı. Multi-user/isolation, retention, silme/backup, erişim politikası ve export rızası 12 öncesi açık.

## 4. Provider semantiği, formüller ve örnek

Normalize alanlar: `input_total`, `input_uncached`, `cache_read`, `cache_write`, `output_total`, `reasoning_subset` ve her alanın `known/source`. `output_total` içindeki reasoning tekrar toplanmaz. Provider ve API'ye özgü doğrulanmış mapping ve sürüm olmadan input toplamı türetilmez. Örneğin OpenAI belgelerinde cache read input toplamının içindedir; [OpenAI kullanım](https://developers.openai.com/api/docs/guides/agents-api/observability). Claude Messages API'de `input_tokens` cache dışı parçadır; toplam `input_tokens + cache_creation_input_tokens + cache_read_input_tokens` olarak belgelenir; [Claude usage](https://platform.claude.com/docs/en/build-with-claude/prompt-caching). Bunlar farklı API/mod ve sürümlere genelleştirilmez.

| Metrik | Tanım ve sınır |
|---|---|
| Input/output token | Kaynağın bildirimi; tahmin ayrı işaretlenir, bilinmeyen sıfır sayılmaz. |
| Cache read oranı | Uyumluluğu bilinen, input>0 ve cache read bilinen çağrılarda `Σcache_read / Σinput_total`; coverage = uygun çağrı / tüm çağrı. Bu, request hit rate değildir. |
| Request cache hit oranı | Yalnız provider hit koşulu ve yeterli veri biliniyorsa cache-read>0 gözlenen uygun istek / uygun istek; cache read unknown istekleri paydadan çıkar ve coverage göster. |
| Tahmini ücret | Provider/model/sözleşme/sürüm/geçerlilik tarihi/birim/para birimi ve geçerli **ayrık** fatura kategorileri biliniyorsa Σ(token × uygun fiyat); abonelikte fatura tahmini iddia edilmez. Fiyat veya sınıflandırma yoksa UNKNOWN. |
| Tahmini cache etkisi | Aynı çağrı seti için açık bir varsayımsal no-cache baseline ve gerçek cache read/write fiyatları biliniyorsa baseline−estimated; negatif olabilir, gerçekleşen fatura değildir. |
| Başarılı iş başına token | Bilinen token toplamı / değerlendirilmiş PASS iş sayısı; scope, eksik veri ve sıfır payda göster; farklı iş zorlukları ayrı. |
| Token/review turu | İlgili stage ve tur için bilinen kullanım; çağrı sayısı tura eşit varsayılmaz. |
| Latency | Kaynağına göre p50/p95 ve kapsama oranı; tahmini maliyet/kaliteyle birlikte yorum. |
| Başarı oranı | `PASS/(PASS+FAIL)`, blocked/cancelled/not evaluated dışarıda ve ayrıca sayılır; ilk ve son teslim ayrılır. |

**Örnek:** 1.000 toplam input içinde 400 cache-read, 100 output ise toplam 1.100; 1.500 değil. 400/1.000=%40 token-bazlı cache read oranı, istek hit oranı veya toplam maliyet tasarrufu değildir. Ücret hesaplanabilmesi için bu 1.000'in fatura açısından cache-read/write/uncached sınıfları ve oranları eksiksiz bilinmelidir. [OpenAI](https://developers.openai.com/api/docs/guides/agents-api/observability) cache yüzdesinin toplam görev maliyeti tasarrufuna eşit olmadığını belirtir.

## 5. Kullanıcı deneyimi ve raporlar

Önerilen rapor yüzeyi sohbetten açılabilen **yerel web dashboard**; kendi chat arayüzü gerektirmez. CLI/host sohbetinden başlatma, kullanıcı izni ve yerel adres/oturum güvenliği ile. Grafik aracı/UI framework seçimi açık. İlk özellik seti:

1. **Genel Bakış:** input/output, cache read %, tahmini maliyet, iş başarı oranı, coverage ve önceki dönem; token ve cost zaman grafikleri.
2. **Cache ve Context:** model/aşama bazında read/write/uncached stacked bar, hit oranı trendi, gün/iş bazlı heatmap, sadece providerın sunduğu cache-miss teşhisleri ve kapsam.
3. **İş/Pipeline:** ilgili iş timeline'ı, plan→geliştirme→review stage bazlı token/cost, 1/2 review turu, bulgular ve span/kanıta drill-down.
4. **Model/Adapter:** kategori ve koşul bazında başarı, token/başarılı iş, latency ve tahmini cost dağılımı; sample count/LOW_CONFIDENCE; model ve harness sürümü ayrımı.
5. **Veri Kalitesi:** provider/runtime bazında coverage, NOT_EXPOSED, unknown, partial ve tahmini sayılar; manuel handoff veya CLI sadece session toplamı sağlıyorsa iş/çağrı granülaritesi iddia edilmez.

Filtreler: zaman, user/workspace/proje, iş/kategori, stage/review turu, platform/adapter, provider/model/version, kullanıcı/agent, outcome, source/completeness. Her grafik veri kaynaklı animasyon, filtre geçişleri ve ayrıntı etkileşimleri ile zengin olabilir; `prefers-reduced-motion` ve kullanıcı motion toggle, klavye navigasyonu, metin/tablo alternatifi, renk dışı işaretleme sağlanır. [W3C motion](https://www.w3.org/WAI/WCAG22/Techniques/css/C39.html). Grafikler yüklenirken veya veri yokken değer uydurulmaz.

## 6. Kabul ve test örnekleri

- OpenAI tarzı toplam input 1000/read 400/output 100 örneğinde total 1100; Claude 500 uncached+400 read+100 write input 1000, output 100 → total 1100. 0 ve UNKNOWN ayrı.
- Sampled trace olsa da usage coverage doğru; hem child span hem session toplamı varsa double count yok.
- Eksik fiyat, abonelik, karışık para birimi veya eksik usage için fatura/tasarruf iddiası yok.
- Stage, model ve zaman filtresi tüm bağlı kart ve tablolarda eşleşir; veri tazelik/coverage gösterilir.
- 2 review sınırı ve 5 bulgu uyarısının token/kalite raporuna doğru yansıması; düşük veriyle kesin model sıralaması yok.
- Reduced-motion aktifse gereksiz animasyon kapanır; klavye ve ekran okuyucu ile temel rapor erişilir.
- Gerçek platform metriği yalnız gerçek fixture ve runtime conformance ile PASS. Araştırma aşamasında tümü NOT_RUN.
