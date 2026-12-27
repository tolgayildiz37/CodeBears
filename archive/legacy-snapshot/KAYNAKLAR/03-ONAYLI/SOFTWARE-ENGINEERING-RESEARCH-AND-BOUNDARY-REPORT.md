# CodeBears — 03 Research, Boundary & Consolidation Report

**Version:** 1.0 · **Date:** 2026-12-14 · **Status:** APPROVED (design)

## 1. Authorization and source preflight (2.0)

Kullanıcı talimatı: “CodeBears 03'e geç ve hepsini tamamla. Bana bir şey sorma. Sadece en son her şeyi yapınca özet geç. 04'e geçme.” Bu, 03 içi tasarım çıktılarını sıralı şekilde tek pakette hazırlama ve ara soru sormama yetkisidir. Henüz görülmemiş tasarım kararlarına nihai kabul varsayılmamıştır (roadmap §2.6, 02'deki toplu RC/kabul örneği). RC hazırlığı sırasında son onaylı iterasyon 1.14.9 idi; nihai kabul aşağıda kaydedildi. 04 başlatılmadı.

Roadmap §5/03, PROJECT-STATUS v0.4, CODEBEARS-02-HANDOFF, AI katalog v1.0, consolidation report, dependency graph, deliverable registry, duplicate/shared analysis arşivleri, mimari ve güvenlik prensipleri referans alındı. Güncel AI YAML, 345 canonical ID, 347 source mapping, 13 disiplin, 21 family, 19 shared contract, 227 source deliverable, P0/P1/P2/P3 174/129/32/10; CB-AP 9, CB-SP 15 doğrulandı. Gelen iki katalog dosyası adında `-v1.0` yoktur, fakat içerik metadata'sı v1.0 APPROVED olduğundan güncel sürüm olarak okundu. 02 handoff ve status'taki versioned adlar bunlara karşılık gelir. 01'in özgün 347 satırlık eski YAML ve uzun baseline Markdown ayrı fiziksel dosya olarak erişilebilir değil; eski hash'ler bu dosyalarla yeniden doğrulanamaz. S01/S02/S06 ve M04/M05 açık kalır; 03 için yeni bir kesin merge veya agent anatomy kararı gerektirmediğinden 03 tasarımını engellemez. Önceki arşivler değiştirilmedi.

## 2. Research register

Kaynaklara erişim 2026-12-13. Kaynaklar alan ve yöntem kapsamını doğrulamak için kullanıldı; competency isimleri, sınırları, kanıt örnekleri ve ID'ler CodeBears için özgün öneridir. Hiçbir standardın bütün maddeleri, ücretli tam metni veya sertifikasyon şartları incelenmiş gibi sunulmaz. Bazı doğrudan sayfa açımları başarısız; arama özeti ile sınırlı inceleme açıkça belirtilmiştir.

| Ref | Kaynak | Tasarımdaki kullanım | İnceleme düzeyi |
|---|---|---|---|
| R01 | [IEEE CS SWEBOK v4.0, knowledge areas](https://www.computer.org/education/bodies-of-knowledge/software-engineering/topics) | Kapsam kontrolü; 18 knowledge area, CodeBears disiplinleri birebir kopyası değil. | arama özeti; doğrudan sayfa açımı başarısız |
| R02 | [SFIA v9 / SWEBOK v4 mapping](https://sfia-online.org/en/tools-and-resources/bodies-of-knowledge/swebok-software-engineering-body-of-knowledge/swebok4-sfia9-the-guide-to-the-software-engineering-body-of-knowledge) | Yetkinlik alanı ve KA karşılaştırması; SFIA seviye modeli aktarılmadı. | sayfa metni |
| R03 | [Microsoft .NET Architecture Guides](https://dotnet.microsoft.com/en-us/learn/dotnet/architecture-guides) | Mimari örnekler; platform seçimi değil. | arama özeti |
| R04 | [OpenAPI Specification 3.1](https://spec.openapis.org/oas/v3.1.html) | HTTP contract tanımı; sürüm seçimi ve uyum iddiası yok. | arama özeti |
| R05 | [W3C WCAG 2 overview](https://www.w3.org/WAI/standards-guidelines/wcag/) | Erişilebilirlik için ölçülebilir kriterler; hedef conformance seviyesi belirlenmedi. | sayfa metni |
| R06 | [NIST SSDF v1.1](https://csrc.nist.gov/Pubs/sp/800/218/Final) | Secure SDLC ve vulnerability mitigation; normatif uyumluluk iddiası değil. | arama özeti; doğrudan sayfa açımı başarısız |
| R07 | [OWASP ASVS](https://owasp.org/projects/asvs/) | Web uygulaması teknik kontrol test kapsamı; ASVS level atanmadı. | arama özeti; doğrudan sayfa açımı başarısız |
| R08 | [OWASP ASVS 5.0.0 downloads](https://asvs.owasp.org/downloads/) | ASVS referans sürümü; madde bazlı uyumluluk analizi değil. | arama özeti |
| R09 | [SLSA v1.2 build track](https://slsa.dev/spec/v1.2/build-track-basics) | Build provenance ve supply-chain sınırı; SLSA level iddiası yok. | arama özeti |
| R10 | [DORA software delivery performance metrics](https://dora.dev/guides/dora-metrics/) | Teslimat akışı ve iyileştirme ölçümü; kişi sıralaması veya sabit eşik yok. | arama özeti |
| R11 | [Google SRE Workbook](https://sre.google/workbook/table-of-contents/) | SLO, monitoring, incident, overload, canary. | içindekiler sayfası |
| R12 | [OpenTelemetry Signals](https://opentelemetry.io/docs/concepts/signals/) | Telemetry sinyalleri; audit evidence ayrı. | arama özeti |
| R13 | [Microsoft C# async](https://learn.microsoft.com/en-us/dotnet/csharp/async) | C# async/await specialization. | arama özeti |
| R14 | [Microsoft ASP.NET Core fundamentals](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/index) | DI, configuration, middleware specialization. | arama özeti |
| R15 | [Microsoft EF Core overview](https://learn.microsoft.com/en-us/ef/core/) | ORM ve persistence specialization. | arama özeti |
| R16 | [Microsoft .NET testing](https://learn.microsoft.com/en-us/dotnet/core/testing/) | Test toolchain specialization. | arama özeti |
| R17 | [Microsoft NuGet PackageReference](https://learn.microsoft.com/en-us/nuget/consume-packages/package-references-in-project-files) | Paket yönetimi ve lock file. | arama özeti |
| R18 | [Microsoft .NET diagnostics](https://learn.microsoft.com/en-us/dotnet/core/diagnostics/) | Runtime diagnostics specialization. | arama özeti |

### SWEBOK kapsam kontrolü

SWEBOK 18 knowledge area bir organizasyon şeması değildir. SFIA/SWEBOK karşılaştırması üzerinden CodeBears kapsamına tematik eşleme aşağıdadır. Bir KA birden çok disipline yayılabilir. SFIA'nın 1–7 sorumluluk seviyeleri CodeBears L1–L5 modeline çevrilmedi; 05'in konusudur.

| KA | 03 karşılığı / sınır |
|---|---|
| Software Requirements | REQ, UX; ürün stratejisi 04 |
| Software Architecture | ARC; güvenlik SEC, altyapı INF |
| Software Design | ARC, DEV, API, UX, DATA |
| Software Construction | DEV, API, UX, DATA, SCM |
| Software Testing | QAT; domain tests DEV/API/DATA/SEC/PERF |
| Software Engineering Operations | DEL, INF, REL |
| Software Maintenance | MNT, DEV, REL |
| Software Configuration Management | SCM, DEL |
| Software Engineering Management | 04 için kapsam referansı; bu aşamada yönetim kataloğu yok |
| Software Engineering Process | Teknik build/test/release DEL/QAT; organizasyonel SDLC policy 04/10 |
| Software Engineering Models and Methods | REQ/ARC/DEV/QAT yöntemleri; formal methods specialization ihtiyaca bağlı |
| Software Quality | QAT, cross-domain quality; kurumsal quality governance 04 |
| Software Security | SEC, INF, DEL, SCM; agent security GE/HE ayrı |
| Software Engineering Professional Practice | Teknik dokümantasyon, review, evidence 03; davranış, etik ve yönetim yetkinlikleri 04/05 |
| Software Engineering Economics | PERF/INF/REL teknik cost/benefit girdileri; yatırım ve bütçe 04 |
| Computing Foundations | DEV algoritma/veri yapısı/concurrency; DATA/ARC/API/PERF uygulamaları |
| Mathematical Foundations | DEV algoritma, QAT/PERF ölçüm ve istatistik; ileri matematik specialization ihtiyaca bağlı |
| Engineering Foundations | ARC trade-off, REQ modelleme, QAT verification, PERF ölçüm; safety-critical ayrı profil gerekebilir |

### Envanter ve ayrıştırma kararları (2.0)

- Bütün software alanlarını tek `Software Development` altında toplamak, kanıt ve sınırları belirsizleştirecekti. API ve UX ayrı tutuldu; farklı contract/acceptance nesneleri var. ARC ile DEV ayrıldı: sistem sınırları ve trade-off vs kod yapımı. DATA, ME/KE'nin yerine geçmez.
- QAT üretici testlerinden ayrılır: kritik ürün sonucu bağımsız doğrulanır, AI competency ve agent certification EE'dedir. SEC uygulama güvenliğine odaklanır; GE/HE agent kontrol düzlemi yetkisini korur.
- SCM, DEL, INF ve REL ayrımı aynı artifact'ın farklı yaşam döngüsü sorumluluğudur (source/build, promotion, environment, operation). PERF ölçüm/analiz, REL sürekli işletim, MNT değişim etkisi ve bakım kapsamıdır. Ortak yöntem adayları 05'te incelenir, ayrı departman zorunlu değildir.
- Genel foundation yetkinlikleri ayrı bir teorik disiplin şişirmesi yerine gözlenebilir domain işlerinde tanımlandı. Documentation MNT/ARC, knowledge authority KE. UI/data/infra/release ve ileri ölçek uzmanlıkları pilot kapsamına göre etkinleşir.
- Özel alanlar (mobile, embedded/real-time, safety-critical, game, ML/model training, advanced analytics, formal verification) bu genel katalogla sınırlı temsil edilir. Talep edilen .NET ayrımı örnek aday profille somutlaştırıldı. Bunlar belirli işlerde ilave specialization, kontrol ve acceptance gerektirir; genel katalog o alanlarda sertifikasyon veya yeterlilik iddiası değildir.

## 3. Cross-catalog analysis (2.15)

`SOFTWARE-ENGINEERING-CROSS-CATALOG-MAPPING.yaml` 14 software discipline interface, 13 AI discipline kapsamı ve 29 hedefli competency-pair relation içerir. F01–F21 yalnız mevcut AI taxonomy'dir; 03 bu referansların kapsamını genişletmez. Candidate shared foundation ile ayrı domain kanıtı ayrıldı. Mapping, tüm AI/SW çiftlerinin exhaustive semantik analizi değildir; 05 ownership/specialization/duplicate review gerekir. Hiçbir onaylı AI ID'si değiştirilmedi, alias eklenmedi, birleştirme yapılmadı.

| Software | AI refs (örnekler değil, bu satırın tüm kayıtlı referansları) | Sınır / karar önerisi |
|---|---|---|
| CB-DISC-SW-001 | PE-01, PE-05, LE-10, OE-05, KE-20 | Ürün gereksinimi / business acceptance REQ; prompt talimatı, agent task planı ve bilgi authority AI sahiplerinde. |
| CB-DISC-SW-002 | HE-01, AE-01, OE-01, TE-01, SE-01, GE-01, AO-01, CE-01, ME-01, KE-01, EE-01 | Genel ürün architecture ve kalite trade-off ARC; AI bileşeninin canonical sözleşme ve control-plane tasarımı kendi AI disiplininde. Ortak yöntem adayı. |
| CB-DISC-SW-003 | PE-09, AE-20, SE-16, HE-11, LE-07 | Ürün kodu, refactoring, debugging DEV; agent/skill debugging ve çalışma sınırları AI. Skill script kod kalitesi DEV referansı kullanabilir; SE package sahibi. |
| CB-DISC-SW-004 | TE-03, TE-04, TE-09, TE-20, TE-21, TE-22, TE-23, TE-24, LE-13, LE-19, OE-11 | Ürün API ve message contract API; agent-facing tool metadata/auth/adapter TE; LE/OE retry/delegation state ayrı. Ürün idempotency kanıtı tool yetkisi değildir. |
| CB-DISC-SW-005 | PE-02, AE-03, PE-07, CE-12 | UI kullanıcı etkileşimi ve accessibility UX; agent persona, talimat ve structured output AI. AI ürün yüzeyi testinde iki kapsam birlikte gerekir. |
| CB-DISC-SW-006 | ME-09, ME-10, ME-18, ME-19, ME-24, KE-05, KE-09, KE-11, KE-13, CE-20, OE-15 | Storage/transactions/migrations DATA; deneyim memory, knowledge authority/retrieval ve workflow state kendi AI sahiplerinde; veri store erişimi agent izin sağlamaz. |
| CB-DISC-SW-007 | EE-02, EE-06, EE-07, EE-12, EE-13, EE-14, EE-20, EE-25, EE-27, HE-12, HE-20, TE-27 | Ürün davranışını QAT doğrular; agent yetkinlik ve sertifika EE/insan; domain testleri girdi, protected gate HE. Ürün testi agent certification değildir. |
| CB-DISC-SW-008 | GE-03, GE-04, GE-10, GE-11, GE-12, GE-13, GE-14, GE-15, GE-16, GE-17, GE-18, GE-24, GE-25, GE-26, GE-27, HE-09, HE-10, HE-19, TE-17, TE-18 | Ürün principal/endpoint security SEC; agent principal/action policy/approval GE, runtime enforcement HE, tool scope TE. Effective permission AND aynen; ortak güvenlik yöntemi ayrı evidence. |
| CB-DISC-SW-009 | PE-12, AE-19, KE-22, TE-30, SE-24, SE-13, GE-24, AO-05, AO-32, HE-07 | Ürün kaynak/build/dependency SCM; AI artifact version ve registry domain sahibinde. Worktree sandbox değildir; immutable provenance tek başına güven/izin değil. |
| CB-DISC-SW-010 | AO-03, AO-04, AO-28, AO-29, HE-12, HE-18, GE-18, EE-27 | Ürün release/promotion DEL; agent deployment AO; protected control plane GE/HE, bağımsız QAT/EE evidence ve insan onayı ayrı. |
| CB-DISC-SW-011 | HE-05, HE-06, HE-07, HE-16, HE-02, AO-06, AO-22, GE-20 | Ürün altyapısı INF; agent sandbox/harness ve capability negotiation HE; agent capacity AO. Altyapı izolasyonu agent security conformance yerine geçmez. |
| CB-DISC-SW-012 | AO-12, AO-13, AO-14, AO-15, AO-16, AO-17, AO-18, AO-19, AO-20, AO-21, AO-30, AO-31, GE-26, HE-15 | Ürün SLO/operasyon REL; agent/model health AO, agent security incident GE. Ortak signal/recovery yöntemi; audit/eval evidence ayrı. |
| CB-DISC-SW-013 | AO-22, AO-23, AO-24, AO-25, EE-23, EE-28, HE-21, LE-22 | Ürün workload ve performance PERF; LLM/agent/token cost AO ve EE. Ortak ölçüm yöntemi, farklı payda/fixture/evidence. |
| CB-DISC-SW-014 | AE-24, SE-27, AO-34, KE-10, KE-21, KE-23, ME-26 | Ürün bakım/evolution ve product documentation MNT; canonical knowledge authority KE; agent/skill evolution kendi domaininde ve yetkili release. |

### Önemli software içi sınırlar

| Alan | Birincil tanım sahibi | Ayrılan iş |
|---|---|---|
| Acceptance | REQ ürün koşulu; QAT bağımsız verification | DEV/API/UX/DATA/SEC/PERF domain kanıtı; business acceptance insan |
| API vs code | API external contract/protocol; DEV implementation foundations | ARC boundary; TE agent-facing tool |
| Auth vs identity | SEC ürün authorization; INF environment identity | GE agent risk/policy, HE enforcement, TE tool scope |
| Data vs reliability | DATA restore correctness ve persistence invariants | REL service recovery; INF underlying redundancy; DEL rollout order |
| Source vs promotion | SCM immutable build identity | DEL promotion of same digest; QAT/SEC protected gates |
| Performance | PERF workload baseline and measurement | DATA query optimization; DEV code optimization; REL monitoring; INF capacity provisioning |
| Documentation | ARC design views, MNT product docs, REL runbooks | KE authoritative ingestion/version/publication; SCM version history |
| Maintenance | MNT lifecycle/impact plan | DEV code fix/refactor; API version contract; SCM version; DEL release; REL incident response |

### Güvenlik ve kabul invariant'ları

- CB-AP-001–009, CB-SP-001–015 aynen geçerli. 03 yeni normatif prensip veya policy engine üretmez. Ürün kodu da agent'ın yazdığı kod da protected branch, test evidence, scope, data classification, action risk ve required approval koşullarını değiştiremez.
- Effective Permission 02 S04 AND yorumu korunur. Ürün authorization ile agent operasyon yetkisi ayrı ayrı gerekli olabilir. İzin test başarısı değildir; test başarısı da izin değildir. Fail-closed; üretici kendi gate'ini değiştiremez veya onaylayamaz. Güvenlik kontrolü eksikse deny/disable; bilinmeyen dış etki doğrulanmadan retry yok.
- R0–R4/DC-0–4 sınıfları mevcut manifesto referansıdır. R4 ve production deployment/migration için yetkili insan onayı; onay artifact/action digest ve kapsam ile bağlı. Secret log/context'e konmaz; sandbox yalnız worktree değil. Security tests yalnız yetkili izole ortam ve sentetik/izinli veriyle. Error budget güvenlikten muafiyet sağlamaz.
- 02 GATE-BASE/TOOL/REVIEW/MULTI/MEM/KNOW/SKILL/PORT/RECOVERY uygulanabilir olduğunda aynen korunur; burada yeni executable gate yazılmadı. QAT product evidence, EE agent competence evidence, AO/REL operational signals ve GE protected audit birbirinin yerine geçmez.

## 4. MVP ve competency model sınırı

P0–P3 yalnız 02 AI tasarımında onaylıdır. 03 software önceliği için pilot iş yükü, ürün türü, risk ve kapsam bilinmediğinden kesin P0–P3 ataması yapılmadı; 05 ve pilot kararlarında bağlanacak. Önerilen minimum yetenek kümesi: yetkili REQ, uygun ARC/DEV ve ürün yüzeyine göre API/UX/DATA, QAT/SEC, SCM ve onaylı delivery evidence. Canlı ortam etkinse DEL/INF/REL ve ilgili recovery; performans gereksinimi varsa PERF, mevcut ürün değişiyorsa MNT kanıtı. Bu öneri her disiplin için ayrı agent veya servis gerektirmez, uygulanabilir zorunlu kontrol ertelenemez. L1–L5, Required/Validated/Certified, proficiency scoring ve agent assignment bu aşamanın dışıdır. .NET profili seçilmiş stack veya her software developer için zorunluluk değildir.

## 5. Iteration ledger and review decisions

Çalışma alt iterasyonları roadmap'in öngördüğü ayrı disiplin tanımları için 2.0–2.15 olarak önerildi; numaralandırma yeni bir proje kararı değildir. Ara onay yerine kullanıcının paket hazırlama talimatı uygulandı. Tüm çıktılar hazırlandı ve 2.0–2.15 toplu olarak onaylandı.

| Iteration | Output | Durum | Açık konu / next |
|---|---|---|---|
| 2.0 | Source preflight, research, candidate inventory | APPROVED (toplu) | 14 disiplin tasarım önerisi; 2.1 |
| 2.1 | Requirements & Domain Engineering (11 genel competency) | APPROVED (toplu) | Domain boundary ve evidence review; 2.2 |
| 2.2 | Software Architecture & Design (12 genel competency) | APPROVED (toplu) | Domain boundary ve evidence review; 2.3 |
| 2.3 | Software Construction & Code Engineering (15 genel competency) | APPROVED (toplu) | Domain boundary ve evidence review; 2.4 |
| 2.4 | Backend & Integration Engineering (13 genel competency) | APPROVED (toplu) | Domain boundary ve evidence review; 2.5 |
| 2.5 | User Experience & Client Engineering (11 genel competency) | APPROVED (toplu) | Domain boundary ve evidence review; 2.6 |
| 2.6 | Data & Persistence Engineering (13 genel competency) | APPROVED (toplu) | Domain boundary ve evidence review; 2.7 |
| 2.7 | Software Quality & Test Engineering (16 genel competency) | APPROVED (toplu) | Domain boundary ve evidence review; 2.8 |
| 2.8 | Application & Software Security Engineering (15 genel competency) | APPROVED (toplu) | Domain boundary ve evidence review; 2.9 |
| 2.9 | Software Configuration & Build Engineering (11 genel competency) | APPROVED (toplu) | Domain boundary ve evidence review; 2.10 |
| 2.10 | Delivery & Release Engineering (12 genel competency) | APPROVED (toplu) | Domain boundary ve evidence review; 2.11 |
| 2.11 | Infrastructure & Platform Engineering (11 genel competency) | APPROVED (toplu) | Domain boundary ve evidence review; 2.12 |
| 2.12 | Software Reliability & Operations Engineering (12 genel competency) | APPROVED (toplu) | Domain boundary ve evidence review; 2.13 |
| 2.13 | Performance & Scalability Engineering (10 genel competency) | APPROVED (toplu) | Domain boundary ve evidence review; 2.14 |
| 2.14 | Software Maintenance & Evolution Engineering (9 genel competency) | APPROVED (toplu) | Domain boundary ve evidence review; 2.15 |
| 2.15 | .NET profile, overlap mapping, source/validation report, handoff | APPROVED (toplu) | Paket nihai kabulü; 04 başlamaz |

Karar önerileri: D03-01 14 disiplin, D03-02 `CB-DISC-SW-###` / `SW-<code>-##` namespace, D03-03 tek primary definition owner, D03-04 teknoloji specialization ref, D03-05 QAT/EE ve SEC/GE/HE sınırları, D03-06 05'e çapraz katalog merge/priority defer. D03-01–06 paket kapsamında toplu olarak onaylandı; 05’e bırakılan kararlar henüz verilmedi. v1.0 freeze ve PROJECT-STATUS v0.6 hazırlandı.

## 6. Açık riskler ve eksikler

| ID | Konu | Etki / çözüm |
|---|---|---|
| SW-R01 | 01 baseline fiziksel dosyaları ayrı yok; S01/S02/S06 miras | İlgili kaynak gelmeden kesin merge/autonomy/anatomy yok. 03 tasarım sınırlarını bloklamıyor. |
| SW-R02 | R01/R06/R07 doğrudan erişim hatası ve bazı kaynaklar özet düzeyinde | Tam standart conformance, clause mapping veya eksiksizlik iddiası yok. Gerektiğinde yetkili metin ve expert review. |
| SW-R03 | Çapraz katalog yakınlıkları, özellikle architecture, testing, authorization, observability, lifecycle | 05 pair-level inceleme ve ortak primary ownership kararı; 02 baseline değişikliği için ayrı onay. |
| SW-R04 | Ürün türü, ölçek, veri sınıfı, regülasyon ve hedef teknoloji bilinmiyor | Özel profil, kabul eşikleri ve gereksinim scope sonraki proje kararlarına bağlı. |
| SW-R05 | Gerçek runtime, güvenlik, benchmark, SLO veya sertifikasyon evidence yok | 11–13 ilgili capability ve bağımsız test; uygulanamayan kontroller fail-closed. |
| SW-R06 | Nihai paket kabulü | CLOSED — 2026-12-14 toplu tasarım onayı; 04 NOT_STARTED, implementasyon NOT_STARTED. |

## 7. Structural validation and provenance

Otomatik kontroller: 14 benzersiz disiplin, 171 benzersiz genel ve 12 specialization ID; tek software definition owner; tüm tech parent, logical dependency, source, AI/family/shared-contract ve pair refs geçerli. YAML ve Markdown yetkinlik ID/ad/sorumluluk/kanıt satırları aynı üretim kaynağından üretildi ve yeniden okundu. Tüm 14 disiplin standart şablon alanlarına sahip. AI ID namespace ile kesişim yok. Kaynak dosyalar değiştirilmedi. Sonuçlar `SOFTWARE-ENGINEERING-VALIDATION.md` dosyasında. Bu yalnız yapısal doğrulama ve tasarım içi tutarlılık kontrolüdür, bağımsız uzman onayı veya çalışan yazılım testi değildir.

### Başlangıç fiziksel kaynak hash'leri (SHA-256)

- `AI-ENGINEERING-COMPETENCY-CATALOG.yaml`: `f1ee47dec5d038dbfbe05eae8a1211b3e10fa4729fd3d7a47fa6dd0094299a40`
- `AI-ENGINEERING-CONSOLIDATION-REPORT.md`: `609bb266e8978a11aaa5975d9831faefacf957ec63061f276a36aca99af16b59`
- `AI-ENGINEERING-DELIVERABLE-REGISTRY.yaml`: `f83d8efa67b3aba78e3d1e2980bbe19fbb78fdce0e8b0d217370352e104ca954`
- `AI-ENGINEERING-DEPENDENCY-GRAPH.yaml`: `508bbfbcd45ac16315ed2853f0c1041f9f58707cb31c31e7e8e4730e22077c49`
- `AI-ENGINEERING-DISCIPLINE-CATALOG.md`: `42e257d264f1531f68d4976c90eff62f5003473e7693885a067b32f73f59d4e5`
- `AI-ENGINEERING-DUPLICATE-ANALYSIS.md`: `7e9a25d6ff6b1f18ee05e57c0bbaea750752d23bd1071583931c7e0df9041844`
- `AI-ENGINEERING-SHARED-COMPETENCY-EXTRACTION.md`: `e3e325222d7238b56fc1b25cc279d3ec616f18a9dc9b9ef547aad6fd5bdd5ee7`
- `ARCHITECTURAL-PRINCIPLES.md`: `5f3c474ea9c376b325ef82cd618682525e3c0af447f950b482c8601b15f786ed`
- `CODEBEARS-02-HANDOFF.md`: `c95d00f046d348db8e1b36967cc0d887908f197f0bd520949f76b28909f27e45`
- `CONSOLIDATION-PLAN.md`: `003d386b050bab3ac7f077ce46f92e192593db982426056ebabcf6d9500a8140`
- `PROJECT-ROADMAP-AND-CHAT-PROMPTS.md`: `6df165b21cef55e6de00a84b33c382785202c895a256e8f4273d4ff354d2aab6`
- `PROJECT-STATUS.md`: `9029c459450363e9ae84b292d4be02b96c05f5fadd5475a7e55fa3a31a8294dd`
- `README.md`: `22948599f8496a0c4478c2621408019da4a4d45e9fc1fbdd8a737fc40ad1b3ef`
- `SECURITY-MANIFESTO.md`: `dc3bd4012bfc34272b4c861a3568e6d0c4afd3c2d484a0fa7aaf1006126b7ccf`

## 8. Nihai onay ve freeze

03 sohbeti, 2026-12-14: “03ü onaylıyorum ama bu chatte 04'e geçme”

2.0–2.15 ve D03-01–06 toplu tasarım kabulü. RC içeriğinin teknik tanımları, ID, sorumluluk, evidence adayları ve ilişkileri korunmuştur; yalnız onay, sürüm ve checkpoint metadata’sı güncellendi. 05 ortak sahiplik/merge/priority kararları, .NET stack seçimi, SW-R01–05 ve gerçek doğrulama açık. 04 bu sohbet içinde başlatılmayacak.
