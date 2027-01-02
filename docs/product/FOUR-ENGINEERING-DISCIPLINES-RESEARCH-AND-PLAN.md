# CodeBears — Prompt, Context, Harness ve Loop Engineering

**Tarih:** 1 Ocak 2027 · **İncelenen ürün:** 0.2.0-private, `f2e3ec6` · **Statü:** Kullanıcı tarafından 1 Ocak 2027'de kabul edilen geliştirme planı. İlerleme ve doğrulama raporu ayrı kaydedilir.

## 1. Yönetici özeti

CodeBears dört disiplin için olgun bir kavramsal çerçeveye ve çalışan bir yerel geliştirme omurgasına sahip. Onaylı 02 kataloğunda 83 yetkinlik tanımlı. Bu yetkinliklerin ürünle eşleşen kısmı henüz eşit olgunlukta değil. En büyük kaldıraç, mevcut PRD/story, worktree, ayrı review, gerçek test, insan kabulü ve çoklu platform rotasını koruyarak bunları sürümlü prompt/context, güvenilir çalışma ortamı ve ölçülebilir geri bildirim döngüsü ile birleştirmek.

Araştırmada endüstride yayımlanmış mühendislik deneyimleri, açık standartlar, yaygın açık kaynak projeleri, resmi ürün dokümanları ve bilimsel benchmark'lar kullanıldı. Dört alan için tek bir küresel norm veya objektif popülerlik sıralaması bulunmadığından, birden fazla bağımsız kaynağın ortaklaştığı uygulamalar önceliklendirildi. Loop Engineering, agent döngüleri, durable execution, evaluator–optimizer ve sürekli iyileştirme pratiklerini kapsayan çalışma tanımıdır. Proje kaynakları ve yayımlanmış teknik belgeler incelendi, yeni canlı benchmark yürütülmedi.

## 2. Dünyadaki referans yapılar ve ortak özellikler

### 2.1 Prompt Engineering

| Referans | Mimari/pratik | CodeBears açısından değer |
|---|---|---|
| OpenAI Prompt Engineering [S1] | Kodda sürümlenen prompt, tipli dinamik alanlar, talimat ve görev verisinin ayrımı, örnekler, regression eval, kademeli rollout | Platformlar arasında aynı görev sözleşmesini denetlenebilir biçimde üretmek |
| DSPy/GEPA [S2] | Girdi/çıktı imzası, eğitim örnekleri, ölçülebilir metrik, aday prompt varyasyonlarının değerlendirilmesi | Prompt kalitesini kontrollü deneylerle geliştirmek, model değişimlerinin etkisini ölçmek |
| GitHub Spec Kit [S3] | Proje constitution, spec, clarify, plan, task, analyze, implement ve converge; hafif ve tam iş akışı seçenekleri | Belirsizliği kodlama öncesinde çözmek, gereksinim ve uygulama tutarlılığı |
| Superpowers [S4] | İhtiyaca göre devreye giren küçük skill'ler, plan, test-first, systematic debugging, completion verification | Mevcut uzman skill paketine daha güçlü prosedür ve doğrulama davranışı eklemek |

**Ortak özellikler**

- Talimatların yetki sırası, görev amacı, rol, açık kapsam, yasaklar ve başarı ölçütleri.
- Veri alanlarının tipli olması, dinamik verinin güven sınırının belirlenmesi, deterministik çıktı doğrulaması.
- Sürümlü, modüler, tekrar kullanılabilir prompt/skill ve model/platform uyarlamaları.
- Representative örnekler, edge case'ler, adversarial girişler, prompt regresyonu ve kontrollü model karşılaştırması.
- Kalite, token, maliyet ve gecikmenin beraber ölçülmesi. Optimize edilmiş prompt'un ayrı test setiyle doğrulanması.

### 2.2 Context Engineering

| Referans | Mimari/pratik | CodeBears açısından değer |
|---|---|---|
| Anthropic Context Engineering [S5] | Az ve ilgili bağlam, ihtiyaca göre keşif, eski tool sonucunu temizleme, compaction, kalıcı notlar, görev odaklı ayrı oturumlar | İlgili PRD, mimari ve geçmiş derslerin bütçeli seçimi, uzun işlerde devamlılık |
| OpenAI Harness Engineering [S6] ve AGENTS.md [S7] | Küçük kök yönlendirmesi, hiyerarşik repo talimatları, kaynak dokümanlara navigasyon, güncellik/link kontrolleri | CodeBears ve hedef repo bilgisinin agent tarafından bulunabilir ve doğrulanabilir olması |
| Model Context Protocol [S8] | Araç keşfi, tipli sözleşmeler, yetkilendirme, kullanıcı kontrolü | Belgeler ve harici tool'lar için seçmeli standart bağlantı |
| Anthropic Long-running Agents [S9] | İlk ortam hazırlığı, feature/checklist ve oturumlar arası ilerleme dosyası | Uzun görevde her yeni oturumun doğru hedef ve kalan iş ile başlaması |
| LangGraph [S10] | Thread checkpoint'leri, uzun süreli memory store, stateful devam | Mevcut SQLite iş belleği ile oturum bağlamını bağlamak |

**Ortak özellikler**

- Context window kapasitesi ve görev bazlı token bütçesi, önem sırasına göre seçim.
- Kaynak kimliği, güncellik, yetki, commit/sürüm ve hash ile lineage.
- Repo keşfi, progressive disclosure, gerekli dosya/simge ve kararların alınması. Arama yönteminin etkisi ölçülerek seçilmesi.
- Görev belleği, proje belleği ve onaylı politikaya ayrı güven düzeyleri.
- Hassas alanları filtreleme ve dış içerikten gelen prompt injection riskinin kontrol düzleminde yönetimi.
- Uzun oturumların sıkıştırılması ve kritik gereksinimler, kalan işler, doğrulama ve kararların kaybolmadan devri.

### 2.3 Harness Engineering

| Referans | Mimari/pratik | CodeBears açısından değer |
|---|---|---|
| OpenAI Harness Engineering [S6] | Agent tarafından çalıştırılabilir repo, worktree başına uygulama örneği, UI/browser, log/metric/trace erişimi, mekanik mimari denetimi, sürekli bakım | Agent'ın uygulamanın gerçek davranışını ölçüp kendi çıktısını kanıtlaması |
| Anthropic Long-running Agents [S9] | Hazır ortam, küçük doğrulanabilir adım, uygulama davranışı testi, kayıtlı ilerleme ve temiz devam | Tutarlı uzun süreli yürütme |
| OpenHands Software Agent SDK [S11] | Modüler runtime API, yerel veya geçici Docker/Kubernetes workspace | Mevcut adaptör portunda sandbox ve taşınabilir ortamın kuvvetlendirilmesi |
| Superpowers [S4] | İzole worktree, test baseline, kod review ve gerçek doğrulama | Mevcut worktree/test kapısının daha kapsamlı kullanımı |
| Anthropic Agent Evals [S12] ve SWE-bench [S13] | Tekrarlanabilir görev ortamı, grader, birden fazla trial, test edilmiş sonuç ve kayıtlı yörünge | Harness kalitesini model kalitesinden olabildiğince ayrıştırmak |

**Ortak özellikler**

- Tekrarlanabilir ve izole çalışma ortamı, açık tool/network/secret izinleri, model ve executable kimliği.
- Capability negotiation, sınırlı yetki, deterministik schema ve policy enforcement, güvenli durum geçişleri.
- İş başlatma/bitirme kanıtı, timeout/cancellation, kaynak limiti, checkpoint ve idempotent operasyonlar.
- Agent'ın kullanabildiği testler, lint, typecheck, mimari kısıtlar, fixture, uygulama runtime log ve UI kanıtı.
- Ortamın anlaşılır dokümanları, build/setup tarifleri, hata mesajı ve düzeltme yönlendirmesi.
- Artifact ile bağlı doğrulama, audit kayıtları, trace ve maliyet ölçümü, kontrollü onay.

### 2.4 Loop Engineering

| Referans | Mimari/pratik | CodeBears açısından değer |
|---|---|---|
| ReAct [S14] | Çevre ile etkileşim, gözleme bağlı bir sonraki adım | Agent'ın yeni kanıta göre planını güncellemesi |
| Anthropic Building Effective Agents [S15] | Prompt chaining, routing, parallelization, orchestrator–workers, evaluator–optimizer; ihtiyaca göre en basit yürütme | Dar işte hafif akış, karmaşık işte kontrollü iterasyon |
| LangGraph [S10] | Kalıcı state, fail/retry/resume, insana duraklatma, streaming | Durdurulan işin doğrulanabilir checkpoint'ten devamı |
| OpenAI Harness Engineering [S6] | Agent review geri bildirimi ve tekrar; bakım/entropy temizliği için başka döngüler | İş geliştirme döngüsü ile framework kalite iyileştirmesinin bağlı olması |
| Spec Kit [S3], Superpowers [S4] | Tutarlılık kontrolü, test-first ve kanıta dayalı debug, kalan işi yeniden planlama | Başarısız test ve review'un kapsamlı fakat sınırlı düzeltme girdisi olması |
| Anthropic Evals [S12], METR [S16] | Ortam sonucu, tekrarlı deneme, task complexity ve güvenilirlik ölçümü | Tek iş başarısına dayalı genel model iddiasından kaçınmak |

**Ortak özellikler**

- Hedef, acceptance kriteri ve planın başlangıçta sabitlenmesi, her adımda gözlenebilir ilerleme.
- Plan → act → observe → evaluate → adapt/stop; evaluator ve uygulayıcı sorumluluklarının ayrımı.
- Test ve doğrulama bulgularına göre sınırlı düzeltme, hata sınıfına göre retry/escalation.
- Tekrarlı aynı hata veya ilerleme göstermeyen adımlarda duruş; toplam süre/işlem/token/maliyet bütçesi.
- Güvenli checkpoint, yan etki kontrolü, insan müdahalesi ve güncel artifact ile nihai başarı kararı.
- İşler üzerinden toplanan güvenilir derslerin prompt, context, harness ve test iyileştirmesine geri dönmesi. Değişiklikler onaylı metrik ve ayrı regression seti üzerinden seçilmeli.

## 3. CodeBears mevcut yetkinlikleri ve fark analizi

### 3.1 İncelenen temel

| Disiplin | Onaylı tasarım yetkinliği | P0/P1/P2 | Ürün durumu (nitel) |
|---|---:|---:|---|
| Prompt | 18 | 8/9/1 | Başlangıç + uzman skill omurgası |
| Context | 21 | 9/12/0 | Temel iş ve proje bağlamı |
| Harness | 22 | 17/4/1 | En güçlü çalışan altyapı, güvenilirlik açıkları |
| Loop | 22 | 13/7/2 | Sınırlı, kanıta bağlı geliştirme akışı |
| Toplam | 83 | 47/32/4 | Ürün operasyonel kanıtı özellik bazında farklı |

P0/P1/P2 sütunu mevcut katalog sınıflamasıdır. Tasarım kabulü sertifika veya uygulanmış yetkinlik sayısı olarak kullanılmamalı. Puanlama için yeni karşılaştırmalı deney gerekiyor. Katalog kaynaklarının PE/CE/HE özgün tam metinleri eksik olduğundan tasarım baseline'ındaki açık kaynak riski sürmektedir. [Onaylı katalog](../../catalogs/approved/02-ai-engineering/AI-ENGINEERING-DISCIPLINE-CATALOG-v1.0.md), [yetkinlik YAML](../../catalogs/approved/02-ai-engineering/AI-ENGINEERING-COMPETENCY-CATALOG-v1.0.yaml).

**Gerçek kanıt**

- 0.1.0 pilot: gerçek Codex üç aşama, 4/4 uygulama testi, ayrı session review PASS, kullanıcının açık kabulü, ACCEPTED.
- 0.2.0 pilot: Codex → OpenCode → Codex, 6/6 uygulama testi; ASCII dışı `É` dönüşümünde iş kuralı ihlali review'da bulundu, NEEDS_ATTENTION. Bu sonuç testten geçen hatanın ayrı reviewer tarafından yakalanmasına örnektir. Üç terminal aşama ve token kullanım gözlemi bulunmaktadır.
- Son raporda 104/104 ürün testi, ek dört karma akış kontrolü, boş cache ile özel npm kurulum doğrulaması ve 14 skill (ortak + 13 uzman) kaydedilmiş. Bu araştırmada tekrar test koşturulmadı.

Kaynaklar: [MVP kabul](../../stages/12-mvp-implementation/MVP-ACCEPTANCE.md), [karma model doğrulaması](../../stages/12-mvp-implementation/MULTI-PLATFORM-VALIDATION.md), [ürün README](../../product/README.md).

### 3.2 Özellik bazlı kıyas

Durum: **Var** çalışan ürün veya kaynak kod davranışı, **Kısmi** sınırlı uygulama ya da fixture, **Eksik** incelenen aktif uygulamada genel yetenek bulunamadı. Öncelikler bu raporun önerisidir.

| ID | Beklenen kabiliyet | CodeBears bugün | Fark ve öneri |
|---|---|---|---|
| PE-1 | Rol, görev, talimat, çıktı | Var. `routed-job` planner/developer/reviewer/fix prompt'ları, uzman skill'ler | Koru. Prompt sözleşmesini ayrı modül ve versiyonlara taşı |
| PE-2 | Typed prompt composition, platform mapping | Kısmi. Ortak metin, stage route, CLI aktarımı, review JSON çözümleme | P0. Sürümlü prompt + template parametreleri, schema, platform capability ve render hash |
| PE-3 | Instruction hierarchy, injection test | Kısmi. Context/önceki plan/review untrusted olarak etiketleniyor, runtime sınırlı | P0. Policy ile görev verisi ayrı yapılandırılsın, adversarial test ve ihlal ölçümü |
| PE-4 | Spec örnekleri ve acceptance trace | Var/Kısmi. PRD iş kuralı ve gereksinim ID, feature revision, story | P0. Her koşula olumlu/olumsuz/sınır örneği ve evidence eşlemesi. Çelişki/eksik case analizi |
| PE-5 | Prompt regresyonu/model karşılaştırması | Kısmi. Fixture değerlendirme, runtime/token verileri var | P1. Sürüm başına eval paketi, holdout, karşılaştırma ve onaylı rollout |
| PE-6 | Prompt optimization | Eksik. Genel metrik tabanlı aday üretme/karşılaştırma yok | P2. Yeterli veri sonrası DSPy benzeri offline experiment |
| CE-1 | Task context ve lineage | Var. Story/spec revision, project map, worktree commit, Vault digest, handoff şema v4 | Koru. Ortak stage context manifest ile otomatik ve manuel aynı envelope |
| CE-2 | Seçici retrieval | Kısmi. Proje kapsamlı FTS5 Vault araması, en fazla 5 incelenmiş ders, içerik sınırı | P1. Repo doc/code/symbol discovery, source locator, freshness ve relevance bütçesi; mevcut FTS korunsun |
| CE-3 | Token budget | Kısmi. Canlı context 128 KiB, prompt/plan byte sınırları, raporlanan token/usage | P0. Model context kapasitesi, stage token bütçesi, rezerv, mandatory öğeler, overflow planı |
| CE-4 | Context compaction/resume | Kısmi. Manuel önceki stage özetleri, otomatik plan metni, kayıtlı state | P0/P1. Structured checkpoint, kritik ID koruması, progress log ve yeniden yükleme testi |
| CE-5 | Trust, privacy, freshness | Kısmi. Vault aday/review/expiry/revoke, proje scope, untrusted reference, stale story guard | P0. Secret redaction ve data classification, kaynak/commit hash, context manifest audit |
| CE-6 | Repo knowledge map, MCP | Kısmi. `AGENTS.md` CodeBears repo'da var, skill ekosistemi ve host bağlantısı | P1. Hedef repo readiness ve kısa indeks, onaylı MCP tool/resource sözleşmesi. İhtiyaç olmadığı sürece ek servis yok |
| HE-1 | Multi-runtime/adapters | Var. Codex ve OpenCode ortak portu, stage routing, manuel platform akışı | Koru. Capability probe, model kimliğini kanıta bağlama ve conformance suite |
| HE-2 | Isolation, permissions | Kısmi. Git worktree, Docker checkout, Codex MXC, OpenCode deny allow list | P0. OpenCode ve test subprocess için gerçek izolasyon, network/secret policy, process-tree cancellation, fail-closed |
| HE-3 | Tests and quality gates | Var. Gerçek test, review + artifact hash + kullanıcı kabulü | Koru. P0. Repo gate manifest, baseline/changed-test, lint/typecheck, security, mimari kurallar, changed acceptance evidence |
| HE-4 | Reproducible environment | Kısmi. npm pack, offline kurulum, worktree fixture | P1. Hedef repo için bootstrap/health/smoke/cleanup ve per-worktree test uygulaması |
| HE-5 | Observability | Kısmi. Token/cache, OTel, dashboard, evidence, terminal receipt | P0/P1. End-to-end run/stage/tool/test trace, actual model/version, test ve app log/metric, redact ve retention |
| HE-6 | Recovery, execution budget | Kısmi. Revision/CAS, durable runs, UNKNOWN block, planning/review receipt reconciliation, timeout | P0. Yazmalı process-tree terminal kanıtı, checkpoint/recovery, idempotency ve global budget |
| HE-7 | Identity and review assurance | Kısmi. Ayrı bildirilen session ve artifact/output hash; kurumsal yetki doğrulanmıyor | Koru. P2. İhtiyaç halinde güvenilir reviewer principal/attestation ve harici CI evidence |
| LE-1 | Uygulama, test, review, fix | Var. 3/5 model işlemi, max iki review, ayrı worktree ve review, PASS şartı | Koru. P0. Açık state ve failure classification |
| LE-2 | Test failure refinement | Eksik. Başarısız test doğrudan STOPPED | P1. İzinli bütçede test bulgusu → fix → tekrar test, mevcut iki review turuna bağlı ayrı test düzeltme bütçesi |
| LE-3 | Durable resume + retry | Kısmi. UNKNOWN duruş ve fixture recovery | P0. Gerçek gözlem + idempotency; otomatik retry yalnız kesin yan etkisiz durum ve önceden izinli limit |
| LE-4 | Progress/stagnation | Kısmi. Tur/işlem/timeout sınırı var | P1. Evidence delta, aynı fingerprint/patch/test tekrarının tespiti, no-progress stop |
| LE-5 | Spec convergence, decomposition | Kısmi. Dikey story, plan, acceptance ve revision guard | P1. Cross-artifact consistency ve requirement coverage; risk ve bağımlılığa göre story sırası |
| LE-6 | Learning loop | Kısmi. Review'dan Vault adayı, FTS, yerel inceleme/revoke, usage ve bulgu eşiği | P1. Root cause ve doğrulanmış fix ile ders, regression testi/skill/prompt önerisi, etkisi ölçülmüş insan onayı |

Kod kanıtları: [routed-job](../../product/src/routed-job.mts), [live-codex](../../product/src/live-codex.mts), [live-adapters](../../product/src/live-adapters.mts), [feature-plan](../../product/src/feature-plan.mts), [manual-handoff](../../product/src/manual-handoff.mts), [vault](../../product/src/vault.mts), [local-tests](../../product/src/local-tests.mts), [workspace-artifact](../../product/src/workspace-artifact.mts), [fixture-evaluation](../../product/src/fixture-evaluation.mts), [telemetry](../../product/src/telemetry.mts), [review-guard](../../product/src/review-guard.mts).

### 3.3 Korunacak özellikler

Spec Kit ve Superpowers gibi yapıların belirli özellikleriyle karşılaştırıldığında CodeBears'ın mevcut ürününde şu ayırt edici bileşim bulunuyor. Genel benchmark üstünlüğü henüz ölçülmedi.

1. İş kuralı ve gereksinim ID'leri, yürütülebilir dikey story, revision ve stale yürütme engeli. Markdown tabanlı artefact pratiklerine ek olarak kalıcı veri tutarlılığı vardır.
2. Platformdan bağımsız çekirdek, aşama bazlı farklı model/runtime ve otomatik veya manuel devir. Yeni tek-runtimelı agent framework'üne geçilmesi gerekmez.
3. Gerçek test ve ayrı session review'un güncel artifact'e bağlanması. İnsan kabulü işin kapanış koşuludur. Başarısız veya stale evidence kabul üretemez.
4. En fazla iki review turu ve beş farklı doğrulanmış High/Critical bulgu uyarısı (önceden onaylı başlangıç tercihi). Yeni iterasyonlar bu kurala göre tasarlanmalı. Bir işin bulguları modelin kalıcı yetersizliğine otomatik karar vermemeli.
5. Vault'ta aday ve gözden geçirilmiş ders ayrımı, süre sonu ve revoke, kaynak/digest ve proje kapsamı. Yeni öğrenme sisteminde bunlar kullanılmalı.
6. Profil ayrımı, yerel npm paket, 14 skill, bağımsız iş worktree'si, revision/CAS, UNKNOWN'da yürütme duruşu, token/cache/OTel/dashboard.
7. 83 yetkinliklik onaylı katalogdaki disiplin ve sorumluluk ayrımı, protected control plane, least privilege ve insan yetkisi. Kaynak kataloğun yeni sürümüne ihtiyaç doğarsa ayrı fark ve kabul kaydıyla ilerlenmeli.

## 4. Önerilen hedef mimari

Mevcut `feature → story/job → run-job → runtime adapter → test/review → human decision` akışı temel alınır. Her yeni katman önce mevcut veri ve giriş noktalarıyla bütünleştirilir.

```mermaid
flowchart TD
    A[PRD / Tasarım / Story] --> B[Prompt ve context paketleme]
    K[Repo dokümanları / Vault] --> B
    B --> C[İşin yürütme ve bütçe profili]
    C --> D[Stage route / Codex / OpenCode]
    D --> E[İzole worktree ve araçlar]
    E --> F[Gerçek test ve kalite kapıları]
    F --> G[Ayrı review ve artifact kanıtı]
    F -->|İzinli düzeltme| D
    G -->|Sınırlı fix| D
    G -->|Güncel başarı| H[İnsan kabulü]
    E --> I[Checkpoint ve trace]
    F --> I
    G --> I
    I --> J[Eval ve iyileştirme adayları]
    J --> K
```

Ortak execution snapshot; job/feature revision, commit, requirement/acceptance IDs, prompt version/hash, context manifest/hash, route/runtime/model, tool policy, test suite version, bütçe ve artifact'i bağlamalı. Bütün audit kaydında hassas prompt/metin saklama zorunlu değildir. Redacted metadata ve erişim kontrollü, gerektiğinde saklanan metin yeterli olmalı. Şema versioning eski kayıtların okunabilirliğini korumalı.

## 5. Uygulama planı

Her paket bağımsız test edilebilir, yerel/fixture başlangıcı ve kontrollü gerçek pilot sonrası kabul koşulu içerir. Zaman tahmininden önce repository'de story refinement yapılmalı. Öncelik güvenli yürütme ve ölçüm altyapısına verilir.

| Sıra / paket | İhtiyaç ve teslimat | Öncelik / bağımlılık | Önerilen kabul koşulu |
|---|---|---|---|
| ENG-01 Reference baseline + eval | Dört disiplinin 83 katalog ID'sini source/test/evidence durumuyla eşle; sürümlü fixture suite, pilot görev seti, grafikte baseline | P0, başlangıç | Tüm katalog ID'leri eşleşir; tasarım/fixture/live kanıt türlerini gösterir; pilot görevlerde env, grader ve revision pinlenir |
| ENG-02 Prompt contract | Mevcut dört rol prompt'unu sürümlü typed template; stage output schema, render determinism, conflict/injection fixture, prompt diff | P0, 01 | Eski route ve manuel akış geçer; hatalı şema ve policy override fixture reddedilir; her yürütme prompt sürümü/hash raporlar |
| ENG-03 Context manifest | Handoff ve otomatik stage için ortak schema; mandatory PRD/story ID, file/commit/digest, trust, token bütçesi, source manifest; redaction | P0, 01–02 | Eski story guard durur; aynı girişte deterministik manifest; bütçe aşımında kritik kabul kriteri düşmez, gizli dosya fixture'ı aktarılmaz |
| ENG-04 Harness güvenliği | Runtime capability ve policy profile; test subprocess sandbox, gerçek process-tree cancel, izinli egress ve secret sınırı; receipt/recovery | P0, 01 | Yan etkili UNKNOWN otomatik tekrar edilmez; crash/cancel ve stale artifact senaryolarında ikinci işlem açılmaz; güvenli ortam doğrulanamadığında iş bloklanır |
| ENG-05 Verification harness | Repo test manifest, baseline, acceptance/evidence matrix; lint/typecheck/security/architecture gate, UI screenshot/browser ve runtime smoke isteğe bağlı profil | P0/P1, 03–04 | ASCII `É` pilot bulgusu test senaryosunda yakalanır; test/review farklı artifact ile PASS üretemez; gate sonuçları dashboard'da görünür |
| ENG-06 Durable loop | State checkpoint, failure classes, no-progress detector, bütçe ledger; test-driven fix ve izinli retry; pause/resume/escalation | P1, 03–05 | Crash ve timeout sonrası bilinen checkpoint'ten güvenli devam veya blok; aynı hata tekrarı durdurur; iki review üst sınırı korunur; limits aşılamaz |
| ENG-07 Repo legibility + retrieval | Repo readiness, kısa AGENTS kılavuzu, doc indeks/ADR, lexical ve symbol search, progressive disclosure, doc drift kontrolü | P1, 03 | Repo içi hedef dosyaların seçimi ölçülür; ilgisiz veya stale sonuçlar filtrelenir; küçük işte tüm repo dump edilmez |
| ENG-08 Agent run observability | Ortak run/stage trace, context/token budget actual farkı, test/review bulgusu, no-progress, elapsed, cost coverage; dashboard dilimleri | P1, 01–06 | Runtime/model/prompt/context/version bazında başarım ve token karşılaştırması; UNKNOWN maliyet açıkça raporlanır |
| ENG-09 Learning + prompt experiments | Vault adayı → root cause → regression case → onaylı ders; offline prompt/context varyasyon eval, rollback | P1/P2, 01–08 | Holdout performansı ve maliyet karşılaştırılır; aday ders ve prompt yetkili inceleme olmadan aktif policy olamaz |
| ENG-10 Capability expansions | MCP allowlist adapter, ek runtime, paralel bağımlılıksız story, güçlü reviewer identity gerektiğinde | P2, 04–09 | Desteklenen yetenek matrisi ve conformance; izolasyon ve budget ayrımı; insan onayı korunur |

### Uygulama dilimleri

- **0.3 – Temel sözleşme ve ölçülebilirlik:** ENG-01, ENG-02, ENG-03. İlk iş baseline/evidence, sonraki iş typed prompt ve context manifest. Eski API/CLI davranışları korunur.
- **0.4 – Sağlam yürütme:** ENG-04, ENG-05. İzinli sandbox ve repo başına doğrulama yaklaşımı.
- **0.5 – Uzun iş ve agent erişilebilirliği:** ENG-06, ENG-07, ENG-08. Deterministik recovery ve iş bütçesi, bağlam ve runtime gözlemlenebilirliği.
- **0.6+ – Kontrollü sürekli iyileştirme:** ENG-09, ENG-10. Gerçek pilotlardan yeterli örnek biriktikçe optimize etme ve yeni platformlar. Sürüm numaraları plan önerisidir.

Her paket CodeBears feature workflow'unda PRD → teknik tasarım → dikey story → route ile yürütülmeli. Proje başına adoption düşük sürtünmeli olmalı. Küçük işler mevcut hafif aşama rotasını kullanır, karmaşık işler context/checkpoint genişletmesini etkinleştirir. Gelişmiş yetenek etkinleştirildiğinde ona ait güvenlik kontrolleri de etkin olmalı.

## 6. Başarı ölçümü ve karşılaştırmalı pilot tasarımı

Baseline 0.2.0, aynı model/runtime, repo snapshot, acceptance, bütçe ve grading koşullarında yeni sürümle karşılaştırılmalı. Fixture davranışı, gerçek model trial'ı ve gerçek kullanıcı işi ayrı raporlanır. Birden fazla trial ve model varyasyonu kullanılır. Maliyetli çağrılar açık kullanıcı iznine bağlıdır.

| Alan | Metrikler | Önerilen ilk hedef |
|---|---|---|
| Prompt | Structured output validation, instruction adherence, requirement coverage, model-route parity | Deterministik schema geçiş/ret testleri tam; live baseline'a göre eşit/iyi task success |
| Context | Mandatory context retention, invalid/stale refs, retrieval P/R, context token ve cache, handoff fidelity | Fixture'da kritik gereksinim kaybı ve izinsiz veri aktarımı 0; gerçek pilotta token ve retrieval kalitesi ölçümü |
| Harness | Unauthorized action, sandbox conformance, stale acceptance, reproducibility, cancellation/recovery, gate coverage | Güvenlik ve stale acceptance fixture'larında 0 kabul ihlali; desteklenen runtime başına conformance |
| Loop | Pass@1, task completion, fix success, false completion, stagnation, retries, cost per accepted task | Aynı bütçede başarı oranını artırmak; false acceptance/limit ihlali fixture'da 0 |
| Framework | İnsan müdahale süresi, accepted task latency, token/cost per accepted story, failure causes | Pilot baseline'ına göre ölçülebilir iyileşme; maliyet eksikliği metadata'da görünür |

Önerilen ilk veri seti 24–40 tutulan görev: bug fix, küçük feature, regression, sınır değer/Unicode, multi-file refactor, UI, docs, flaky test, adversarial content, tool timeout, stale revision, permission violation. Deterministik güvenlik fixture'ları ayrı. Kod benchmark'ı için SWE-bench'in küçük seçkisi (ortam ve test izinleri elverdiğinde) ve kullanıcıya ait gerçek repo görevleri. Prompt tuning görevleri holdout ile karışmamalı. Her karşılaştırmada en az üç trial, success oranı ve örnek sayısı, maliyet kapsamı ve belirsizlik raporu. Hedef rakamlar baseline sonuçlarından sonra kalibre edilmeli.

## 7. Yol haritası kararı

Önce ENG-01–03 geliştirmelerini öneriyorum. İlk gerçek pilotta ayrı reviewer'ın yakaladığı eksik iş kuralı örneğini eval setine koymak, CodeBears'ın mevcut avantajını test edilebilir bir iyileştirme döngüsüne dönüştürür. ENG-04 ve ENG-05, kontrol edilen yerel ortamdan daha güvenilir geniş kullanım hedefine geçişte bir sonraki önceliktir.

Bu yol haritası, mevcut onaylı katalogların, 2 review sınırının, stage route'larının, insan kabulünün ve release paketinin değerlerini saklayan ek geliştirme önerisidir. Ürün kaynakları değiştirilmedi. Yeni özelliklerin implementasyonu ve yeni canlı model çalıştırması ayrıca yapılacaktır.

## 8. Birincil kaynaklar

Erişim/araştırma tarihi 2027-01-01. Ürün belgeleri yayımlanmış uygulayıcı deneyimi veya dokümantasyon niteliğindedir. Sonuçların CodeBears'a transferi bu raporun çıkarımıdır.

- S1 · OpenAI — [Prompt engineering](https://developers.openai.com/api/docs/guides/prompt-engineering). Typed input, code-managed prompt, eval, deployment.
- S2 · Stanford NLP DSPy — [GEPA optimization](https://github.com/stanfordnlp/dspy/blob/main/docs/docs/getting-started/gepa-optimization.md), [Metrics](https://dspy.ai/current/getting-started/metrics/). Ölçülebilir aday değerlendirmesi.
- S3 · GitHub — [Spec Kit quickstart](https://github.com/github/spec-kit/quickstart), [skill ve workflow cheat sheet](https://github.github.com/spec-kit/cheat-sheet.html).
- S4 · Jesse Vincent / Superpowers — [Repository ve workflow](https://github.com/obra/superpowers).
- S5 · Anthropic — [Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents).
- S6 · OpenAI, Ryan Lopopolo (11 Şubat 2026) — [Harness engineering](https://openai.com/index/harness-engineering/). Agent-first gerçek proje mühendislik deneyimi.
- S7 · Agentic AI Foundation — [AGENTS.md](https://agents.md/). Açık repo agent talimat biçimi.
- S8 · MCP — [Tools](https://modelcontextprotocol.io/specification/2026-07-28/server/tools), [Authorization](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization).
- S9 · Anthropic (26 Kasım 2025) — [Effective harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents).
- S10 · LangChain — [LangGraph overview](https://docs.langchain.com/oss/python/langgraph/overview), [Persistence](https://docs.langchain.com/oss/python/langgraph/persistence).
- S11 · OpenHands — [Software Agent SDK](https://github.com/OpenHands/software-agent-sdk).
- S12 · Anthropic (9 Ocak 2026) — [Demystifying evals for AI agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents).
- S13 · SWE-bench — [Verified](https://www.swebench.com/verified.html), [FAQ](https://www.swebench.com/SWE-bench/faq/). İnsan filtreli 500 görev ve test ortamı.
- S14 · Yao et al. (2022) — [ReAct: Synergizing Reasoning and Acting in Language Models](https://arxiv.org/abs/2210.03629).
- S15 · Anthropic — [Building effective AI agents](https://www.anthropic.com/research/building-effective-agents).
- S16 · METR — [Task-completion time horizons](https://metr.org/time-horizons/). Görevin insan uzman süresiyle ilişkilendirilen zorluk ölçümü.
