# CodeBears — Duplicate Competency Analysis

**Doküman:** CB-ANALYSIS-AI-1.14.1  
**Sürüm:** 0.2 — onay kaydı eklenmiş arşiv  
**Tarih:** 2026-12-13  
**Durum:** APPROVED — 1.14.1 analizinin kullanıcı onayı alındı  
**Aşama:** 02 — AI Engineering Consolidation & Rationalization  
**Son onaylı iterasyon:** 1.14.1 (bu rapor; tarihsel checkpoint aşağıda korunur)

## 1. Başlangıç kontrolü

Roadmap §5 (02) ve CONSOLIDATION-PLAN §8 başlangıç talimatı uygulanmıştır. PROJECT-STATUS v0.1, 01 tasarımının tamamlandığını ve 02 aşamasının READY olduğunu kaydeder. Kullanıcı başlangıç komutuyla 1.14.1 çalışması başlatılmıştır. Bu çıktı hiçbir baseline dosyasını değiştirmez.

| Kontrol | Sonuç |
|---|---|
| Gerekli proje kaynakları | 7/7 erişilebilir |
| Disiplinler | 13/13; her biri approved |
| Kaynak yetkinlik | 347 benzersiz ID; her disiplinin beyan edilen sayısı doğrulandı |
| Markdown/YAML | 347 satırın ID, ad ve sorumluluk üçlüleri eşit |
| Disiplin sürümleri | PE/CE 0.2, diğer 11 disiplin 0.1 |
| Mimari prensipler | CB-AP-001–009 eksiksiz |
| Güvenlik prensipleri | CB-SP-001–015 eksiksiz |
| Ön koşul | 01 tamamlandı (tasarım); 02 READY, son onay 1.13 |

Kaynak sürüm izi (SHA-256, erişilen fiziksel dosyalar):

- `AI-ENGINEERING-DISCIPLINE-CATALOG.md`: `2f7327010d4c80604a8f03128e6a3136e3cddfbdb6685ab1c5968791a5dbe28a`
- `AI-ENGINEERING-COMPETENCY-CATALOG.yaml`: `1aec2af62ed74739784ddda022b21aa6565e847aeb50a52de0ddbfe0a1cb2785`
- `ARCHITECTURAL-PRINCIPLES.md`: `5f3c474ea9c376b325ef82cd618682525e3c0af447f950b482c8601b15f786ed`
- `SECURITY-MANIFESTO.md`: `dc3bd4012bfc34272b4c861a3568e6d0c4afd3c2d484a0fa7aaf1006126b7ccf`
- `CONSOLIDATION-PLAN.md`: `003d386b050bab3ac7f077ce46f92e192593db982426056ebabcf6d9500a8140`
- `PROJECT-ROADMAP-AND-CHAT-PROMPTS.md`: `6df165b21cef55e6de00a84b33c382785202c895a256e8f4273d4ff354d2aab6`
- `PROJECT-STATUS.md`: `ff13cf4c4495e12bdcf4e967565ed77ffee79a35d3d0949a7946fd6523ee60cf`

Yapısal uyum, arşiv derlemesinin özgün sohbetle birebir eşit olduğunu veya teknik tasarımın doğrulanmış olduğunu kanıtlamaz.

## 2. Analiz yöntemi ve sınırlar

İsim eşitliği deterministik tarandı. Her yetkinliğin adı, sorumluluğu ve ilgili disiplinin kapsamı, yöntemleri, deliverable ve bağımlılıkları üzerinden nitel tematik inceleme yapıldı. Aşağıdaki gruplar çalışma etiketleridir; canonical yetkinlik ailesi, sahiplik veya yeni competency ID değildir. Bir ID birden fazla grupta yer alabilir. G01–G28 etiketleri yalnızca bu raporun izlenebilirliği içindir.

Karşılaştırma eksenleri: hedef ve nesne; kapsam/soyutlama seviyesi; uygulama katmanı; yetki; kanıt ve değerlendirme bağımsızlığı; risk. `shared foundation` ortak yöntem/ilke; `overlapping scope` kısmi iş örtüşmesi; `specialization` genel-özel ilişki adayı; `dependency` farklı sorumlulukların birbirini gerektirmesi. `exact duplicate` ancak aynı amaç, nesne, kapsam, yetki ve kanıt doğrulandığında kullanılabilir. `distinct`, `unclear`, `conflict` bulguları çift bazında ayrıca belirtilir.

Kapsam: 347/347 kaynak ID; 28 tematik aday grup; 4 birebir aynı ad taşıyan çift. Grup üyeliği otomatik duplicate veya pair-level karar değildir. 347 ID arasındaki 60.031 olası çiftin tamamı ayrı ayrı semantik incelemeden geçirilmemiştir; grup içindeki 3509 benzersiz olası çift de kesin eşdeğerlik iddiası taşımaz. Bu nedenle analiz kapsamlı bir tematik ilk taramadır, tüm olası örtüşmelerin bulunmuş olduğuna dair matematiksel garanti değildir.

## 3. Aynı ad taşıyan dört çift

| Kaynak ID | Ad | Ön bulgu | Ayırıcı soru / güvenlik sınırı |
|---|---|---|---|
| CE-15 / EE-19 | Context Evaluation | overlapping scope — güçlü aday; kaynak belirsiz | Context domain kriterleri ile bağımsız evaluation aynı tanım mı? CE özgün açıklaması doğrulanmalı. |
| LE-10 / OE-05 | Task Decomposition | distinct at scope / shared foundation | Tek agent görev içi adım planı ile agentlar arası iş dağıtımı ve DAG farklıdır. |
| AE-06 / EE-12 | Competency Validation | overlapping scope — güçlü aday | Agent required/validated profil yönetimi ile bağımsız ölçüm ayrılmalı; AE kendi yetkinliğini onaylayamaz. |
| EE-17 / SE-25 | Skill Evaluation | overlapping scope — güçlü aday | Skill domain test tasarımı ve performans doğrulaması ile bağımsız eval metodolojisi ve kanıt değerlendirmesi ayrılmalı. |

Dört aynı ad çiftinin hiçbiri bu iterasyonda kesin `exact duplicate` olarak ilan edilmemiştir. Aynı ad taşımayan güçlü adaylar da aşağıda yer alır.

## 4. Tematik inceleme grupları

### G01 — Portability / canonical definitions

**İlişki hipotezi:** shared foundation · **Üye sayısı:** 14

**Kaynak ID’ler:** PE-15, PE-16, CE-17, CE-18, HE-02, LE-02, AE-09, OE-02, ME-02, KE-02, TE-02, SE-02, GE-02, AO-02

Ortak canonical/adapter ilkesi; taşınan nesne, davranış ve kabul kanıtı değişir. EE-15 karşılaştırmalı doğrulamadır (G02/G03); taşıma ile eşdeğerlik aynı değil.

**Kaynak sınırlaması:** PE-15, PE-16, CE-17, CE-18, HE-02 açıklamaları özetlerden derlendi; etkilenen ayrıntı kesinleştirilemez.

### G02 — Platform adaptation / capability

**İlişki hipotezi:** overlapping scope · **Üye sayısı:** 10

**Kaynak ID’ler:** PE-11, PE-17, PE-18, CE-19, HE-03, HE-04, TE-11, EE-15, SE-03, AO-11

PE-11/18 çok yakın; PE-17 hiyerarşi eşler, CE-19 context limitine uyarlar, HE-03/TE-11 adapter kapsamları farklı; HE-04 zorunlu yetenek kontrolü, EE-15 bağımsız conformance, SE-03 paket standardı, AO-11 yalnızca doğrulanmış fallback. PE/CE/HE özgün ayrıntı gerekir.

**Kaynak sınırlaması:** PE-11, PE-17, PE-18, CE-19, HE-03, HE-04 açıklamaları özetlerden derlendi; etkilenen ayrıntı kesinleştirilemez.

### G03 — Evaluation methodology / domain evaluation

**İlişki hipotezi:** overlapping scope · **Üye sayısı:** 33

**Kaynak ID’ler:** PE-14, CE-15, HE-20, LE-21, AE-06, AE-20, OE-27, EE-01, EE-02, EE-10, EE-11, EE-12, EE-13, EE-14, EE-15, EE-16, EE-17, EE-18, EE-19, EE-20, EE-21, EE-22, EE-26, EE-28, ME-27, KE-29, TE-27, TE-28, SE-25, GE-25, GE-28, AO-19, AO-21

Metodoloji, domain rubric ve evidence üretimi, bağımsız grading/certification, operasyon SLI/SLO ayrılır. CE-15/EE-19, AE-06/EE-12, EE-17/SE-25 güçlü adaylar; OE-27/EE-22 takım performansında yakın. TE-27 araç correctness, EE-18 agent usage, TE-28 her ikisine dokunabilir. AO-19/21 sürekli işletim; kalite doğrulaması değildir. HE-20/GE-28 güvenlik testleriyle örtüşür; bağımsız kontrol korunur.

**Kaynak sınırlaması:** PE-14, CE-15, HE-20 açıklamaları özetlerden derlendi; etkilenen ayrıntı kesinleştirilemez.

### G04 — Assessment instruments / evidence integrity

**İlişki hipotezi:** specialization · **Üye sayısı:** 12

**Kaynak ID’ler:** EE-03, EE-04, EE-05, EE-06, EE-07, EE-08, EE-09, EE-23, EE-24, EE-25, EE-27, EE-29

Benchmark görev, dataset veri, golden referans, rubric kriter; grader yöntemleri farklı; istatistik ve kalibrasyon birbirini tamamlar; benchmark integrity korunur. Evidence izlenebilirliği G10, hata analizi G05 ile ilişkili.

### G05 — Optimization / debugging / improvement

**İlişki hipotezi:** shared foundation · **Üye sayısı:** 20

**Kaynak ID’ler:** PE-08, PE-09, CE-16, HE-21, LE-07, LE-08, LE-22, AE-20, AE-21, AE-24, OE-28, EE-29, EE-28, ME-26, TE-29, SE-26, SE-27, GE-29, AO-23, AO-34

Optimizasyon hedefleri bileşene özel; debugging kök neden, reflection görev düzeltme, evaluator-optimizer bağımsız feedback, evolution onaylı sürüm değişikliği; AO-34 operasyonel iyileştirme. Güvenlik puan veya maliyetle takas edilemez.

**Kaynak sınırlaması:** PE-08, PE-09, CE-16, HE-21 açıklamaları özetlerden derlendi; etkilenen ayrıntı kesinleştirilemez.

### G06 — Lifecycle / version / release

**İlişki hipotezi:** shared foundation · **Üye sayısı:** 23

**Kaynak ID’ler:** PE-12, CE-10, HE-07, HE-22, AE-18, AE-19, AE-24, EE-30, ME-28, KE-22, KE-30, TE-30, TE-32, SE-24, SE-27, SE-28, GE-30, AO-03, AO-04, AO-07, AO-09, AO-28, AO-29

Ortak değişiklik, review, regression, revocation; version kimliği ile lifecycle durum geçişleri, runtime state ve release/deployment ayrılır. Bellek silme ile Git versioning aynı değil. Agent tanımı ile fleet sürümü farklı.

**Kaynak sınırlaması:** PE-12, CE-10, HE-07, HE-22 açıklamaları özetlerden derlendi; etkilenen ayrıntı kesinleştirilemez.

### G07 — Authorization / identity / policy

**İlişki hipotezi:** overlapping scope · **Üye sayısı:** 20

**Kaynak ID’ler:** PE-05, PE-03, HE-09, HE-10, HE-11, HE-12, AE-02, AE-11, AE-12, TE-16, TE-17, TE-18, GE-10, GE-11, GE-12, GE-13, GE-14, GE-15, GE-07, AO-33

Kimlik tanımı ile security principal doğrulaması; agent authority ve autonomy ile tool scope; policy tasarımı, karar, runtime enforcement ve operasyon kontrolü farklı. TE-16/18 yakın; HE-09/10 ile GE-10/12 ortak interface olabilir, aynı kontrolün bağımsız doğrulaması korunur. PE constraint teknik yaptırım değildir.

**Kaynak sınırlaması:** PE-05, PE-03, HE-09, HE-10, HE-11, HE-12 açıklamaları özetlerden derlendi; etkilenen ayrıntı kesinleştirilemez.

### G08 — Security domain boundaries / threat

**İlişki hipotezi:** shared foundation · **Üye sayısı:** 23

**Kaynak ID’ler:** PE-10, CE-14, HE-19, AE-22, OE-26, ME-22, KE-27, TE-19, SE-21, GE-01, GE-03, GE-04, GE-05, GE-06, GE-07, GE-08, GE-09, GE-16, GE-17, GE-20, GE-22, GE-23, AO-33

Guardrail çapraz tehdit ve kontrol tasarımı; domain uzmanlığı farklı varlıkları korur. PE-10/GE-08 ve CE-14/ME-22/GE-23 yakın, OE-26/GE-22 yakın; policy ile enforcement birleştirilmemeli. Output/input güvenliği schema validation değildir.

**Kaynak sınırlaması:** PE-10, CE-14, HE-19 açıklamaları özetlerden derlendi; etkilenen ayrıntı kesinleştirilemez.

### G09 — Supply chain / provenance

**İlişki hipotezi:** overlapping scope · **Üye sayısı:** 6

**Kaynak ID’ler:** TE-31, SE-22, GE-24, ME-17, KE-19, EE-25

Tool/skill supply chain GE-24 kapsamına girer; ayrı artefact integrity, script/dependency ve revocation gereksinimleri vardır. ME/KE provenance bilgi geçmişi, EE-25 benchmark bütünlüğüdür; güvenilir provenance yetki vermez.

### G10 — Observability / evidence / audit

**İlişki hipotezi:** overlapping scope · **Üye sayısı:** 15

**Kaynak ID’ler:** HE-17, LE-05, LE-11, EE-27, TE-26, GE-27, AO-12, AO-13, AO-14, AO-15, AO-16, AO-17, AO-18, GE-19, AO-32

Event üretimi, loop ilerleme, eval kanıtı, security audit, telemetry toplama/analiz ayrıdır. AO-13–16 farklı signal/standard yetenekleri; GE-19 davranış, AO-32 config drift. Evidence log ile eşdeğer değil; hassas veri minimizasyonu.

**Kaynak sınırlaması:** HE-17 açıklamaları özetlerden derlendi; etkilenen ayrıntı kesinleştirilemez.

### G11 — Resource / budget / capacity

**İlişki hipotezi:** overlapping scope · **Üye sayısı:** 12

**Kaynak ID’ler:** CE-05, HE-16, LE-17, OE-22, OE-23, TE-25, AO-20, AO-22, AO-24, AO-25, AO-26, AO-27

Context token sınırı, loop limit, runtime teknik uygulama, tool kaynak, workflow allocation, FinOps plan/rapor farklı. AO-27/HE-16 uygulama sınırı netleştirilmeli; AO-20 error budget güvenlik muafiyeti değil.

**Kaynak sınırlaması:** CE-05, HE-16 açıklamaları özetlerden derlendi; etkilenen ayrıntı kesinleştirilemez.

### G12 — Human approval / escalation

**İlişki hipotezi:** overlapping scope · **Üye sayısı:** 5

**Kaynak ID’ler:** HE-18, LE-16, LE-20, OE-25, GE-18

GE-18 kritik onay koşulu ve integrity, HE-18 doğrulanmış teknik gate, LE-20 görev pause/resume, OE-25 workflow coordination. Escalation onay değildir.

**Kaynak sınırlaması:** HE-18 açıklamaları özetlerden derlendi; etkilenen ayrıntı kesinleştirilemez.

### G13 — Recovery / durability / incident

**İlişki hipotezi:** overlapping scope · **Üye sayısı:** 12

**Kaynak ID’ler:** HE-15, LE-13, LE-18, OE-24, ME-24, TE-22, AO-11, AO-29, AO-30, AO-31, GE-21, GE-26

Runtime checkpoint, loop resume, workflow recovery, memory recovery, release rollback ve DR farklı state sınırları; GE-21 kill switch kurtarma değildir, GE-26 security olayında AO-30'dan sıkı kontrol; retry öncesi unknown outcome doğrulaması.

**Kaynak sınırlaması:** HE-15 açıklamaları özetlerden derlendi; etkilenen ayrıntı kesinleştirilemez.

### G14 — Task decomposition / planning

**İlişki hipotezi:** overlapping scope · **Üye sayısı:** 6

**Kaynak ID’ler:** LE-03, LE-09, LE-10, OE-05, OE-04, OE-19

LE-10/OE-05 aynı ad; tek görev plan adımı ile agent'lar arası alt görev/DAG ve accountability ayrılır. Adaptive planning vs workflow adaptation.

### G15 — Retrieval / selection / ranking / disclosure

**İlişki hipotezi:** overlapping scope · **Üye sayısı:** 14

**Kaynak ID’ler:** CE-02, CE-03, CE-04, CE-06, CE-07, CE-08, ME-11, ME-12, KE-12, KE-13, KE-15, KE-16, KE-17, SE-11

Kaynak ingestion/index/retrieval, deneyim retrieval/ranking, context selection/assembly/compaction ve skill disclosure farklı aşamalar. CE-06/SE-11 dinamik yüklemede temas eder; CE-07/ME-11/KE-15 yakın ama kaynak/amaç farklı.

**Kaynak sınırlaması:** CE-02, CE-03, CE-04, CE-06, CE-07, CE-08 açıklamaları özetlerden derlendi; etkilenen ayrıntı kesinleştirilemez.

### G16 — State / isolation / persistence / sharing

**İlişki hipotezi:** overlapping scope · **Üye sayısı:** 17

**Kaynak ID’ler:** CE-09, CE-20, HE-05, HE-06, HE-07, HE-14, HE-15, LE-18, OE-15, OE-16, ME-03, ME-10, ME-19, ME-20, ME-25, GE-20, AO-06

Context snapshot, runtime execution, shared workflow state ve memory saklama farklı; isolation scope ve güvenlik enforcement ayrılır. Worktree tek başına güvenlik sınırı değil; AO-06 ortam işletimi ile HE-05 tasarımı farklı.

**Kaynak sınırlaması:** CE-09, CE-20, HE-05, HE-06, HE-07, HE-14, HE-15 açıklamaları özetlerden derlendi; etkilenen ayrıntı kesinleştirilemez.

### G17 — Handoff / communication / distribution

**İlişki hipotezi:** overlapping scope · **Üye sayısı:** 11

**Kaynak ID’ler:** CE-11, CE-21, AE-14, AE-15, OE-08, OE-09, OE-10, OE-11, OE-20, OE-21, GE-22

Context transfer vs görev sahipliği ve kontrol transferi; delegation ve collaboration ayrı; protocol schema ile iletişim işletimi farklı. CE-11/21 portability specialization; OE-09 güvenli state/ownership handoff.

**Kaynak sınırlaması:** CE-11, CE-21 açıklamaları özetlerden derlendi; etkilenen ayrıntı kesinleştirilemez.

### G18 — Identity / role / competency / model selection

**İlişki hipotezi:** overlapping scope · **Üye sayısı:** 20

**Kaynak ID’ler:** PE-02, AE-02, AE-03, AE-04, AE-05, AE-06, AE-07, AE-11, AE-12, AE-16, AE-17, OE-06, OE-07, EE-12, EE-13, EE-16, SE-19, AO-08, AO-10, AO-11

Persona prompt uygulaması vs personel kimliği/rolü, required vs validated/certified; model seçme tasarımı, runtime routing ve eval ayrılır. Skill binding yetkinlik kanıtı değil; routing agent ve model farklı hedef.

**Kaynak sınırlaması:** PE-02 açıklamaları özetlerden derlendi; etkilenen ayrıntı kesinleştirilemez.

### G19 — Contract / schema / metadata

**İlişki hipotezi:** shared foundation · **Üye sayısı:** 13

**Kaynak ID’ler:** PE-07, AE-13, OE-11, ME-09, KE-05, KE-14, TE-03, TE-04, TE-05, SE-06, SE-07, SE-08, SE-17

Input/output contract ile schema kodlama farklı; description keşfe yardımcı, metadata registry, template çıktı formatı; veri modeli ile iş davranışı aynı değil. TE-03/04 yakın specialization.

**Kaynak sınırlaması:** PE-07 açıklamaları özetlerden derlendi; etkilenen ayrıntı kesinleştirilemez.

### G20 — Instruction / composition / conflicts

**İlişki hipotezi:** overlapping scope · **Üye sayısı:** 17

**Kaynak ID’ler:** PE-01, PE-02, PE-03, PE-04, PE-05, PE-06, PE-13, AE-08, OE-17, OE-18, TE-15, SE-04, SE-12, SE-14, SE-17, SE-18, SE-20

Prompt instruction ve skill prosedürü, agent composition ve tool/skill composition farklı nesne. PE-13/TE-05/SE-18 tool kullanımında ilişkili; skill conflict üst policy'ye tabidir. OE-17 kişiler arası çatışma, OE-18 sonuç toplama.

**Kaynak sınırlaması:** PE-01, PE-02, PE-03, PE-04, PE-05, PE-06, PE-13 açıklamaları özetlerden derlendi; etkilenen ayrıntı kesinleştirilemez.

### G21 — Registry / discovery / selection / dependency

**İlişki hipotezi:** shared foundation · **Üye sayısı:** 16

**Kaynak ID’ler:** AE-23, OE-06, OE-07, OE-14, KE-09, TE-12, TE-13, TE-14, TE-06, SE-05, SE-09, SE-10, SE-13, SE-15, SE-23, AO-07

Registry merkezi envanter yaklaşımı; keşif, uygunluk ve seçim ayrı; granularity tool işlem vs skill prosedür; dependency task DAG vs paket bağımlılığı. KE-09 knowledge base yalnız registry değildir; erişim yetki vermez.

### G22 — Execution / deterministic integration

**İlişki hipotezi:** dependency · **Üye sayısı:** 11

**Kaynak ID’ler:** HE-08, LE-04, OE-12, OE-13, OE-16, OE-20, TE-07, TE-08, TE-09, TE-10, SE-16

Harness kontrollü çalıştırma, loop iteratif yürütme, orchestration sequential/parallel/distributed scheduling, tool API/protokol entegrasyonu, skill script deterministik prosedür. Ortak interface olabilir, tekrar değil.

**Kaynak sınırlaması:** HE-08 açıklamaları özetlerden derlendi; etkilenen ayrıntı kesinleştirilemez.

### G23 — Side effects / idempotency / validation

**İlişki hipotezi:** overlapping scope · **Üye sayısı:** 11

**Kaynak ID’ler:** LE-13, LE-19, TE-20, TE-21, TE-22, TE-23, TE-24, TE-27, GE-05, GE-06, GE-15

LE-19 ve TE-23/24 aynı risk farklı katmanda: loop retry, tool işlem sözleşmesi ve outcome verification; input/output schema ile güvenlik guardrail ayrılır. Unknown outcome için doğrulama.

### G24 — Termination / feedback / goal integrity

**İlişki hipotezi:** overlapping scope · **Üye sayısı:** 15

**Kaynak ID’ler:** HE-13, LE-05, LE-06, LE-07, LE-08, LE-11, LE-12, LE-14, LE-15, LE-16, GE-09, GE-19, GE-21, AO-17, AO-18

Harness feedback üretir, loop bunu plan/düzeltme/termination için kullanır; stagnation/infinite loop detection, goal integrity ve kill switch birbirini tamamlar. Durdurmak başarı değildir.

**Kaynak sınırlaması:** HE-13 açıklamaları özetlerden derlendi; etkilenen ayrıntı kesinleştirilemez.

### G25 — Memory / Knowledge acquisition and promotion

**İlişki hipotezi:** overlapping scope · **Üye sayısı:** 29

**Kaynak ID’ler:** ME-04, ME-05, ME-06, ME-07, ME-08, ME-09, ME-13, ME-14, ME-15, ME-16, ME-17, ME-18, ME-21, ME-23, ME-26, KE-03, KE-04, KE-05, KE-18, KE-19, KE-20, KE-21, KE-23, KE-24, KE-25, KE-26, KE-28, CE-12, CE-13

Deneyim extraction/consolidation ve kurumsal bilgi acquisition/validation/promotion farklı otorite. Memory ve knowledge freshness/provenance/conflict ortak desen; context freshness/grounding göreve yansıtır. Memory normative policy değil; poisoning güvenlik kontrolü.

**Kaynak sınırlaması:** CE-12, CE-13 açıklamaları özetlerden derlendi; etkilenen ayrıntı kesinleştirilemez.

### G26 — Knowledge representation / documentation

**İlişki hipotezi:** specialization · **Üye sayısı:** 10

**Kaynak ID’ler:** KE-06, KE-07, KE-08, KE-09, KE-10, KE-11, KE-12, KE-13, KE-14, SE-15

Taxonomy hiyerarşi, ontology ilişkiler, graph gerçek varlık, knowledge base depolama/erişim; dokümantasyon, ingestion, chunking ve indexing ayrılır; skill resource prosedüre bağlı referans.

### G27 — Component architecture

**İlişki hipotezi:** shared foundation · **Üye sayısı:** 14

**Kaynak ID’ler:** CE-01, HE-01, LE-01, AE-01, OE-01, OE-03, EE-01, ME-01, KE-01, TE-01, SE-01, GE-01, AO-01, AO-12

Architecture kelimesi ortak; farklı bileşenler ve sorumluluk sınırları. OE-03 hierarchical specialization; AO-12 observability architecture operasyon alt kapsamı. Bunlar sadece ad benzerliğiyle duplicate değildir.

**Kaynak sınırlaması:** CE-01, HE-01 açıklamaları özetlerden derlendi; etkilenen ayrıntı kesinleştirilemez.

### G28 — Configuration / release / model operations

**İlişki hipotezi:** overlapping scope · **Üye sayısı:** 16

**Kaynak ID’ler:** AE-10, AE-19, HE-05, HE-07, AO-03, AO-04, AO-05, AO-06, AO-07, AO-08, AO-09, AO-10, AO-11, AO-28, AO-29, AO-32

AE-10 agent definition/config, AO-05 desired/actual environment config; HE-05 runtime environment tasarımı vs AO-06 işletim; deployment, canary, rollback, model lifecycle, routing ayrı.

**Kaynak sınırlaması:** HE-05, HE-07 açıklamaları özetlerden derlendi; etkilenen ayrıntı kesinleştirilemez.

## 5. Özellikle incelenmesi gereken çapraz ilişkiler

Aşağıdaki çift/gruplar G01–G28 incelemesini daraltan nitel hipotezlerdir. Birleştirme, taşıma, sahiplik veya öncelik kararı değildir.

| Kaynak ID | İlişki adayı | Gerekçe ve korunacak ayrım |
|---|---|---|
| PE-11 / PE-18 | overlapping scope; unclear | Model/platform adaptation ve capability adaptation açıklamaları çok yakın; v0.2 özgün karar ayrıntısı eksik. |
| PE-15 / PE-16; CE-17 / CE-18 | specialization / dependency | Canonical tanım oluşturma ile porting/uyarlama ve test farklı sonuçlar üretir. |
| PE-10 / GE-08 | overlapping scope | Talimat tasarımının güvenlik özelliği ve sistem çapında injection defense; prompt-only enforcement yasak. |
| PE-02 / AE-03 / AE-04 | overlapping scope | Persona talimatı, profesyonel davranış profili ve rol sorumluluğu ayrılır. |
| HE-09 / HE-10 / GE-10 / GE-12 | overlapping scope | Policy karar modeli ile teknik enforcement farklı katman; permission enforcement policy enforcement alt kapsamı olabilir, özgün HE ayrıntısı gerekli. |
| HE-12 / EE-06 / EE-13 | dependency | Gate teknik kontrolü, değerlendirme rubric’i ve bağımsız sertifikasyon ayrı. |
| HE-18 / GE-18 / LE-20 / OE-25 | overlapping scope | Onay koşulu ve contract, runtime enforcement, görev döngüsü ve workflow koordinasyonu ayrılır. |
| HE-17 / TE-26 / EE-27 / AO-12–16 / GE-27 | shared foundation | Telemetry üretimi, toplama, audit, evidence ve değerlendirme farklı; audit bütünlüğü ve veri minimizasyonu korunur. |
| HE-16 / AO-27 / LE-17 / TE-25 / OE-23 | overlapping scope | Operasyon bütçe yönetimi, runtime enforcement, task/tool limiti ve allocation ayrı. |
| AE-16 / AO-10 / EE-16 | dependency | Model seçimi tasarımı, onaylı runtime yönlendirme ve bağımsız model ölçümü. |
| AE-10 / AO-05; HE-05 / AO-06 | overlapping scope | Agent konfigürasyonu ile desired/actual operasyon konfigürasyonu; ortam tasarımı ile ortam işletimi. |
| AE-15 / OE-08; AE-14 / OE-10 | overlapping scope | Agent davranış sözleşmesi, koordinasyon ve güvenli iş devri. |
| CE-11 / CE-21 / OE-09 | specialization / dependency | Platformlar arası context handoff, genel context handoff’un özel durumu; OE kontrol/sahiplik ve durum devri. |
| CE-07 / ME-11 / KE-15–17 | overlapping scope | Bağlam için kaynak erişimi, deneyim retrieval, kurumsal bilgi retrieval yöntemleri. |
| ME-16 / KE-23 / CE-13; ME-17 / KE-19 | shared foundation | Kaynak güncelliği ve provenance ortak desenler; bilginin otoritesi ve context anlık geçerliliği ayrılır. |
| ME-13 / ME-26 / KE-25 / SE-27 / AE-24 / AO-34 | dependency | Deneyim → doğrulanmış bilgi → değişiklik önerisi → bağımsız eval → onaylı release. |
| CE-14 / ME-22 / GE-23 / ME-23 | overlapping scope | Domain veri sınırı, memory poisoning ve çapraz koruma; erişim güvenliği ve doğrulama ayrı. |
| TE-16 / TE-18 / TE-17 | overlapping scope | İzin sözleşmesi tasarımı ve çağrı yetkilendirme farklı; authentication kimlik doğrulama. |
| TE-27 / TE-28 / EE-18 | overlapping scope | Tool correctness, agent tool kullanımının ölçümü ve genel eval başarısı; kapsam ayrımı gerekli. |
| TE-23 / TE-24 / LE-19 | overlapping scope | İdempotency ve yan etki sözleşmesi tool’da; retry kararının güvenli uygulanması loop’ta. |
| TE-31 / SE-22 / GE-24 | specialization | Ortak supply chain güvenliği, tool/skill artefact ve bağımlılıkları farklı. |
| GE-25 / EE-21 / EE-20 | specialization / overlapping scope | Güvenlik red-team tehdit senaryoları; genel adversarial evaluation ve bağımsız grading. |
| GE-26 / AO-30 | specialization | Ortak incident lifecycle; güvenlik containment ve yetkili kurtarma daha sıkı. |
| GE-19 / AO-32 | distinct | Davranış sapması ile konfigürasyon drift farklı gözlem nesneleri. |
| OE-27 / EE-22 / AO-21 | overlapping scope | Takım performans ölçümü ortak; reliability işletimsel sonuç. |
| HE-15 / LE-18 / OE-24 / ME-24 / AO-29 / AO-31 | shared foundation | Runtime, loop, workflow, memory, release rollback ve DR kurtarma seviyeleri farklı. |
| TE-13 / TE-14 / SE-09 / SE-10 / OE-06 | shared foundation | Keşif ve seçim ortak desen; araç, skill ve agent seçim hedefleri farklı; discovery yetki değil. |
| AE-19 / AE-18 / AO-04 | specialization / dependency | Version kimliği, agent lifecycle ve onaylı release süreci ayrı. |
| PE-03 / PE-17 / SE-20 | dependency | Talimat hiyerarşisi, platforma mapping ve skill çatışma yönetimi. |

## 6. Kaynak boşlukları ve olası çelişkiler

- **S01 — PE/CE/HE (61 kaynak ID):** Adlar ve açıklamalar mevcut arşivde uyumlu; sorumluluklar yeniden ifade edilmiştir. Özellikle PE-11/18, CE-15/EE-19, HE-09/10 ve HE-12 gibi adayların özgün kapsamı kesin eşdeğerlik kararı öncesi doğrulanmalı. Özgün sohbet kaydı bu analizde ayrıca elde edilmemiştir. Belirsizlik etkilenen kararlar için blokerdir; aday incelemesini durdurmaz.
- **S02 — Agent Anatomy / A0–A4:** AE-01/02/03/04/08/11/12/13/17/22 gibi agent yapısı ve authority/autonomy sınırlarını etkileyebilir. Eksik bileşen ve seviye açıklamaları uydurulmadı; ayrıntılı sınır/ownership kararı ilgili kanıta bağlıdır.
- **S03 — Plan örnekleri:** CONSOLIDATION-PLAN §6, AO-21’i evaluation ailesinde örnekler; katalogda Agent Reliability Engineering olarak tanımlanır. Bu bir aday ilişki, eşdeğerlik değil. AO-21 operasyonel reliability olarak korunması gereken kapsamı temsil eder.
- **S04 — Effective permission ifadeleri:** Tool Engineering ve Security Manifesto aynı bütün koşulların karşılanması ilkesine dayanır; formül terimleri birebir aynı değil (platform capabilities vs doğrulanmış principal, risk). İfadeleri eksiksiz ortak sözleşme olarak kabul etmeden 1.14.3/1.14.7’de tutarlılık incelemesi gerekir. Security Manifesto ve fail-closed geçerlidir.
- **S05 — Security/evaluation sınırı:** Domain evaluation ve bağımsız değerlendirme kayıtları kısmen örtüşür. Ortak yöntem kurulsa bile üretici kendi çıktısını tek başına onaylayamaz. Teknik kontrol ve bağımsız doğrulama silinemez.
- **S06 — Diğer kaynak sınırları:** Sonraki on disiplinin metni yapılandırılmış derlemedir; harness maturity rubric ve özgün anti-pattern/deliverable ayrıntıları eksik olabilir. Bu rapor platform desteğini veya gerçek uygulama başarısını doğrulamaz.

## 7. 347 kaynak ID için izlenebilirlik indeksi

Her satır kaynak ID, özgün ad ve ilgili grup referanslarını gösterir. Bu indeks YAML kaynağından türetilmiş inceleme görünümüdür; yeni SSOT veya nihai mapping değildir. Bütün satırların review status’u pending; yeni competency ID, primary owner, action ve priority atanmamıştır.

### Prompt Engineering — v0.2 (18)

| Kaynak ID | Özgün ad | Grup referansları |
|---|---|---|
| PE-01 | Instruction Design | G20 |
| PE-02 | Role & Persona Design | G18, G20 |
| PE-03 | Instruction Hierarchy | G07, G20 |
| PE-04 | Prompt Composition | G20 |
| PE-05 | Constraint Design | G07, G20 |
| PE-06 | Few-Shot Learning | G20 |
| PE-07 | Structured Output Design | G19 |
| PE-08 | Prompt Optimization | G05 |
| PE-09 | Prompt Debugging | G05 |
| PE-10 | Prompt Security | G08 |
| PE-11 | Model Adaptation | G02 |
| PE-12 | Prompt Lifecycle Management | G06 |
| PE-13 | Tool Instruction Design | G20 |
| PE-14 | Prompt Evaluation | G03 |
| PE-15 | Canonical Prompt Design | G01 |
| PE-16 | Prompt Portability | G01 |
| PE-17 | Instruction Hierarchy Mapping | G02 |
| PE-18 | Prompt Capability Adaptation | G02 |

### Context Engineering — v0.2 (21)

| Kaynak ID | Özgün ad | Grup referansları |
|---|---|---|
| CE-01 | Context Architecture | G27 |
| CE-02 | Context Assembly | G15 |
| CE-03 | Context Selection | G15 |
| CE-04 | Context Prioritization | G15 |
| CE-05 | Context Budget Management | G11 |
| CE-06 | Dynamic Context Injection | G15 |
| CE-07 | Context Retrieval | G15 |
| CE-08 | Context Compaction | G15 |
| CE-09 | Context Isolation | G16 |
| CE-10 | Context Lifecycle | G06 |
| CE-11 | Context Handoff | G17 |
| CE-12 | Context Grounding | G25 |
| CE-13 | Context Freshness | G25 |
| CE-14 | Context Security | G08 |
| CE-15 | Context Evaluation | G03 |
| CE-16 | Context Debugging | G05 |
| CE-17 | Canonical Context Design | G01 |
| CE-18 | Context Portability | G01 |
| CE-19 | Model-Aware Context Adaptation | G02 |
| CE-20 | External Context Persistence | G16 |
| CE-21 | Cross-Platform Context Handoff | G17 |

### Harness Engineering — v0.1 (22)

| Kaynak ID | Özgün ad | Grup referansları |
|---|---|---|
| HE-01 | Harness Architecture | G27 |
| HE-02 | Portable Harness Design | G01 |
| HE-03 | Platform Adapter Engineering | G02 |
| HE-04 | Capability Negotiation | G02 |
| HE-05 | Execution Environment Design | G16, G28 |
| HE-06 | Sandbox Engineering | G16 |
| HE-07 | Workspace Management | G06, G16, G28 |
| HE-08 | Tool Execution Management | G22 |
| HE-09 | Permission Enforcement | G07 |
| HE-10 | Policy Enforcement | G07 |
| HE-11 | Architectural Enforcement | G07 |
| HE-12 | Quality Gate Design | G07 |
| HE-13 | Feedback Engineering | G24 |
| HE-14 | Runtime State Management | G16 |
| HE-15 | Checkpoint & Recovery | G13, G16 |
| HE-16 | Resource & Budget Control | G11 |
| HE-17 | Runtime Observability | G10 |
| HE-18 | Human Approval Mechanisms | G12 |
| HE-19 | Harness Security | G08 |
| HE-20 | Harness Testing | G03 |
| HE-21 | Harness Optimization | G05 |
| HE-22 | Harness Lifecycle Management | G06 |

### Loop Engineering — v0.1 (22)

| Kaynak ID | Özgün ad | Grup referansları |
|---|---|---|
| LE-01 | Loop Architecture | G27 |
| LE-02 | Portable Loop Design | G01 |
| LE-03 | Planning Loop Design | G14 |
| LE-04 | Execution Loop Design | G22 |
| LE-05 | Observation Engineering | G10, G24 |
| LE-06 | Feedback Loop Design | G24 |
| LE-07 | Reflection & Self-Correction | G05, G24 |
| LE-08 | Evaluator-Optimizer Design | G05, G24 |
| LE-09 | Adaptive Planning | G14 |
| LE-10 | Task Decomposition | G14 |
| LE-11 | Progress Tracking | G10, G24 |
| LE-12 | Termination Design | G24 |
| LE-13 | Retry Strategy Design | G13, G23 |
| LE-14 | Stagnation Detection | G24 |
| LE-15 | Infinite Loop Prevention | G24 |
| LE-16 | Escalation Design | G12, G24 |
| LE-17 | Loop Budget Management | G11 |
| LE-18 | Durable Loop Design | G13, G16 |
| LE-19 | Idempotency & Side-Effect Control | G23 |
| LE-20 | Human-in-the-Loop Design | G12 |
| LE-21 | Loop Evaluation | G03 |
| LE-22 | Loop Optimization | G05 |

### Agent Engineering — v0.1 (24)

| Kaynak ID | Özgün ad | Grup referansları |
|---|---|---|
| AE-01 | Agent Architecture | G27 |
| AE-02 | Agent Identity Design | G07, G18 |
| AE-03 | Agent Personality Design | G18 |
| AE-04 | Role & Responsibility Design | G18 |
| AE-05 | Competency Binding | G18 |
| AE-06 | Competency Validation | G03, G18 |
| AE-07 | Agent Specialization | G18 |
| AE-08 | Agent Composition | G20 |
| AE-09 | Portable Agent Design | G01 |
| AE-10 | Agent Configuration | G28 |
| AE-11 | Authority Boundary Design | G07, G18 |
| AE-12 | Autonomy Design | G07, G18 |
| AE-13 | Agent Contract Design | G19 |
| AE-14 | Collaboration Design | G17 |
| AE-15 | Delegation Design | G17 |
| AE-16 | Model Selection | G18 |
| AE-17 | Agent Capability Profiling | G18 |
| AE-18 | Agent Lifecycle Management | G06 |
| AE-19 | Agent Versioning | G06, G28 |
| AE-20 | Agent Testing & Debugging | G03, G05 |
| AE-21 | Agent Optimization | G05 |
| AE-22 | Agent Security Design | G08 |
| AE-23 | Agent Registry Management | G21 |
| AE-24 | Agent Evolution | G05, G06 |

### Orchestration Engineering — v0.1 (28)

| Kaynak ID | Özgün ad | Grup referansları |
|---|---|---|
| OE-01 | Multi-Agent Architecture | G27 |
| OE-02 | Portable Orchestration | G01 |
| OE-03 | Hierarchical Orchestration | G27 |
| OE-04 | Workflow Engineering | G14 |
| OE-05 | Task Decomposition | G14 |
| OE-06 | Task Routing | G18, G21 |
| OE-07 | Competency-Based Assignment | G18, G21 |
| OE-08 | Delegation Engineering | G17 |
| OE-09 | Handoff Engineering | G17 |
| OE-10 | Agent Communication | G17 |
| OE-11 | Communication Protocol Design | G17, G19 |
| OE-12 | Sequential Execution | G22 |
| OE-13 | Parallel Execution | G22 |
| OE-14 | Dependency Management | G21 |
| OE-15 | Shared State Management | G16 |
| OE-16 | Concurrency Control | G16, G22 |
| OE-17 | Conflict Resolution | G20 |
| OE-18 | Result Aggregation | G20 |
| OE-19 | Dynamic Workflow Adaptation | G14 |
| OE-20 | Distributed Execution | G17, G22 |
| OE-21 | Cross-Platform Collaboration | G17 |
| OE-22 | Workload Scheduling | G11 |
| OE-23 | Resource Allocation | G11 |
| OE-24 | Orchestration Recovery | G13 |
| OE-25 | Human-in-the-Loop Coordination | G12 |
| OE-26 | Orchestration Security | G08 |
| OE-27 | Orchestration Evaluation | G03 |
| OE-28 | Orchestration Optimization | G05 |

### Evaluation Engineering — v0.1 (30)

| Kaynak ID | Özgün ad | Grup referansları |
|---|---|---|
| EE-01 | Evaluation Architecture | G03, G27 |
| EE-02 | Evaluation-Driven Development | G03 |
| EE-03 | Benchmark Engineering | G04 |
| EE-04 | Dataset Engineering | G04 |
| EE-05 | Golden Dataset Design | G04 |
| EE-06 | Rubric Engineering | G04 |
| EE-07 | Deterministic Grading | G04 |
| EE-08 | LLM-as-a-Judge | G04 |
| EE-09 | Human Evaluation | G04 |
| EE-10 | Outcome Evaluation | G03 |
| EE-11 | Trajectory Evaluation | G03 |
| EE-12 | Competency Validation | G03, G18 |
| EE-13 | Agent Certification | G03, G18 |
| EE-14 | Regression Evaluation | G03 |
| EE-15 | Cross-Platform Evaluation | G02, G03 |
| EE-16 | Model Evaluation | G03, G18 |
| EE-17 | Skill Evaluation | G03 |
| EE-18 | Tool Usage Evaluation | G03 |
| EE-19 | Context Evaluation | G03 |
| EE-20 | Security Evaluation | G03 |
| EE-21 | Adversarial Evaluation | G03 |
| EE-22 | Team Evaluation | G03 |
| EE-23 | Statistical Evaluation | G04 |
| EE-24 | Evaluator Calibration | G04 |
| EE-25 | Benchmark Integrity | G04, G09 |
| EE-26 | Continuous Evaluation | G03 |
| EE-27 | Evaluation Observability | G04, G10 |
| EE-28 | Cost & Performance Evaluation | G03, G05 |
| EE-29 | Evaluation Failure Analysis | G04, G05 |
| EE-30 | Evaluation Lifecycle Management | G06 |

### Memory Engineering — v0.1 (28)

| Kaynak ID | Özgün ad | Grup referansları |
|---|---|---|
| ME-01 | Memory Architecture | G27 |
| ME-02 | Portable Memory Design | G01 |
| ME-03 | Working Memory Management | G16 |
| ME-04 | Episodic Memory Engineering | G25 |
| ME-05 | Semantic Memory Engineering | G25 |
| ME-06 | Procedural Memory Engineering | G25 |
| ME-07 | Organizational Memory | G25 |
| ME-08 | Memory Extraction | G25 |
| ME-09 | Memory Encoding | G19, G25 |
| ME-10 | Memory Persistence | G16 |
| ME-11 | Memory Retrieval | G15 |
| ME-12 | Memory Ranking | G15 |
| ME-13 | Memory Consolidation | G25 |
| ME-14 | Memory Deduplication | G25 |
| ME-15 | Memory Conflict Resolution | G25 |
| ME-16 | Memory Freshness | G25 |
| ME-17 | Memory Provenance | G09, G25 |
| ME-18 | Memory Forgetting | G25 |
| ME-19 | Memory Isolation | G16 |
| ME-20 | Memory Sharing | G16 |
| ME-21 | Memory Governance | G25 |
| ME-22 | Memory Security | G08 |
| ME-23 | Memory Poisoning Prevention | G25 |
| ME-24 | Memory Recovery | G13 |
| ME-25 | Cross-Platform Memory Migration | G16 |
| ME-26 | Continuous Learning Design | G05, G25 |
| ME-27 | Memory Evaluation | G03 |
| ME-28 | Memory Lifecycle Management | G06 |

### Knowledge Engineering — v0.1 (30)

| Kaynak ID | Özgün ad | Grup referansları |
|---|---|---|
| KE-01 | Knowledge Architecture | G27 |
| KE-02 | Portable Knowledge Design | G01 |
| KE-03 | Knowledge Acquisition | G25 |
| KE-04 | Knowledge Extraction | G25 |
| KE-05 | Knowledge Representation | G19, G25 |
| KE-06 | Knowledge Taxonomy | G26 |
| KE-07 | Ontology Engineering | G26 |
| KE-08 | Knowledge Graph Engineering | G26 |
| KE-09 | Knowledge Base Engineering | G21, G26 |
| KE-10 | Documentation Engineering | G26 |
| KE-11 | Knowledge Ingestion | G26 |
| KE-12 | Knowledge Chunking | G15, G26 |
| KE-13 | Knowledge Indexing | G15, G26 |
| KE-14 | Metadata Engineering | G19, G26 |
| KE-15 | RAG Engineering | G15 |
| KE-16 | Semantic Retrieval | G15 |
| KE-17 | Hybrid Retrieval | G15 |
| KE-18 | Knowledge Grounding | G25 |
| KE-19 | Knowledge Provenance | G09, G25 |
| KE-20 | Knowledge Validation | G25 |
| KE-21 | Knowledge Authority Management | G25 |
| KE-22 | Knowledge Versioning | G06 |
| KE-23 | Knowledge Freshness | G25 |
| KE-24 | Knowledge Conflict Resolution | G25 |
| KE-25 | Knowledge Promotion | G25 |
| KE-26 | Knowledge Governance | G25 |
| KE-27 | Knowledge Security | G08 |
| KE-28 | Knowledge Gap Analysis | G25 |
| KE-29 | Knowledge Evaluation | G03 |
| KE-30 | Knowledge Lifecycle Management | G06 |

### Tool Engineering — v0.1 (32)

| Kaynak ID | Özgün ad | Grup referansları |
|---|---|---|
| TE-01 | Tool Architecture | G27 |
| TE-02 | Portable Tool Design | G01 |
| TE-03 | Tool Contract Design | G19 |
| TE-04 | Tool Schema Engineering | G19 |
| TE-05 | Tool Description Engineering | G19 |
| TE-06 | Tool Granularity Design | G21 |
| TE-07 | Function Calling Engineering | G22 |
| TE-08 | MCP Engineering | G22 |
| TE-09 | API Integration Engineering | G22 |
| TE-10 | CLI Integration Engineering | G22 |
| TE-11 | Tool Adapter Engineering | G02 |
| TE-12 | Tool Registry Management | G21 |
| TE-13 | Tool Discovery | G21 |
| TE-14 | Tool Selection | G21 |
| TE-15 | Tool Composition | G20 |
| TE-16 | Tool Permission Design | G07 |
| TE-17 | Tool Authentication | G07 |
| TE-18 | Tool Authorization | G07 |
| TE-19 | Tool Security | G08 |
| TE-20 | Tool Input Validation | G23 |
| TE-21 | Tool Output Validation | G23 |
| TE-22 | Tool Error Engineering | G13, G23 |
| TE-23 | Tool Idempotency | G23 |
| TE-24 | Tool Side-Effect Management | G23 |
| TE-25 | Tool Resource Management | G11 |
| TE-26 | Tool Observability | G10 |
| TE-27 | Tool Testing & Mocking | G03, G23 |
| TE-28 | Tool Evaluation | G03 |
| TE-29 | Tool Optimization | G05 |
| TE-30 | Tool Versioning | G06 |
| TE-31 | Tool Supply Chain Security | G09 |
| TE-32 | Tool Lifecycle Management | G06 |

### Skill Engineering — v0.1 (28)

| Kaynak ID | Özgün ad | Grup referansları |
|---|---|---|
| SE-01 | Skill Architecture | G27 |
| SE-02 | Portable Skill Design | G01 |
| SE-03 | Agent Skills Standard | G02 |
| SE-04 | Skill Authoring | G20 |
| SE-05 | Skill Granularity Design | G21 |
| SE-06 | Skill Contract Design | G19 |
| SE-07 | Skill Metadata Engineering | G19 |
| SE-08 | Skill Description Engineering | G19 |
| SE-09 | Skill Discovery | G21 |
| SE-10 | Skill Selection | G21 |
| SE-11 | Progressive Disclosure | G15 |
| SE-12 | Skill Composition | G20 |
| SE-13 | Skill Dependency Management | G21 |
| SE-14 | Skill Parameterization | G20 |
| SE-15 | Skill Resource Engineering | G21, G26 |
| SE-16 | Skill Script Engineering | G22 |
| SE-17 | Skill Template Engineering | G19, G20 |
| SE-18 | Skill Tool Binding | G20 |
| SE-19 | Skill Competency Binding | G18 |
| SE-20 | Skill Conflict Resolution | G20 |
| SE-21 | Skill Security | G08 |
| SE-22 | Skill Supply Chain Security | G09 |
| SE-23 | Skill Registry Management | G21 |
| SE-24 | Skill Versioning | G06 |
| SE-25 | Skill Evaluation | G03 |
| SE-26 | Skill Optimization | G05 |
| SE-27 | Skill Evolution | G05, G06 |
| SE-28 | Skill Lifecycle Management | G06 |

### Guardrail Engineering — v0.1 (30)

| Kaynak ID | Özgün ad | Grup referansları |
|---|---|---|
| GE-01 | Guardrail Architecture | G08, G27 |
| GE-02 | Portable Guardrail Design | G01 |
| GE-03 | Defense in Depth | G08 |
| GE-04 | Agent Threat Modeling | G08 |
| GE-05 | Input Guardrails | G08, G23 |
| GE-06 | Output Guardrails | G08, G23 |
| GE-07 | Runtime Guardrails | G07, G08 |
| GE-08 | Prompt Injection Defense | G08 |
| GE-09 | Goal Integrity Protection | G08, G24 |
| GE-10 | Policy as Code | G07 |
| GE-11 | Agent Identity Management | G07 |
| GE-12 | Access Control Engineering | G07 |
| GE-13 | Least Privilege Engineering | G07 |
| GE-14 | Zero Trust Engineering | G07 |
| GE-15 | Action Risk Assessment | G07, G23 |
| GE-16 | Data Loss Prevention | G08 |
| GE-17 | Credential & Secret Protection | G08 |
| GE-18 | Human Approval Design | G12 |
| GE-19 | Behavioral Drift Detection | G10, G24 |
| GE-20 | Blast Radius Control | G08, G16 |
| GE-21 | Kill Switch Engineering | G13, G24 |
| GE-22 | Multi-Agent Security | G08, G17 |
| GE-23 | Memory & Context Protection | G08 |
| GE-24 | Agent Supply Chain Security | G09 |
| GE-25 | Agent Red Teaming | G03 |
| GE-26 | Security Incident Response | G13 |
| GE-27 | Security Auditability | G10 |
| GE-28 | Guardrail Evaluation | G03 |
| GE-29 | Guardrail Optimization | G05 |
| GE-30 | Guardrail Lifecycle Management | G06 |

### AgentOps & Observability — v0.1 (34)

| Kaynak ID | Özgün ad | Grup referansları |
|---|---|---|
| AO-01 | AgentOps Architecture | G27 |
| AO-02 | Portable Agent Operations | G01 |
| AO-03 | Agent Deployment Engineering | G06, G28 |
| AO-04 | Agent Release Management | G06, G28 |
| AO-05 | Configuration Management | G28 |
| AO-06 | Environment Management | G16, G28 |
| AO-07 | Agent Fleet Management | G06, G21, G28 |
| AO-08 | LLMOps Engineering | G18, G28 |
| AO-09 | Model Lifecycle Management | G06, G28 |
| AO-10 | Model Routing | G18, G28 |
| AO-11 | Model Fallback Engineering | G02, G13, G18, G28 |
| AO-12 | Observability Architecture | G10, G27 |
| AO-13 | Distributed Tracing | G10 |
| AO-14 | Structured Logging | G10 |
| AO-15 | Metrics Engineering | G10 |
| AO-16 | OpenTelemetry Engineering | G10 |
| AO-17 | Agent Health Monitoring | G10, G24 |
| AO-18 | Alerting Engineering | G10, G24 |
| AO-19 | SLI & SLO Engineering | G03 |
| AO-20 | Error Budget Management | G11 |
| AO-21 | Agent Reliability Engineering | G03 |
| AO-22 | Capacity Planning | G11 |
| AO-23 | Performance Engineering | G05 |
| AO-24 | AI FinOps | G11 |
| AO-25 | Token Analytics | G11 |
| AO-26 | Cost Allocation | G11 |
| AO-27 | Budget Enforcement | G11 |
| AO-28 | Canary Deployment | G06, G28 |
| AO-29 | Rollback Engineering | G06, G13, G28 |
| AO-30 | Operational Incident Management | G13 |
| AO-31 | Disaster Recovery | G13 |
| AO-32 | Configuration Drift Detection | G10, G28 |
| AO-33 | Operational Security | G07, G08 |
| AO-34 | Continuous Improvement | G05 |

## 8. İnceleme geçidi

| Gösterge | Sonuç |
|---|---|
| Kaynak kapsamı | 347/347 (%100 ID kapsaması) |
| Aday inceleme grubu | 28 (örtüşebilir) |
| Aynı ad taşıyan çift | 4 |
| Kesin merge / yeni ID / ownership / priority | 0 / 0 / 0 / 0 |
| Kullanıcı onayı | Bekleniyor |

Öneri: 1.14.1 tematik bulguları ve analiz yöntemini onayla; belirsiz adayları nihai karar için açık bırak. Sonraki iterasyon 1.14.2 — Shared Competency Extraction: ortak aile, specialization, retain/merge/reference önerileri ve gerekçeleri. Kaynak boşluğu olan kesin kararlar özgün kayıt veya açık kullanıcı kararı olmadan kapatılmaz.

Geçici checkpoint (PROJECT-STATUS.md yerine geçmez; onay sonrası güncel status hazırlanacaktır):

```yaml
chat_id: '02'
iteration: '1.14.1'
status: AWAITING_APPROVAL
last_approved_iteration: '1.13'
approval_reference: '01 numaralı sohbet, 1.13 onayı (PROJECT-STATUS v0.1)'
input_artifacts:
  - AI-ENGINEERING-DISCIPLINE-CATALOG.md
  - AI-ENGINEERING-COMPETENCY-CATALOG.yaml
  - ARCHITECTURAL-PRINCIPLES.md
  - SECURITY-MANIFESTO.md
  - CONSOLIDATION-PLAN.md
  - PROJECT-ROADMAP-AND-CHAT-PROMPTS.md
  - PROJECT-STATUS.md
output_artifacts:
  - AI-ENGINEERING-DUPLICATE-ANALYSIS-v0.1.md
approved_decisions: [] # bu iterasyonda yeni onay yok
open_questions:
  - S01–S06 kaynak ve sınır bulguları
blockers:
  - Özgün kaynak ayrıntısına bağlı kesin eşdeğerlik ve sahiplik kararları
next_iteration: '1.14.2' # yalnızca 1.14.1 onayı sonrasında
next_chat_id: '03' # 02 tamamlandıktan ve açıkça başlatıldıktan sonra
```

Proje kaynağına otomatik yazım yapılmadı. Kullanıcı incelemesi sonrasında onaylanan rapor ve güncellenmiş PROJECT-STATUS proje kaynaklarına eklenmelidir.

## 9. Kullanıcı onayı — 2026-12-13

02 sohbetinde kullanıcı: “Onaylıyorum fakat, bu verdiğin md file ı ne yapayım? Bunu da anlat öyle sıradaki çalışmaya geç”. 1.14.1 tematik analizinin ve kapsam sınırlamalarının onayı olarak kaydedildi. Bölüm 8 ve önceki pending ifadeleri inceleme anının tarihsel kaydıdır; güncel durum için PROJECT-STATUS.md esas alınır. Bu onay kesin merge, yeni ID, sahiplik, öncelik veya kaynak boşluklarının çözümü değildir. 1.14.2 başlatma yetkisi verilmiştir. Orijinal v0.1 değiştirilmedi.
