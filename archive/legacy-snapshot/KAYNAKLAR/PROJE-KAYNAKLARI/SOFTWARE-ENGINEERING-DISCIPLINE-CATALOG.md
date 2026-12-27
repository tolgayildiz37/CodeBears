# CodeBears — Software Engineering Discipline Catalog
**Doküman:** CB-CAT-SW-DISC · **Sürüm:** 1.0 · **Tarih:** 2026-12-14 · **Durum:** APPROVED (tasarım)

**Onay:** 03 sohbeti, 2026-12-14: “03ü onaylıyorum ama bu chatte 04'e geçme”

## 1. Amaç, otorite ve model
03 kapsamında yazılım ürünü geliştirme, teslimat, işletim ve evrim yetkinlikleri tanımlanmıştır. 14 disiplin, 171 teknoloji bağımsız yetkinlik ve 12 koşullu .NET specialization tanımı vardır. Disiplin personel/organizasyon birimi değildir. Katalog onaylı tasarım baseline’ıdır; rol, skill, tool, izin, certification veya implementation backlog değildir.

Bu doküman disiplin amacı/sınırı/yöntem ve kalite kriterleri için SSOT; `SOFTWARE-ENGINEERING-COMPETENCY-CATALOG.yaml` yetkinlik tanımı ve ID için SSOT; cross-catalog mapping ilişkiler için SSOT. Aşağıdaki yetkinlik tabloları YAML’dan türetilmiş okunabilir görünüm. Onaylı AI v1.0, CB-AP ve CB-SP değişmez. Kaynak ve tasarım ayrımı `SOFTWARE-ENGINEERING-RESEARCH-AND-BOUNDARY-REPORT.md` içinde.

### Envanter

| ID | Disiplin | Genel | .NET |
|---|---|---:|---:|
| CB-DISC-SW-001 | Requirements & Domain Engineering | 11 | 0 |
| CB-DISC-SW-002 | Software Architecture & Design | 12 | 1 |
| CB-DISC-SW-003 | Software Construction & Code Engineering | 15 | 3 |
| CB-DISC-SW-004 | Backend & Integration Engineering | 13 | 1 |
| CB-DISC-SW-005 | User Experience & Client Engineering | 11 | 0 |
| CB-DISC-SW-006 | Data & Persistence Engineering | 13 | 2 |
| CB-DISC-SW-007 | Software Quality & Test Engineering | 16 | 1 |
| CB-DISC-SW-008 | Application & Software Security Engineering | 15 | 0 |
| CB-DISC-SW-009 | Software Configuration & Build Engineering | 11 | 3 |
| CB-DISC-SW-010 | Delivery & Release Engineering | 12 | 0 |
| CB-DISC-SW-011 | Infrastructure & Platform Engineering | 11 | 0 |
| CB-DISC-SW-012 | Software Reliability & Operations Engineering | 12 | 0 |
| CB-DISC-SW-013 | Performance & Scalability Engineering | 10 | 1 |
| CB-DISC-SW-014 | Software Maintenance & Evolution Engineering | 9 | 0 |
| **Toplam** | **14** | **171** | **12** |

## 2. Standart disiplin tanımları

Kalite kriterleri ölçüm adaylarıdır; hedef, payda, ortam, yük ve zaman penceresi proje kabul sözleşmesinde belirlenir. Yöntem ve araç örnekleri kesin teknoloji seçimi değildir. Dependencies tasarım/girdi alışverişi; deployment sırası veya servis topolojisi değildir. Tüm kritik gate ve izinler normatif kaynaklardan gelir.

### 2.1 CB-DISC-SW-001 — Requirements & Domain Engineering
**İterasyon:** 2.1 · **Durum:** APPROVED (toplu kabul)

**Purpose:** İş ihtiyacını izlenebilir, test edilebilir sistem gereksinimlerine dönüştürür.
**Scope & responsibilities:** Aşağıdaki 11 competency tanımı ve deliverable sınırı.
**Out of scope:** Ürün önceliği, yatırım kararı ve iş kabulü 04/07; agent task decomposition LE/OE; gereksinim kaynağına erişim KE.
**Methods & tools (aday):** Event storming; use cases; examples; decision tables; requirements reviews.
**Deliverables (aday):** Domain glossary; requirements baseline; acceptance criteria; traceability matrix.
**Quality criteria:** İzlenebilir gereksinim oranı; belirsiz gereksinim sayısı; acceptance coverage; değişiklik etkisi kapsaması.
**Dependencies:** CB-DISC-SW-002, CB-DISC-SW-007, CB-DISC-SW-008, CB-DISC-SW-005 (logical collaboration, authorization değil).
**Anti-patterns:** Çözüm önceden dayatma; ölçülemez NFR; gold plating; stakeholder onayı varsayma.
**AI boundary:** Ürün gereksinimi / business acceptance REQ; prompt talimatı, agent task planı ve bilgi authority AI sahiplerinde.
**Source refs:** R01, R02.

| Competency ID | Name | Responsibility | Evidence candidate |
|---|---|---|---|
| SW-REQ-01 | Stakeholder & System Boundary Analysis | Paydaş, sistem sınırı, dış aktör ve kapsam dışı hedefleri belirle. | Context diagram ve kapsam kaydı; çelişki listesi. |
| SW-REQ-02 | Requirements Elicitation | Yetkili kaynaklardan ihtiyaç ve kısıt çıkar; varsayımları ayrı işaretle. | Kaynak bağlantılı ihtiyaç listesi ve doğrulama soruları. |
| SW-REQ-03 | Domain Modeling | İş kavramları, olaylar, invariants ve bounded context adaylarını tanımla. | Glossary ve domain modeli; çelişkili örneklerin çözümü. |
| SW-REQ-04 | Business Rule Specification | Karar kuralları, istisna ve uç durumları ifade et. | Decision table; geçerli/geçersiz örnekler. |
| SW-REQ-05 | Functional Requirement Specification | Gözlenebilir sistem davranışını giriş, sonuç ve hata koşullarıyla tanımla. | Sürüm kontrollü gereksinim ve senaryo seti. |
| SW-REQ-06 | Quality Attribute Requirements | Performans, erişilebilirlik, reliability, güvenlik ve diğer NFR için ölçülebilir koşul öner. | Metrik, yük/ortam ve kabul kaynağı içeren NFR kaydı. |
| SW-REQ-07 | Acceptance Criteria Design | İhtiyacı test edilebilir kabul koşullarına dönüştür. | Pozitif, negatif ve sınır senaryoları; bağımsız review girdisi. |
| SW-REQ-08 | Requirements Traceability | İhtiyaç, gereksinim, tasarım ve test referanslarını bağla. | Yetim ve kapsanmayan gereksinim raporu. |
| SW-REQ-09 | Requirements Conflict Analysis | Çelişki, boşluk ve feasibility sorunlarını belirle; karar sahibine aktar. | Alternatifler, etki analizi, çözülmemiş karar listesi. |
| SW-REQ-10 | Requirements Change Impact | Gereksinim sürüm değişikliğinin contract, data, test ve operasyon etkisini değerlendir. | Impact matrix; güncellenen kabul kriterleri için onay talebi. |
| SW-REQ-11 | Requirements Validation | Gereksinimlerin tutarlı, uygulanabilir ve test edilebilir olduğunu gözden geçir. | Review bulguları; business acceptance yetkili paydaşta. |

**Technology specialization refs:** Bu sürümde tanımlanmadı; kapsam gerektiğinde genişletilir.

**Checkpoint:** 2.1 tasarım çıktısı toplu onaylandı. Tarihsel sonraki çalışma: Software Architecture & Design.

### 2.2 CB-DISC-SW-002 — Software Architecture & Design
**İterasyon:** 2.2 · **Durum:** APPROVED (toplu kabul)

**Purpose:** Sistem bileşenlerini, sınırlarını ve kalite trade-off'larını tasarlar.
**Scope & responsibilities:** Aşağıdaki 12 competency tanımı ve deliverable sınırı.
**Out of scope:** Agent/harness/tool/skill mimarisi AE/HE/TE/SE; teknoloji seçimi onayı ve organizasyon 04/06; detay kod DEV.
**Methods & tools (aday):** C4 tarzı views; quality scenarios; ADR; modular design; DDD; ports & adapters.
**Deliverables (aday):** Architecture views; ADR; interface boundaries; deployment constraints; fitness criteria.
**Quality criteria:** Dependency violations; ADR traceability; quality scenario coverage; interface compatibility.
**Dependencies:** CB-DISC-SW-001, CB-DISC-SW-008, CB-DISC-SW-004, CB-DISC-SW-006, CB-DISC-SW-012, CB-DISC-SW-013 (logical collaboration, authorization değil).
**Anti-patterns:** Premature microservices; cargo-cult patterns; framework lock-in; diagram-only design.
**AI boundary:** Genel ürün architecture ve kalite trade-off ARC; AI bileşeninin canonical sözleşme ve control-plane tasarımı kendi AI disiplininde. Ortak yöntem adayı.
**Source refs:** R01, R02, R03.

| Competency ID | Name | Responsibility | Evidence candidate |
|---|---|---|---|
| SW-ARC-01 | Architecture Drivers Analysis | Gereksinim, kısıt ve kalite senaryolarından mimari karar sürücülerini çıkar. | Öncelikleri yetkili kaynağa bağlı driver listesi. |
| SW-ARC-02 | System Decomposition | Modül ve bileşenleri cohesion, coupling ve değişim sınırlarına göre ayır. | Component view ve bağımlılık yönleri; örnek change impact. |
| SW-ARC-03 | Architectural Style Selection | Monolith, modular monolith, distributed ve event-driven seçeneklerini bağlama göre kıyasla. | Trade-off ve red edilen alternatifleri içeren ADR önerisi. |
| SW-ARC-04 | Interface Boundary Design | Bileşen sınırlarında ownership, port ve hata sözleşmeleri tanımla. | Interface model ve dependency rules; API ayrıntısı API'de. |
| SW-ARC-05 | Domain Architecture | Domain sınırlarını bağımlılık ve model tutarlılığıyla tasarıma taşı. | Context map ve domain/application/infrastructure sorumlulukları. |
| SW-ARC-06 | Quality Attribute Trade-off | Kalite senaryoları arasında çatışmaları analiz et; güvenlikten ödün verme. | Scenario-based trade-off analizi ve kabul koşulu önerisi. |
| SW-ARC-07 | Distributed System Design | Dağıtım sınırı, kısmi hata, consistency ve failure domain'leri modelle. | Sequence/failure diagram ve consistency gerekçesi. |
| SW-ARC-08 | Evolutionary Architecture | Geri döndürülebilir evrim, değişim sınırı ve uyumluluk stratejisi tasarla. | Migration/transition architecture ve risk kaydı. |
| SW-ARC-09 | Architecture Decision Records | Kararı bağlam, alternatif, gerekçe ve sonuç ile kaydet. | Versiyonlu ADR; onaylı karar referansı. |
| SW-ARC-10 | Architecture Verification | Bağımlılık ve yapısal fitness kriterleri tanımla, ihlalleri saptayacak test girdisi üret. | Architecture test veya review raporu; bağımsız kabul QAT. |
| SW-ARC-11 | Architecture Documentation | Sistem, bileşen, runtime ve deployment görünümlerini tutarlı belgeye dönüştür. | Kaynak sürümüne bağlı views ve okuyucuya uygun açıklama. |
| SW-ARC-12 | Technology Assessment | Teknoloji adaylarını destek, güvenlik, lisans, portability ve bakım ölçütleriyle kıyasla. | PoC planı ve riskli varsayımlar; stack kararı değil. |

**Technology specialization refs:** SW-TECH-DOTNET-12

**Checkpoint:** 2.2 tasarım çıktısı toplu onaylandı. Tarihsel sonraki çalışma: Software Construction & Code Engineering.

### 2.3 CB-DISC-SW-003 — Software Construction & Code Engineering
**İterasyon:** 2.3 · **Durum:** APPROVED (toplu kabul)

**Purpose:** Teknik tasarımı güvenli, test edilebilir ve sürdürülebilir koda dönüştürür.
**Scope & responsibilities:** Aşağıdaki 15 competency tanımı ve deliverable sınırı.
**Out of scope:** Sistem architecture ARC; bağımsız acceptance QAT; agent instruction PE; repo politika değişiklikleri SCM/GE.
**Methods & tools (aday):** SOLID; composition; TDD; code review; static analysis; profiling feedback.
**Deliverables (aday):** Source changes; unit tests; review findings; reproducible local build.
**Quality criteria:** Build/test pass; defect trend; complexity; review findings closure; dependency violations.
**Dependencies:** CB-DISC-SW-002, CB-DISC-SW-001, CB-DISC-SW-007, CB-DISC-SW-008, CB-DISC-SW-009 (logical collaboration, authorization değil).
**Anti-patterns:** God object; speculative abstractions; swallowed exceptions; unbounded concurrency; copy-paste.
**AI boundary:** Ürün kodu, refactoring, debugging DEV; agent/skill debugging ve çalışma sınırları AI. Skill script kod kalitesi DEV referansı kullanabilir; SE package sahibi.
**Source refs:** R01, R02.

| Competency ID | Name | Responsibility | Evidence candidate |
|---|---|---|---|
| SW-DEV-01 | Programming Foundations | Tip, kontrol akışı, veri yapısı ve algoritmaları problem gereksinimine göre uygula. | Edge-case testli çözüm ve karmaşıklık gerekçesi. |
| SW-DEV-02 | Code Modularity & Abstraction | Cohesion ve encapsulation ile test edilebilir küçük birimler oluştur. | Modül değişikliği; dependency ve unit test kanıtı. |
| SW-DEV-03 | Object & Functional Design | State, immutability, composition ve polymorphism seçeneklerini uygun kullan. | Örnek model ve davranış testleri. |
| SW-DEV-04 | Domain Logic Implementation | İş kurallarını infrastructure bağımlılıklarından ayırarak uygula. | Domain invariants için pozitif ve negatif unit tests. |
| SW-DEV-05 | Error Handling | Hata türlerini ayır, kaynakları temizle, hata bilgisini güvenli yay. | Failure-path testleri ve hata sözleşmesi uyumu. |
| SW-DEV-06 | Concurrency & Synchronization | Paylaşılan state, race, deadlock ve cancellation koşullarını yönet. | Concurrent test ve kaynak temizleme senaryosu. |
| SW-DEV-07 | Asynchronous Programming | I/O bekleme, timeout ve cancellation yönetimini kontrollü yap. | Cancellation/timeout testleri, unbounded fan-out yok. |
| SW-DEV-08 | Resource Lifecycle Management | Dosya, bağlantı, memory ve diğer kaynakları sınırlı yaşam döngüsüyle kullan. | Leak/cleanup testleri ve ölçüm. |
| SW-DEV-09 | Dependency Injection & Composition | Bağımlılıkları açık sözleşme, yaşam döngüsü ve test seam ile bağla. | Composition root ve bağımlılık testi. |
| SW-DEV-10 | Defensive Coding | Beklenmeyen girdiyi, null ve sınır koşullarını güvenli ele al. | Negative tests; güvenlik policy yerine geçmez. |
| SW-DEV-11 | Unit Test Authoring | Kodun gözlenebilir davranışını izole ve tekrarlanabilir testlerle doğrula. | Unit test suite; bağımsız review QAT. |
| SW-DEV-12 | Code Review Engineering | Değişikliği correctness, maintainability ve security açısından incele. | Reproducible findings; kendi değişikliğini tek başına onaylama yok. |
| SW-DEV-13 | Static Analysis Remediation | Compiler/linter/analyzer bulgularının kök nedenini gider. | Önce/sonra raporu; suppression gerekçe ve yetkili review. |
| SW-DEV-14 | Refactoring | Dış davranışı koruyarak iç yapıyı iyileştir. | Davranış regression suite ve küçük değişiklik diff'i. |
| SW-DEV-15 | Debugging & Fault Isolation | Hatalı davranışı yeniden üret, hipotezleri ölçümle ele ve düzelt. | Minimal reproduction, root cause, regression test. |

**Technology specialization refs:** SW-TECH-DOTNET-01, SW-TECH-DOTNET-02, SW-TECH-DOTNET-03

**Checkpoint:** 2.3 tasarım çıktısı toplu onaylandı. Tarihsel sonraki çalışma: Backend & Integration Engineering.

### 2.4 CB-DISC-SW-004 — Backend & Integration Engineering
**İterasyon:** 2.4 · **Durum:** APPROVED (toplu kabul)

**Purpose:** Servis davranışı ve sistemler arası iletişimi güvenilir sözleşmelerle oluşturur.
**Scope & responsibilities:** Aşağıdaki 13 competency tanımı ve deliverable sınırı.
**Out of scope:** Agent-facing tool wrapper TE; iş kuralı DEV/REQ; DB tasarımı DATA; security policy SEC/GE.
**Methods & tools (aday):** OpenAPI; contract testing; messaging; outbox; timeout and retry design.
**Deliverables (aday):** API contracts; adapters; integration tests; message schemas.
**Quality criteria:** Contract breakage; duplicate effects; integration errors; schema validation; latency.
**Dependencies:** CB-DISC-SW-002, CB-DISC-SW-003, CB-DISC-SW-006, CB-DISC-SW-008, CB-DISC-SW-007 (logical collaboration, authorization değil).
**Anti-patterns:** Blind retry; sync chain explosion; leaking internals; silent partial success.
**AI boundary:** Ürün API ve message contract API; agent-facing tool metadata/auth/adapter TE; LE/OE retry/delegation state ayrı. Ürün idempotency kanıtı tool yetkisi değildir.
**Source refs:** R01, R02, R04.

| Competency ID | Name | Responsibility | Evidence candidate |
|---|---|---|---|
| SW-API-01 | Service Contract Design | Operasyon, input/output, hata ve pre/postcondition sözleşmesi tanımla. | Versiyonlu contract ve valid/invalid örnekler. |
| SW-API-02 | HTTP API Engineering | HTTP method, status, caching ve idempotency semantiğini doğru uygula. | API contract ve protocol-level test. |
| SW-API-03 | Service Endpoint Implementation | Domain use case'lerini güvenli servis sınırında sun. | Endpoint tests; validation ve auth bağlantısı. |
| SW-API-04 | API Compatibility & Versioning | Breaking change tespiti, geçiş ve backward compatibility tasarla. | Contract diff ve consumer migration planı. |
| SW-API-05 | External System Integration | Dış servisleri adapter, erişim ve hata sözleşmesiyle bağla. | Mock/sandbox integration tests; canlı erişim izinsiz değil. |
| SW-API-06 | Messaging & Event Contracts | Event identity, schema, delivery ve ordering beklentilerini tanımla. | Producer/consumer contracts ve duplicate/out-of-order tests. |
| SW-API-07 | Idempotent Operations | Tekrar çağrıda iş etkisinin çoğalmasını önle. | Idempotency key ve repeated/concurrent request tests. |
| SW-API-08 | Distributed Transaction Patterns | Kısmi başarı, compensation ve transactional outbox seçeneklerini değerlendir. | Failure matrix; reconciliation ve data invariant testleri. |
| SW-API-09 | Timeout & Retry Policies | Bounded retry, backoff, jitter ve timeout tasarla; belirsiz etkiyi önce doğrula. | Transient/permanent/unknown outcome testleri. |
| SW-API-10 | Service Resilience Patterns | Circuit breaking, bulkhead ve backpressure gereksinimini uygula. | Failure injection altında izolasyon ve recovery kanıtı. |
| SW-API-11 | API Error & Serialization Design | Tutarlı hata gövdesi, validation ve veri biçimi oluştur; iç ayrıntıyı sızdırma. | Schema ve error response tests. |
| SW-API-12 | Integration Contract Verification | Consumer/provider uyumunu test et ve değişiklik etkisini göster. | Contract test raporu ve bağımsız review girdisi. |
| SW-API-13 | Background Job Engineering | Job lifecycle, concurrency, schedule, cancellation ve tekrar işleme semantiği uygula. | Restart, duplicate ve cancellation tests. |

**Technology specialization refs:** SW-TECH-DOTNET-04

**Checkpoint:** 2.4 tasarım çıktısı toplu onaylandı. Tarihsel sonraki çalışma: User Experience & Client Engineering.

### 2.5 CB-DISC-SW-005 — User Experience & Client Engineering
**İterasyon:** 2.5 · **Durum:** APPROVED (toplu kabul)

**Purpose:** Kullanıcıya anlaşılır, erişilebilir ve güvenli arayüz davranışı sağlar.
**Scope & responsibilities:** Aşağıdaki 11 competency tanımı ve deliverable sınırı.
**Out of scope:** Ürün stratejisi ve iş kabulü 04; agent persona PE/AE; API ownership API.
**Methods & tools (aday):** Task analysis; design systems; semantic UI; responsive design; usability testing.
**Deliverables (aday):** User flows; prototypes; UI components; accessibility and client tests.
**Quality criteria:** Task completion; accessibility findings; client errors; interaction latency.
**Dependencies:** CB-DISC-SW-001, CB-DISC-SW-004, CB-DISC-SW-008, CB-DISC-SW-007, CB-DISC-SW-013 (logical collaboration, authorization değil).
**Anti-patterns:** Happy-path-only UI; client-side-only authorization; inaccessible custom controls; design without users.
**AI boundary:** UI kullanıcı etkileşimi ve accessibility UX; agent persona, talimat ve structured output AI. AI ürün yüzeyi testinde iki kapsam birlikte gerekir.
**Source refs:** R01, R02, R05.

| Competency ID | Name | Responsibility | Evidence candidate |
|---|---|---|---|
| SW-UX-01 | User Interaction Requirements | Kullanıcı görevleri, hata senaryoları ve erişim ihtiyaçlarını çıkar. | Task flow ve kullanıcı senaryoları; REQ baseline referansı. |
| SW-UX-02 | Information Architecture | İçeriği anlaşılır navigation ve hiyerarşi ile düzenle. | Navigation map ve doğrulanabilir görev yolu. |
| SW-UX-03 | Interaction & Feedback Design | Loading, empty, error, success ve recovery durumlarını tasarla. | State matrix ve prototip. |
| SW-UX-04 | Accessible Interface Engineering | Uygulanabilir erişilebilirlik kriterlerini semantik, keyboard ve assistive technology davranışına taşı. | Otomatik ve manuel erişilebilirlik bulguları; hedef seviye proje kararı. |
| SW-UX-05 | Responsive Interface Engineering | Ekran ve input çeşitliliğinde kullanım sürekliliğini sağla. | Viewport ve input modality testleri. |
| SW-UX-06 | Client State Management | Local, remote ve transient state'i tutarlı ve sınırlı yönet. | Race/stale data ve recovery tests. |
| SW-UX-07 | UI Component Engineering | Tekrar kullanılabilir, erişilebilir ve contract uyumlu UI bileşenleri geliştir. | Component tests ve varyant örnekleri. |
| SW-UX-08 | Client API Integration | Servis contract, hata, timeout ve cancellation davranışını arayüze aktar. | Mocked integration tests; offline/error states. |
| SW-UX-09 | Client Data Protection | Hassas veriyi browser/client storage ve rendering aşamasında minimize et. | Storage/rendering security tests; server auth zorunlu. |
| SW-UX-10 | Usability Validation | Temsili görevlerle kullanım sorunlarını gözlemler ve raporlar. | Task protocol, bulgular ve iyileştirme önerisi; bağımsız acceptance ayrı. |
| SW-UX-11 | Internationalization & Localization | Dil, tarih, sayı, metin yönü ve locale davranışını ayır. | Locale testleri ve fallback örnekleri. |

**Technology specialization refs:** Bu sürümde tanımlanmadı; kapsam gerektiğinde genişletilir.

**Checkpoint:** 2.5 tasarım çıktısı toplu onaylandı. Tarihsel sonraki çalışma: Data & Persistence Engineering.

### 2.6 CB-DISC-SW-006 — Data & Persistence Engineering
**İterasyon:** 2.6 · **Durum:** APPROVED (toplu kabul)

**Purpose:** Uygulama verisinin bütünlüğü, yaşam döngüsü ve verimli erişimini tasarlar.
**Scope & responsibilities:** Aşağıdaki 13 competency tanımı ve deliverable sınırı.
**Out of scope:** Agent memory ME; authoritative knowledge/RAG KE; iş kuralı REQ; veri politikası yetkili governance.
**Methods & tools (aday):** Relational modeling; normalization; SQL; transactions; indexing; data contracts.
**Deliverables (aday):** Data model; schema; migrations; access patterns; data quality and restore evidence.
**Quality criteria:** Integrity violations; migration failures; data quality; query latency; recovery verification.
**Dependencies:** CB-DISC-SW-001, CB-DISC-SW-002, CB-DISC-SW-004, CB-DISC-SW-008, CB-DISC-SW-012, CB-DISC-SW-013 (logical collaboration, authorization değil).
**Anti-patterns:** Shared DB ownership ambiguity; N+1; unsafe migration; backups without restore; unbounded retention.
**AI boundary:** Storage/transactions/migrations DATA; deneyim memory, knowledge authority/retrieval ve workflow state kendi AI sahiplerinde; veri store erişimi agent izin sağlamaz.
**Source refs:** R01, R02, R03.

| Competency ID | Name | Responsibility | Evidence candidate |
|---|---|---|---|
| SW-DATA-01 | Conceptual & Logical Data Modeling | Varlık, ilişki, kimlik ve invariant'ları veriye dönüştür. | Logical model ve sample invariant checks. |
| SW-DATA-02 | Physical Schema Design | Veri türü, constraint, partition ve storage seçeneklerini bağlama göre seç. | Schema DDL önerisi ve integrity tests. |
| SW-DATA-03 | Relational Query Engineering | Join, aggregation ve filtrelemeyi doğru ve güvenli ifade et. | Query correctness tests ve query plan. |
| SW-DATA-04 | Persistence Abstraction | Repository/data mapper veya doğrudan erişim trade-off'unu belirle. | Data access contract ve integration tests. |
| SW-DATA-05 | Transaction & Isolation Design | Atomicity, isolation, lost update ve concurrency koşullarını yönet. | Concurrent transaction tests ve consistency gerekçesi. |
| SW-DATA-06 | Indexing & Query Optimization | Query plan ve workload ölçümüne göre index ve query iyileştir. | Önce/sonra plan ve ölçüm; write-cost analizi. |
| SW-DATA-07 | Data Migration Engineering | Şema/veri geçişini compatibility, validation ve recovery ile tasarla. | Dry-run, forward/rollback veya restore planı; production onayı ayrı. |
| SW-DATA-08 | Data Quality Engineering | Completeness, uniqueness, validity ve reconciliation kurallarını tanımla. | Quality checks ve hata karantina raporu. |
| SW-DATA-09 | Data Lifecycle & Retention | Yetkili retention, deletion ve minimization kurallarını uygulamaya dönüştür. | Deletion ve retention tests; politika değiştirmez. |
| SW-DATA-10 | Data Access Isolation | Tenant/resource sınırı ve veri scope'unu persistence katmanında koru. | Cross-tenant deny tests; SEC policy ve GE agent scope ayrı. |
| SW-DATA-11 | Data Pipeline Engineering | Batch/stream aktarımını schema, checkpoint, deduplication ve hata izolasyonuyla tasarla. | Replay ve reconciliation tests. |
| SW-DATA-12 | Backup & Restore Engineering | Veri kurtarılabilirliğini restore deneyi ve bütünlük doğrulamasıyla kanıtla. | Restore raporu; RPO/RTO hedefleri yetkili kaynaktan. |
| SW-DATA-13 | Data Store Selection | Relational, document, key-value ve diğer depolama modellerini workload'a göre kıyasla. | Consistency, cost, operational burden ve exit strategy analizi. |

**Technology specialization refs:** SW-TECH-DOTNET-06, SW-TECH-DOTNET-07

**Checkpoint:** 2.6 tasarım çıktısı toplu onaylandı. Tarihsel sonraki çalışma: Software Quality & Test Engineering.

### 2.7 CB-DISC-SW-007 — Software Quality & Test Engineering
**İterasyon:** 2.7 · **Durum:** APPROVED (toplu kabul)

**Purpose:** Ürün yazılımının gereksinim ve kalite koşullarını bağımsız kanıtla değerlendirir.
**Scope & responsibilities:** Aşağıdaki 16 competency tanımı ve deliverable sınırı.
**Out of scope:** AI competency/model/agent eval EE; domain test yazımı üretici disiplinlerde; business acceptance ve risk waiver insanda.
**Methods & tools (aday):** Risk-based testing; equivalence partitions; property tests; contract/E2E tests; independent review.
**Deliverables (aday):** Test strategy; test suites; defect reports; traceability; quality evidence.
**Quality criteria:** Requirement coverage; escaped defects; flaky rate; mutation score koşullu; evidence completeness.
**Dependencies:** CB-DISC-SW-001, CB-DISC-SW-003, CB-DISC-SW-004, CB-DISC-SW-006, CB-DISC-SW-008, CB-DISC-SW-013, CB-DISC-SW-009 (logical collaboration, authorization değil).
**Anti-patterns:** Coverage as proof; flaky reruns as pass; self-approval; mutable protected gates.
**AI boundary:** Ürün davranışını QAT doğrular; agent yetkinlik ve sertifika EE/insan; domain testleri girdi, protected gate HE. Ürün testi agent certification değildir.
**Source refs:** R01, R02, R06.

| Competency ID | Name | Responsibility | Evidence candidate |
|---|---|---|---|
| SW-QAT-01 | Test Strategy & Risk Analysis | Gereksinim ve riske göre test kapsamı, katman ve ortam tasarla. | Risk-test matrix ve kapsam dışı gerekçesi. |
| SW-QAT-02 | Test Case Design | Equivalence, boundary ve decision table ile senaryolar türet. | Traceable test cases ve expected results. |
| SW-QAT-03 | Test Data Engineering | Temsili, sentetik veya yetkili maskelenmiş test verisi oluştur. | Provenance, coverage ve leakage kontrolü. |
| SW-QAT-04 | Test Automation Engineering | Testleri deterministik, izole ve tekrar çalıştırılabilir yap. | Automation suite, execution metadata ve failure output. |
| SW-QAT-05 | Unit Test Assessment | Üretici unit testlerinin davranış ve hata kapsamasını bağımsız incele. | Gap report ve bağımsız test örnekleri. |
| SW-QAT-06 | Integration Testing | Gerçekçi bileşen sınırlarını kontrollü ortamda doğrula. | Integration results; versioned dependencies. |
| SW-QAT-07 | System & End-to-End Testing | Kullanıcı/iş akışını gerçekçi sistem sınırlarında doğrula. | Scenario execution ve expected/actual kayıtları. |
| SW-QAT-08 | Regression Testing | Değişiklikten etkilenen eski davranışları koru. | Versioned baseline ve regression sonuçları. |
| SW-QAT-09 | Non-functional Test Coordination | Security, load, resilience ve accessibility test kapsamını koordine et. | Domain kanıt referansları ve eksiklik raporu. |
| SW-QAT-10 | Property-based & Generative Testing | Invariant'lar üzerinden geniş girdi uzayını test et. | Seed, minimal counterexample ve reproducibility. |
| SW-QAT-11 | Test Environment & Fixture Isolation | Testlerin bağımsız state ve versiyonlu fixture kullanmasını sağla. | Order-independent runs ve cleanup evidence. |
| SW-QAT-12 | Defect Reproduction & Reporting | Hata, şiddet, etki ve yeniden üretim adımlarını kaydet. | Defect record ve fix verification. |
| SW-QAT-13 | Quality Gate Criteria Design | Test ve review sonuçlarından versioned, ölçülebilir ürün kabul kriteri tasarla. | Gate spec; protected enforcement HE/DEL ve yetkili approval ayrı. |
| SW-QAT-14 | Independent Product Verification | Üreticiden bağımsız biçimde artifact ve acceptance evidence incele. | Artifact digest, findings, pass/fail/blocked önerisi; self-approval yok. |
| SW-QAT-15 | Test Evidence Integrity | Test konfigürasyonu, sonuç ve artifact kimliğini korunmuş kayda bağla. | Tamper detection ve provenance referansı. |
| SW-QAT-16 | Flaky Test Analysis | Nondeterminism ve ortam kaynaklı kararsızlığı bul ve giderilmesini doğrula. | Tekrarlı kontrollü test raporu; başarısızlık gizlenmez. |

**Technology specialization refs:** SW-TECH-DOTNET-08

**Checkpoint:** 2.7 tasarım çıktısı toplu onaylandı. Tarihsel sonraki çalışma: Application & Software Security Engineering.

### 2.8 CB-DISC-SW-008 — Application & Software Security Engineering
**İterasyon:** 2.8 · **Durum:** APPROVED (toplu kabul)

**Purpose:** Ürün yazılımının tehditlerini, teknik güvenlik kontrollerini ve güvenli geliştirme gereksinimlerini tasarlar/doğrular.
**Scope & responsibilities:** Aşağıdaki 15 competency tanımı ve deliverable sınırı.
**Out of scope:** Agent-specific guardrails, action risk, approval ve control plane GE/HE; governance risk kabulü yetkili insan; security test bağımsızlığı QAT/EE.
**Methods & tools (aday):** Threat modeling; ASVS; SSDF; secure design review; SAST/DAST/SCA; authorized security testing.
**Deliverables (aday):** Threat model; security requirements; control design; security test findings; remediation plan.
**Quality criteria:** Unresolved critical findings; control coverage; auth bypass and leakage tests; remediation time.
**Dependencies:** CB-DISC-SW-001, CB-DISC-SW-002, CB-DISC-SW-003, CB-DISC-SW-004, CB-DISC-SW-006, CB-DISC-SW-009, CB-DISC-SW-010, CB-DISC-SW-007 (logical collaboration, authorization değil).
**Anti-patterns:** Trusting internal requests; client-only authorization; secrets in logs; scanning equals security.
**AI boundary:** Ürün principal/endpoint security SEC; agent principal/action policy/approval GE, runtime enforcement HE, tool scope TE. Effective permission AND aynen; ortak güvenlik yöntemi ayrı evidence.
**Source refs:** R01, R06, R07, R08.

| Competency ID | Name | Responsibility | Evidence candidate |
|---|---|---|---|
| SW-SEC-01 | Application Threat Modeling | Ürün asset, trust boundary, attack surface ve abuse case'lerini modelle. | Threat model, mitigations ve residual risk kaydı. |
| SW-SEC-02 | Security Requirements Engineering | Risk ve veri sınıfından doğrulanabilir ürün kontrol gereksinimleri türet. | Traceable security requirements; CB-SP referansları. |
| SW-SEC-03 | Authentication Engineering | Uygulama principal, session ve credential doğrulama akışlarını tasarla. | Positive/negative auth tests; identity spoofing checks. |
| SW-SEC-04 | Application Authorization Engineering | Resource, operation ve tenant düzeyinde deny-by-default authorization uygula. | Unauthorized/cross-tenant negative tests; agent authority ayrı. |
| SW-SEC-05 | Input Validation & Output Encoding | Untrusted input, injection ve unsafe rendering riskini azalt. | Boundary/negative tests ve güvenli encoding. |
| SW-SEC-06 | Secrets & Credential Handling | Secret'ı kaynak, log ve client'tan uzak tut; rotasyon ve scoped access tasarla. | Secret scan, redaction ve revocation test girdisi. |
| SW-SEC-07 | Cryptographic Control Selection | Onaylı primitive/protocol ve key lifecycle seçeneklerini riskle eşle. | Crypto review ve misconfiguration checks; özel crypto icat edilmez. |
| SW-SEC-08 | Data Protection Engineering | Saklama, aktarım, minimization ve erişim kontrollerini uygula. | Data flow ve leakage/retention testleri. |
| SW-SEC-09 | Secure Session & Client Controls | Session invalidation, browser trust ve client-side riskleri ele al. | Session lifecycle ve misuse tests. |
| SW-SEC-10 | Software Supply Chain Risk Analysis | Dependency, artifact, license, provenance ve vulnerability riskini değerlendir. | SBOM, risk findings ve remediation; SCM/DEL uygular. |
| SW-SEC-11 | Vulnerability Assessment | Yetkili kapsamda statik/dinamik/dependency analizini değerlendir. | Reproducible findings, false-positive gerekçesi, scope kaydı. |
| SW-SEC-12 | Security Testing Design | Abuse case, negatif kontrol ve izole adversarial test planı oluştur. | Security test cases ve independent review girdisi. |
| SW-SEC-13 | Secure Configuration Review | Varsayılan ayar, network, secret ve servis erişimi riskini denetle. | Config diff ve denied-path evidence. |
| SW-SEC-14 | Vulnerability Remediation & Verification | Bulguyu önceliklendir, güvenli düzeltmeyi ve regression etkisini doğrula. | Fix evidence, residual risk ve independent verification. |
| SW-SEC-15 | Application Security Incident Support | Ürün zafiyeti ve olası ihlal için containment ve remediation girdisi sağla. | Impact assessment, evidence refs ve authorized recovery önerisi. |

**Technology specialization refs:** Bu sürümde tanımlanmadı; kapsam gerektiğinde genişletilir.

**Checkpoint:** 2.8 tasarım çıktısı toplu onaylandı. Tarihsel sonraki çalışma: Software Configuration & Build Engineering.

### 2.9 CB-DISC-SW-009 — Software Configuration & Build Engineering
**İterasyon:** 2.9 · **Durum:** APPROVED (toplu kabul)

**Purpose:** Kaynak kod, dependency ve build girdilerinin izlenebilir sürüm/bütünlüğünü yönetir.
**Scope & responsibilities:** Aşağıdaki 11 competency tanımı ve deliverable sınırı.
**Out of scope:** Deploy ve promotion DEL; agent config AE/AO; protected control plane GE/HE; lisans risk kabulü yetkili insan.
**Methods & tools (aday):** Git; branch protection; lockfiles; version pinning; SBOM; reproducible builds.
**Deliverables (aday):** Version history; dependency manifest; build spec; reproducible artifact; change provenance.
**Quality criteria:** Build reproducibility; dependency drift; traceability; unauthorized changes; merge conflicts.
**Dependencies:** CB-DISC-SW-003, CB-DISC-SW-008, CB-DISC-SW-007, CB-DISC-SW-010 (logical collaboration, authorization değil).
**Anti-patterns:** Floating versions; mutable artifacts; force push without authorization; worktree as sandbox.
**AI boundary:** Ürün kaynak/build/dependency SCM; AI artifact version ve registry domain sahibinde. Worktree sandbox değildir; immutable provenance tek başına güven/izin değil.
**Source refs:** R01, R02, R06, R09.

| Competency ID | Name | Responsibility | Evidence candidate |
|---|---|---|---|
| SW-SCM-01 | Version Control Engineering | Source diff, commit lineage, tagging ve history'yi izlenebilir yönet. | Commit graph ve change-to-requirement trace. |
| SW-SCM-02 | Branch & Merge Strategy | Branch, merge, conflict resolution ve review politikalarını teknik olarak destekle. | Merge checks ve conflict reproduction; protected merge yetkili. |
| SW-SCM-03 | Change Set Management | Küçük, açıklanabilir ve geri izlenebilir değişiklik paketleri oluştur. | Scoped diff ve change rationale. |
| SW-SCM-04 | Dependency Management | Version pinning, lockfile, compatibility ve güncelleme etkisini yönet. | Resolved dependency graph ve update tests. |
| SW-SCM-05 | Build Definition Engineering | Build adımlarını girdiler, toolchain ve çıktı sözleşmesiyle tanımla. | Build manifest ve clean build log. |
| SW-SCM-06 | Reproducible Build Engineering | Build environment ve girdileri sabitle; determinism sınırlarını açıkla. | Tekrarlı build digest karşılaştırması ve fark gerekçesi. |
| SW-SCM-07 | Software Bill of Materials | Artifact'ın bileşen ve dependency envanterini oluştur. | Artifact'a bağlı SBOM ve completeness kontrolü. |
| SW-SCM-08 | Artifact Identity & Provenance | Build kaynağı, digest ve üretim koşullarını bağla. | Doğrulanabilir provenance record; güvenlik onayı değil. |
| SW-SCM-09 | Package & Version Management | Paket sözleşmesi, sürüm ve compatibility kurallarını uygula. | Versioned package ve consumer compatibility checks. |
| SW-SCM-10 | Configuration Baseline Management | Ürün config sürümlerini ve değişiklik izini koru; secret değerini depolama. | Config baseline ve drift diff. |
| SW-SCM-11 | License & Dependency Evidence | Dependency lisans ve kullanım kısıtlarını kayıt altına al. | License inventory ve review talebi; hukuk kararı değil. |

**Technology specialization refs:** SW-TECH-DOTNET-05, SW-TECH-DOTNET-09, SW-TECH-DOTNET-10

**Checkpoint:** 2.9 tasarım çıktısı toplu onaylandı. Tarihsel sonraki çalışma: Delivery & Release Engineering.

### 2.10 CB-DISC-SW-010 — Delivery & Release Engineering
**İterasyon:** 2.10 · **Durum:** APPROVED (toplu kabul)

**Purpose:** Onaylı artifact'ı güvenilir pipeline ile test, staging ve deployment'a taşır.
**Scope & responsibilities:** Aşağıdaki 12 competency tanımı ve deliverable sınırı.
**Out of scope:** Artifact build SCM; infra INF; runtime REL; agent deployment AO; risk kabulü ve production approval insan.
**Methods & tools (aday):** CI/CD; immutable promotion; progressive delivery; protected gates; release verification.
**Deliverables (aday):** CI/CD design; promotion manifest; release evidence; rollback and change record.
**Quality criteria:** Lead time, deployment frequency, recovery time, failed/rework deployments; gate coverage.
**Dependencies:** CB-DISC-SW-009, CB-DISC-SW-007, CB-DISC-SW-008, CB-DISC-SW-011, CB-DISC-SW-012, CB-DISC-SW-006 (logical collaboration, authorization değil).
**Anti-patterns:** Bypassed checks; rebuild per environment; direct prod changes; rollback assumptions.
**AI boundary:** Ürün release/promotion DEL; agent deployment AO; protected control plane GE/HE, bağımsız QAT/EE evidence ve insan onayı ayrı.
**Source refs:** R01, R02, R06, R09, R10.

| Competency ID | Name | Responsibility | Evidence candidate |
|---|---|---|---|
| SW-DEL-01 | Continuous Integration Engineering | Her değişiklik için izole build, test ve sonuç kaydı tasarla. | Pipeline run manifest ve failed-check behavior. |
| SW-DEL-02 | Pipeline Security & Isolation | Runner identity, scoped credentials, trusted scripts ve protected controls tasarla. | Runner permission ve malicious-change denial evidence. |
| SW-DEL-03 | Automated Quality Gate Integration | QAT/SEC gate kararını pipeline'da fail-closed uygula. | Negative tests; producer gate değiştirerek geçemez. |
| SW-DEL-04 | Artifact Promotion Engineering | Aynı digest'li doğrulanmış artifact'ı ortamlar arası taşı. | Promotion manifest, integrity check ve approval refs. |
| SW-DEL-05 | Release Manifest & Notes | Artifact, dependency, config, migration ve risk değişikliklerini belgeye bağla. | Release manifest, change notes ve trace links. |
| SW-DEL-06 | Deployment Strategy Engineering | Riskle uyumlu rolling, blue-green veya canary yaklaşımını seç. | Deployment plan, health checks ve stop conditions. |
| SW-DEL-07 | Progressive Delivery Verification | Kademeli rollout için gözlenebilir kabul/abort koşulları oluştur. | Canary comparison ve abort evidence; security muafiyeti yok. |
| SW-DEL-08 | Rollback & Roll-forward Planning | Code, config ve data geri dönüş sınırlarını tasarla. | Rehearsal ve compatibility matrix; dış etki otomatik geri alınmaz. |
| SW-DEL-09 | Database Release Coordination | Schema geçişi ile uygulama rollout sırasını koordine et. | Expand/contract planı ve migration gates; DATA uygulama sahibi. |
| SW-DEL-10 | Release Approval Integration | Artifact digest ve environment ile bağlı yetkili onayları doğrula. | Approval-binding test; approval yoksa blocked. |
| SW-DEL-11 | Post-deployment Verification | Release sonrası smoke ve service health kanıtı değerlendir. | Version-bound smoke results ve authorized outcome. |
| SW-DEL-12 | Delivery Metrics Engineering | Teslimat akışını tanımlı payda ve zaman penceresiyle ölç. | Versioned metric definitions ve trend; bireysel puanlama değil. |

**Technology specialization refs:** Bu sürümde tanımlanmadı; kapsam gerektiğinde genişletilir.

**Checkpoint:** 2.10 tasarım çıktısı toplu onaylandı. Tarihsel sonraki çalışma: Infrastructure & Platform Engineering.

### 2.11 CB-DISC-SW-011 — Infrastructure & Platform Engineering
**İterasyon:** 2.11 · **Durum:** APPROVED (toplu kabul)

**Purpose:** Ürün çalışma altyapısını tekrarlanabilir, izole ve taşınabilir biçimde tasarlar.
**Scope & responsibilities:** Aşağıdaki 11 competency tanımı ve deliverable sınırı.
**Out of scope:** Agent execution sandbox HE, model/harness adapter HE/AO; release DEL; SLO ve incident REL.
**Methods & tools (aday):** Infrastructure as Code; containerization; environment parity; network segmentation; policy checks.
**Deliverables (aday):** Environment specification; IaC plans; network/identity boundaries; recovery constraints.
**Quality criteria:** Config drift; provisioning success; environment parity; isolation evidence; resource utilization.
**Dependencies:** CB-DISC-SW-002, CB-DISC-SW-008, CB-DISC-SW-009, CB-DISC-SW-010, CB-DISC-SW-012 (logical collaboration, authorization değil).
**Anti-patterns:** Click-ops drift; privileged containers by default; shared prod credentials; vendor lock-in without review.
**AI boundary:** Ürün altyapısı INF; agent sandbox/harness ve capability negotiation HE; agent capacity AO. Altyapı izolasyonu agent security conformance yerine geçmez.
**Source refs:** R01, R02, R06.

| Competency ID | Name | Responsibility | Evidence candidate |
|---|---|---|---|
| SW-INF-01 | Infrastructure Architecture | Compute, storage, network ve failure domain'leri iş yüküne göre tasarla. | Infrastructure view ve capacity/risk varsayımları. |
| SW-INF-02 | Environment Provisioning | Development/test/staging/production kaynaklarını kontrollü oluşturma sözleşmesi tanımla. | Provisioning plan ve isolated dry run. |
| SW-INF-03 | Infrastructure as Code | Altyapı değişikliklerini versioned declarative plan ve review'a bağla. | Plan diff, idempotency check ve approved apply koşulu. |
| SW-INF-04 | Container & Runtime Packaging | Uygulama runtime bağımlılıklarını sınırlandırılmış ve doğrulanabilir paketle. | Image manifest ve digest; privilege checks. |
| SW-INF-05 | Network & Service Connectivity | Egress/ingress, service discovery ve segmentasyonu tanımla. | Connectivity matrix ve deny-path testleri. |
| SW-INF-06 | Environment Identity & Secret Integration | Servis kimliği ve secret injection'ı güvenli çalışma ortamına bağla. | Scoped identity ve revocation test girdisi. |
| SW-INF-07 | Environment Configuration & Drift | Desired state, config overrides ve drift detection tasarla. | Environment diff, secret-free baseline ve remediation plan. |
| SW-INF-08 | Resource Isolation & Quotas | Workload isolation, quota ve resource exhaustion kontrollerini kur. | Cross-boundary ve limit-exceeded tests. |
| SW-INF-09 | Infrastructure Resilience | Redundancy, failure domains ve recovery mekanizmalarını gerekçelendir. | Failure simulation ve restore planı. |
| SW-INF-10 | Platform Portability Assessment | Provider-specific dependency ve migration seçeneklerini analiz et. | Portability matrix ve exit constraints; agent adapter ayrı. |
| SW-INF-11 | Infrastructure Cost Visibility | Kaynak tüketimini workload ve ortamla ilişkilendir. | Usage and cost allocation report; bütçe onayı 04. |

**Technology specialization refs:** Bu sürümde tanımlanmadı; kapsam gerektiğinde genişletilir.

**Checkpoint:** 2.11 tasarım çıktısı toplu onaylandı. Tarihsel sonraki çalışma: Software Reliability & Operations Engineering.

### 2.12 CB-DISC-SW-012 — Software Reliability & Operations Engineering
**İterasyon:** 2.12 · **Durum:** APPROVED (toplu kabul)

**Purpose:** Ürün servisinin gözlenebilir, güvenilir ve geri kazanılabilir işletimini tasarlar.
**Scope & responsibilities:** Aşağıdaki 12 competency tanımı ve deliverable sınırı.
**Out of scope:** Agent runtime/LLMOps AO; security incident GE/SEC; provisioning INF; release DEL; business SLO onayı yetkili insan.
**Methods & tools (aday):** SRE; telemetry correlation; burn-rate alerts; runbooks; incident drills; postmortems.
**Deliverables (aday):** SLI/SLO proposals; observability spec; runbooks; incident and recovery evidence.
**Quality criteria:** Availability and latency SLI; recovery time; alert quality; restore success; incident recurrence.
**Dependencies:** CB-DISC-SW-002, CB-DISC-SW-004, CB-DISC-SW-006, CB-DISC-SW-011, CB-DISC-SW-010, CB-DISC-SW-008, CB-DISC-SW-013 (logical collaboration, authorization değil).
**Anti-patterns:** Alert everything; uptime without user impact; logs with secrets; error budget as security waiver.
**AI boundary:** Ürün SLO/operasyon REL; agent/model health AO, agent security incident GE. Ortak signal/recovery yöntemi; audit/eval evidence ayrı.
**Source refs:** R01, R02, R11, R12.

| Competency ID | Name | Responsibility | Evidence candidate |
|---|---|---|---|
| SW-REL-01 | Service Reliability Modeling | Critical user journey, dependency ve failure modes'u belirle. | Reliability model ve failure impact matrix. |
| SW-REL-02 | SLI & SLO Engineering | Kullanıcı etkisini ölçen SLI, pencere ve SLO öner. | Metric definitions, measurement source ve approval requirement. |
| SW-REL-03 | Error Budget Analysis | SLO tüketimini ve delivery trade-off'unu değerlendir. | Error budget report; güvenlik muafiyeti veya izin değil. |
| SW-REL-04 | Application Observability Design | Trace, metric, log ve correlation sözleşmelerini tasarla. | Telemetry plan ve redaction rules; audit evidence ayrı. |
| SW-REL-05 | Service Instrumentation | Uygulama sinyallerini düşük sızıntı ve ölçülebilir overhead ile üret. | Instrumentation test ve correlation örnekleri. |
| SW-REL-06 | Monitoring & Alert Engineering | User-impact ve actionability temelli alarm koşulları belirle. | Alert rules ve simulated failure evidence. |
| SW-REL-07 | Operational Runbook Engineering | Tanı, containment, escalation ve recovery adımlarını yaz. | Versioned runbook; izin ve stop koşulları. |
| SW-REL-08 | Operational Incident Response | Olayı sınıflandır, etkiyi sınırla, kanıtı koru ve yetkili kurtarma planla. | Timeline ve incident evidence; security olayında GE/SEC eskalasyonu. |
| SW-REL-09 | Post-incident Analysis | Sistemik neden ve önleyici değişiklikleri kanıtla ilişkilendir. | Blameless postmortem ve action tracking. |
| SW-REL-10 | Service Recovery Verification | Restart, failover ve restore sonrasında service/data durumunu doğrula. | Recovery drill results ve validated state; blind retry yok. |
| SW-REL-11 | Capacity & Saturation Monitoring | Kullanım, headroom ve dependency saturation sinyallerini izle. | Capacity trend ve exhaustion alarm testleri. |
| SW-REL-12 | Toil & Operational Automation | Tekrarlanan düşük riskli işlemleri kontrollü otomasyona dönüştür. | Runbook automation proposal ve failure tests; scope genişlemez. |

**Technology specialization refs:** Bu sürümde tanımlanmadı; kapsam gerektiğinde genişletilir.

**Checkpoint:** 2.12 tasarım çıktısı toplu onaylandı. Tarihsel sonraki çalışma: Performance & Scalability Engineering.

### 2.13 CB-DISC-SW-013 — Performance & Scalability Engineering
**İterasyon:** 2.13 · **Durum:** APPROVED (toplu kabul)

**Purpose:** Ürün iş yükünün kapasite, gecikme ve kaynak kullanımını ölçer ve iyileştirir.
**Scope & responsibilities:** Aşağıdaki 10 competency tanımı ve deliverable sınırı.
**Out of scope:** Agent/model/token cost AO/EE; SLO işletimi REL; kod düzeltmesi DEV; query tuning DATA.
**Methods & tools (aday):** Benchmarking; load/stress/soak tests; profiling; queueing; bottleneck analysis.
**Deliverables (aday):** Workload model; performance baseline; profiling evidence; capacity recommendation.
**Quality criteria:** Latency distribution; throughput; saturation; resource per request; benchmark variance.
**Dependencies:** CB-DISC-SW-001, CB-DISC-SW-002, CB-DISC-SW-003, CB-DISC-SW-004, CB-DISC-SW-006, CB-DISC-SW-012, CB-DISC-SW-011, CB-DISC-SW-007 (logical collaboration, authorization değil).
**Anti-patterns:** Average-only latency; synthetic workload as production proof; premature optimization; unbounded cache.
**AI boundary:** Ürün workload ve performance PERF; LLM/agent/token cost AO ve EE. Ortak ölçüm yöntemi, farklı payda/fixture/evidence.
**Source refs:** R01, R02, R11.

| Competency ID | Name | Responsibility | Evidence candidate |
|---|---|---|---|
| SW-PERF-01 | Workload Modeling | Gerçekçi arrival rate, payload, concurrency ve user journey dağılımı tanımla. | Workload profile ve temsil sınırı. |
| SW-PERF-02 | Performance Acceptance Criteria | NFR'ı ölçüm koşulu, percentile, throughput ve kaynak metriğine dönüştür. | REQ ile traceable test protocol. |
| SW-PERF-03 | Benchmark Engineering | Karşılaştırılabilir environment, warm-up, sample ve variance koşulları tasarla. | Reproducible baseline ve raw results. |
| SW-PERF-04 | Load & Stress Testing | Beklenen ve aşırı yük altında davranış ve sınırları ölç. | Latency distribution, saturation ve failure profile. |
| SW-PERF-05 | Soak & Resource Leak Testing | Uzun süreli yük altında kaynak tüketimi ve degradation gözle. | Time-series ve leak evidence. |
| SW-PERF-06 | Profiling & Bottleneck Analysis | CPU, memory, I/O ve dependency beklemelerinin nedenini belirle. | Profile trace ve validated bottleneck hypothesis. |
| SW-PERF-07 | Caching & Invalidation Design | Cache scope, freshness, invalidation ve güvenlik sınırını değerlendir. | Hit/miss, stale data ve cross-scope testleri. |
| SW-PERF-08 | Scalability & Capacity Modeling | Horizontal/vertical scaling ve queue limits seçeneklerini ölçümle kıyasla. | Capacity curve ve assumptions; INF/REL uygular. |
| SW-PERF-09 | Performance Regression Analysis | Değişiklik sonrası aynı koşullarda performans etkisini değerlendir. | Baseline comparison ve uncertainty; QAT bağımsız gate. |
| SW-PERF-10 | Cost Efficiency Analysis | Kaynak maliyeti ile iş yükü çıktısı arasında ölçülebilir ilişki kur. | Cost per successful operation ve trade-off; güvenlik gevşetilmez. |

**Technology specialization refs:** SW-TECH-DOTNET-11

**Checkpoint:** 2.13 tasarım çıktısı toplu onaylandı. Tarihsel sonraki çalışma: Software Maintenance & Evolution Engineering.

### 2.14 CB-DISC-SW-014 — Software Maintenance & Evolution Engineering
**İterasyon:** 2.14 · **Durum:** APPROVED (toplu kabul)

**Purpose:** Yaşayan yazılımın hata, borç, compatibility, dokümantasyon ve kontrollü evrimini yönetir.
**Scope & responsibilities:** Aşağıdaki 9 competency tanımı ve deliverable sınırı.
**Out of scope:** Agent evolution AE/SE/AO; kurumsal knowledge authority KE; roadmap önceliği 04; refactoring DEV.
**Methods & tools (aday):** Impact analysis; characterization tests; strangler migration; docs-as-code; change review.
**Deliverables (aday):** Maintenance assessment; debt register; migration/deprecation plan; versioned product docs.
**Quality criteria:** Defect recurrence; deprecated usage; debt trend; docs freshness; migration success.
**Dependencies:** CB-DISC-SW-001, CB-DISC-SW-002, CB-DISC-SW-003, CB-DISC-SW-009, CB-DISC-SW-007, CB-DISC-SW-010, CB-DISC-SW-012 (logical collaboration, authorization değil).
**Anti-patterns:** Rewrite by default; undocumented behavior; silent breaking changes; stale runbooks.
**AI boundary:** Ürün bakım/evolution ve product documentation MNT; canonical knowledge authority KE; agent/skill evolution kendi domaininde ve yetkili release.
**Source refs:** R01, R02.

| Competency ID | Name | Responsibility | Evidence candidate |
|---|---|---|---|
| SW-MNT-01 | Legacy System Comprehension | Mevcut kod, bağımlılık ve davranışı kanıtla haritala. | System map ve unknowns listesi; varsayım açık. |
| SW-MNT-02 | Change Impact Analysis | Kod, contract, data, config ve operasyon etkilerini değerlendir. | Impact matrix ve regression planı. |
| SW-MNT-03 | Corrective Maintenance | Üretim hatasını yeniden üret, düzeltme kapsamını ve regression gereksinimini belirle. | Bug reproduction ve fix planı; DEV uygular. |
| SW-MNT-04 | Technical Debt Assessment | Bakım maliyeti, risk ve değişim engellerini görünür kıl. | Debt register ve ölçülebilir iyileştirme adayları; öncelik kararı ayrı. |
| SW-MNT-05 | Compatibility & Deprecation | Eski consumer'ları, geçiş sürelerini ve kaldırma koşullarını değerlendir. | Deprecation notice ve usage evidence; yetkili karar gerekli. |
| SW-MNT-06 | System Modernization Planning | Incremental migration, replacement ve coexistence seçeneklerini karşılaştır. | Transition plan ve rollback/recovery sınırı. |
| SW-MNT-07 | Dependency Upgrade Impact | Runtime/framework upgrade için compatibility ve security etkisini incele. | Upgrade matrix, tests ve exit strategy; SCM sürüm yönetir. |
| SW-MNT-08 | Technical Documentation Maintenance | Ürün kurulumu, davranışı, API kullanımı ve değişiklik belgelerini güncel tut. | Artifact version ile bağlı docs ve validation; KE publication authority ayrı. |
| SW-MNT-09 | End-of-life & Decommissioning | Servisin kapanışında veri, erişim, tüketici ve kanıt gereksinimlerini belirle. | Decommission checklist ve authorized approval; izinsiz silme yok. |

**Technology specialization refs:** Bu sürümde tanımlanmadı; kapsam gerektiğinde genişletilir.

**Checkpoint:** 2.14 tasarım çıktısı toplu onaylandı. Tarihsel sonraki çalışma: 2.15 cross-catalog boundary review ve kapanış.

## 3. Teknoloji uzmanlıkları — .NET aday profili

.NET seçilmiş implementasyon dili/runtime değildir. Bu profil genel yetkinliğin somut teknoloji uygulamasıdır; genel yetkinlik ve specialization ayrı kanıtlanır, biri diğerini otomatik doğrulamaz. Framework/SDK sürümü, platform, bulut, ORM ve test runner seçimi pilot kapsamı ve onaya bağlıdır. Java, Python, TypeScript, mobile, embedded, ML/MLOps gibi profiller ihtiyaca göre aynı parent-ref yöntemiyle eklenebilir; bu katalog bunların kapsamlı uzmanlık listesi değildir.

| ID | Specialization | Parent | Responsibility | Evidence candidate |
|---|---|---|---|---|
| SW-TECH-DOTNET-01 | C# Language & Type System | SW-DEV-01 | C# type safety, generics, nullable reference types ve collection kullanımını problemle eşle. | Compiler/analyzer ve edge-case tests. |
| SW-TECH-DOTNET-02 | C# Asynchrony & Cancellation | SW-DEV-07 | Task, async/await ve CancellationToken ile bounded async işlemleri kur. | Timeout/cancellation tests; blocking wait analizi. |
| SW-TECH-DOTNET-03 | .NET Composition & DI | SW-DEV-09 | Service lifetime ve composition root'u .NET DI ile uygula. | Lifetime mismatch ve scoped resolution testleri. |
| SW-TECH-DOTNET-04 | ASP.NET Core Endpoint Engineering | SW-API-03 | Middleware, routing, request binding ve hata handling ile endpoint geliştir. | HTTP integration tests ve middleware order review. |
| SW-TECH-DOTNET-05 | ASP.NET Core Configuration | SW-SCM-10 | Options/configuration kaynaklarını ortam ayrımı ve secret referanslarıyla yönet. | Config precedence ve invalid configuration tests. |
| SW-TECH-DOTNET-06 | EF Core Mapping & Querying | SW-DATA-04 | Entity mapping, change tracking ve sorgu davranışını EF Core ile uygula. | Gerçekçi provider integration tests; generated SQL review. |
| SW-TECH-DOTNET-07 | EF Core Migrations | SW-DATA-07 | Migration üretimi, dry run ve schema uyumluluğunu EF Core ile yönet. | Migration script ve rehearsal; production approval ayrı. |
| SW-TECH-DOTNET-08 | .NET Test Toolchain | SW-QAT-04 | Uygun .NET test runner ve framework ile reproducible test koşusu tasarla. | Pinned SDK/runner ve test results. |
| SW-TECH-DOTNET-09 | .NET Package & Restore | SW-SCM-04 | NuGet dependency resolution ve lock file davranışını yönet. | Locked restore ve dependency diff. |
| SW-TECH-DOTNET-10 | .NET Build & Publish | SW-SCM-05 | SDK/MSBuild proje ve publish girdilerini sabitle. | Clean build/publish manifest; SDK ve target framework kayıtlı. |
| SW-TECH-DOTNET-11 | .NET Runtime Diagnostics | SW-PERF-06 | Runtime counter, trace ve gerektiğinde dump ile bottleneck'i incele. | Redacted diagnostics ve validated hypothesis. |
| SW-TECH-DOTNET-12 | .NET Service Architecture Application | SW-ARC-04 | .NET proje/assembly ve interface sınırlarını seçilen mimariyle eşle. | Dependency tests, ADR ve interface contracts. |

## 4. Uygulama sınırı

Gereksinim → architecture → code/API/data/UI → product verification → controlled artifact → delivery → reliability → maintenance zinciri kavramsaldır; iteratif feedback mümkündür. Örnek: yeni bir sipariş endpoint’i için REQ business rule, ARC sınır, API contract, DEV uygulama, DATA transaction, SEC authorization, QAT bağımsız kanıt, SCM build identity, DEL gate, INF ortam, REL SLI, PERF load ve MNT değişiklik etkisi üretir. Bir agent bu işi yapacaksa AE required competency, GE risk/permission, HE enforcement, LE bounded execution, EE independent agent evaluation ve AO operation ayrıca uygulanır. UI yoksa UX profili zorunlu değildir; ancak etkin kapsamın güvenlik, doğrulama ve insan onayı gereksinimleri zorunludur.

04 organizasyon/yönetim kataloğu, 05 ortak yetkinlik matrisi, 06–11 tasarım ve 12 Codex gerçekleme bu paketin dışındadır.
