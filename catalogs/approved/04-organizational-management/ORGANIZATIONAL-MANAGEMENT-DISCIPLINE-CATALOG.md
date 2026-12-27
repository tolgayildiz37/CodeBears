# CodeBears — Organizational & Management Discipline Catalog

**Doküman:** CB-CAT-OM-DISC · **Sürüm:** 1.0 · **Tarih:** 2026-12-14 · **Durum:** APPROVED (tasarım)

**Onay:** 04 sohbeti, 2026-12-14: “onaylıyorum. 05'e geçme”

## 1. Amaç, otorite ve envanter

14 disiplin ve 119 yönetim yetkinliği. Disiplin bir rol, departman, personel veya yetki değildir. Bu katalog disiplin sınırı, yöntem ve kalite kriteri için; eşlik eden YAML yetkinlik ID ve tanımı için onaylı SSOT; cross-catalog mapping ilişki için onaylı SSOT. Onaylı CB-AP, CB-SP, AI/SW katalogları aynen korunur. Katalog bir organizasyon şeması, süreç implementasyonu, izin matrisi, hukuki görüş veya sertifikasyon değildir.

Kritik kararlar ve politikalar yetkili insanın kontrolünde; öneri, bağımsız doğrulama, onay, execution ve denetim farklı sorumluluklardır. Ölçüm hedefleri, personel sayısı, eşikler ve stack belirlenmedi. Yöntemler ve çıktılar örnek adaydır; metrikler gerçek ölçüm değildir.

| ID | Code | Discipline | Competency |
|---|---|---|---:|
| CB-DISC-OM-001 | STR | Strategy & Portfolio Management | 8 |
| CB-DISC-OM-002 | GOV | Governance, Decision & Accountability | 10 |
| CB-DISC-OM-003 | AIG | AI Governance & Responsible AI Management | 10 |
| CB-DISC-OM-004 | PRD | Product & Value Management | 8 |
| CB-DISC-OM-005 | PMG | Project & Program Management | 9 |
| CB-DISC-OM-006 | RES | Resource, Workforce & Competency Planning | 8 |
| CB-DISC-OM-007 | FIN | Financial, Budget & Value Management | 8 |
| CB-DISC-OM-008 | RSK | Enterprise Risk, Resilience & Continuity Management | 9 |
| CB-DISC-OM-009 | CMP | Compliance, Information & Supplier Governance | 9 |
| CB-DISC-OM-010 | QMG | Quality Management & Acceptance Governance | 8 |
| CB-DISC-OM-011 | PIM | Process Management & Continuous Improvement | 8 |
| CB-DISC-OM-012 | OCM | Organizational Capability, Leadership & Change Management | 8 |
| CB-DISC-OM-013 | STM | Stakeholder, Communication & Service Relationship Management | 8 |
| CB-DISC-OM-014 | AAS | Independent Assurance & Audit Management | 8 |
| **Toplam** | | **14** | **119** |

## 2. Standart disiplin tanımları

### 3.1 CB-DISC-OM-001 — Strategy & Portfolio Management

**Durum:** APPROVED (toplu tasarım kabulü).

**Purpose:** Misyonu ölçülebilir hedeflere, yatırım seçeneklerine ve portföy karar önerilerine dönüştürür.

**Scope & responsibilities:** Aşağıdaki competency tanımları ve aday deliverable kapsamı; yetki ataması değil.

**Out of scope:** Ürün backlog PRD; proje planı PMG; bütçe tahsisi FIN; bağlayıcı strateji kararı yetkili insan.

**Methods & tools (aday):** Scenario planning; strategy map; weighted options; portfolio review.

**Deliverables (aday):** Stratejik hedef kaydı; portföy seçenekleri; fayda planı.

**Quality criteria (aday):** Hedefe bağlı girişim oranı; doğrulanmış fayda; karar gerekçesi kapsaması. Ölçüm hedefi ve paydası uygulama bağlamında belirlenir.

**Dependencies:** CB-DISC-OM-002, CB-DISC-OM-007, CB-DISC-OM-004, CB-DISC-OM-008, CB-DISC-OM-005; logical collaboration, permission veya deployment order değil.

**Anti-patterns:** Sahte kesin ROI; her projeyi öncelikli ilan etme; maliyet uğruna güvenlik.

**AI/SW boundary:** Teknik model/stack kıyasını AI/SW üretir; yatırım ve stratejik tercih önerisi STR; insan kabulü ayrıdır.

**Source refs:** OM-SRC-01, OM-SRC-02, OM-SRC-03.

| Competency ID | Name | Responsibility | Evidence candidate |
|---|---|---|---|
| OM-STR-01 | Mission & Outcome Framing | Misyonu hedeflenen sonuç, kapsam ve başarı koşuluna bağla. | Hedef ağacı ve ölçüm kaynakları. |
| OM-STR-02 | Strategic Scenario Analysis | Pazar, talep, kapasite ve risk varsayımlarını karşılaştır; belirsizliği göster. | Alternatif senaryolar, duyarlılık tablosu. |
| OM-STR-03 | Strategic Technology Alignment | Teknoloji seçeneklerini iş hedefi, taşınabilirlik ve risk kısıtlarına göre değerlendir. | Teknik inceleme referanslı stratejik seçenek dosyası. |
| OM-STR-04 | Portfolio Prioritization | Girişimleri fayda, bağımlılık, risk ve kaynak kısıtlarına göre sıralama önerisi üret. | Gerekçeli portföy sıralaması ve çatışmalar. |
| OM-STR-05 | Investment Case Development | Yatırımın alternatiflerini, beklenen faydasını ve vazgeçme maliyetini modelle. | Business case ve varsayım kaydı; finans doğrulaması. |
| OM-STR-06 | Benefits Realization Planning | Beklenen iş faydası için başlangıç değeri, ölçüm sahibi ve izleme periyodu öner. | Benefit register; ölçülmemiş fayda ayrı işaretli. |
| OM-STR-07 | Portfolio Review & Rebalancing | Sonuç ve risk değişiminde devam, durdurma veya yeniden öncelik öner. | Portföy review; alternatif kapasite etkileri. |
| OM-STR-08 | Strategic Performance Review | Organizasyonel hedef gerçekleşmesini kanıtla karşılaştır ve sapma nedenlerini incele. | Hedef/gerçekleşen raporu; karar talebi. |

**Checkpoint:** Tanımlar 04 paketinin toplu kullanıcı onayıyla kabul edildi.

### 3.2 CB-DISC-OM-002 — Governance, Decision & Accountability

**Durum:** APPROVED (toplu tasarım kabulü).

**Purpose:** Kurumsal karar haklarını, hesap verebilirliği, politika yaşam döngüsünü ve insan denetimini tasarlar.

**Scope & responsibilities:** Aşağıdaki competency tanımları ve aday deliverable kapsamı; yetki ataması değil.

**Out of scope:** Teknik policy-as-code GE; enforcement HE; gerçek rol ataması 07; bağımsız assurance AAS.

**Methods & tools (aday):** Decision register; decision-rights matrix; segregation-of-duties analysis.

**Deliverables (aday):** Governance charter taslağı; karar ve politika referansları; escalation rules.

**Quality criteria (aday):** Yetki referanslı karar oranı; çıkar çatışması tespiti; onaysız geçiş sayısı. Ölçüm hedefi ve paydası uygulama bağlamında belirlenir.

**Dependencies:** CB-DISC-OM-001, CB-DISC-OM-003, CB-DISC-OM-008, CB-DISC-OM-009, CB-DISC-OM-014; logical collaboration, permission veya deployment order değil.

**Anti-patterns:** Unvanı izin sayma; self-approval; geriye dönük onayla bypass; politika kopyalama.

**AI/SW boundary:** GOV normatif karar mekanizmasını tanımlar; GE kontrol sözleşmesi, HE/DEL teknik gate, insan nihai yetki.

**Source refs:** OM-SRC-01, OM-SRC-02, OM-SRC-04.

| Competency ID | Name | Responsibility | Evidence candidate |
|---|---|---|---|
| OM-GOV-01 | Governance Charter Design | Kurumsal amaç, karar kapsamı ve insanın saklı yetkilerini tanımlayan charter öner. | Charter taslağı ve CB-SP/CB-AP referansları. |
| OM-GOV-02 | Decision Rights Modeling | Karar türü, öneren, bağımsız inceleyen, yetkili karar verici ve yürütücüyü sınıflandır. | Karar hakkı matrisi taslağı; gerçek atama yok. |
| OM-GOV-03 | Accountability & Duty Separation | Çıktı sahipliği, hesap verme ve çıkar çatışması ayrımını modelle. | Uyumsuz sorumluluk kombinasyonları listesi. |
| OM-GOV-04 | Policy Lifecycle Governance | Politika öneri, inceleme, yetkili kabul, versioning, yayın ve geri çekme şartlarını modelle. | Policy lifecycle ve onaylı kaynak bağlantıları. |
| OM-GOV-05 | Decision Evidence & Traceability | Kararın seçenek, gerekçe, kapsam, karar sahibi ve artifact sürümünü izlenebilir kaydet. | Decision record; onay kanıtı veya pending durumu. |
| OM-GOV-06 | Delegated Decision Boundaries | Delegasyon kapsamı ve devredilemeyen yetkileri öner; yetki artışını yasaklayan sınırı koru. | Yetki sınırı ve reddedilen delegasyon örnekleri. |
| OM-GOV-07 | Human Approval Governance | İnsan onayının zorunlu olduğu kararları mevcut manifestoya bağla; eksik kanıtta ilerlememe şartını belirt. | Onay gereksinim kaydı; digest/scope referansları. |
| OM-GOV-08 | Exception & Conflict Governance | İstisna talebinin kapsam, süre, gerekçe ve incelemesini yönet; normatif kontrol bypass edilemez. | Reddedilen ve yetkili incelemeye giden talepler. |
| OM-GOV-09 | Governance Escalation & Stop Oversight | Yetki belirsizliği ve kritik sapmada escalation/durdurma karar yolunu tanımla; restart için doğrulama iste. | Escalation ve stop/recovery yetki taslağı. |
| OM-GOV-10 | Governance Review | Karar ve politika uygulama kanıtlarını incele; iyileştirme önerisini yetkili insana ilet. | Governance review kaydı; bağımsız bulgu referansları. |

**Checkpoint:** Tanımlar 04 paketinin toplu kullanıcı onayıyla kabul edildi.

### 3.3 CB-DISC-OM-003 — AI Governance & Responsible AI Management

**Durum:** APPROVED (toplu tasarım kabulü).

**Purpose:** AI kullanım amaçlarını, yaşam döngüsü gözetimini ve sorumlu kullanım beklentilerini kurumsal düzeyde yönetir.

**Scope & responsibilities:** Aşağıdaki competency tanımları ve aday deliverable kapsamı; yetki ataması değil.

**Out of scope:** Agent tanımı AE; teknik güvenlik GE/HE; eval EE; model deployment AO; hukuk görüşü uzmanı.

**Methods & tools (aday):** AI use-case inventory; impact assessment; lifecycle review; oversight plan.

**Deliverables (aday):** AI kullanım kaydı; etki değerlendirmesi; go/no-go önerisi; oversight plan.

**Quality criteria (aday):** Kapsamı belirli AI kullanım oranı; açık risk/etki; inceleme gecikmesi. Ölçüm hedefi ve paydası uygulama bağlamında belirlenir.

**Dependencies:** CB-DISC-OM-002, CB-DISC-OM-008, CB-DISC-OM-009, CB-DISC-OM-010, CB-DISC-OM-014, CB-DISC-OM-004; logical collaboration, permission veya deployment order değil.

**Anti-patterns:** LLM kendi onayını verir; model benchmark tek başına deployment izni; AI çıktısını doğrulanmış gerçek sayma.

**AI/SW boundary:** AIG AI kullanım amacını ve gözetim gereksinimini önerir; GE teknik risk/control, HE enforcement, EE bağımsız kanıt, AO işletim; onay insan.

**Source refs:** OM-SRC-05, OM-SRC-06, OM-SRC-07, OM-SRC-08.

| Competency ID | Name | Responsibility | Evidence candidate |
|---|---|---|---|
| OM-AIG-01 | AI Use-case Inventory & Purpose | AI kullanımının sahibi, amaç, bağlam, kullanıcı, veri ve yasak kullanım sınırını kayıt altına almayı tasarla. | Use-case register; izinli ve kapsam dışı örnekler. |
| OM-AIG-02 | AI Impact Assessment | AI kullanımının insanlar, kurum ve çevre üzerindeki öngörülebilir etkilerini ve bilinmeyenleri değerlendir. | Etki kaydı; etkilenen paydaş ve azaltım önerileri. |
| OM-AIG-03 | Responsible AI Requirements | Şeffaflık, insan müdahalesi, adalet, mahremiyet ve uygunluk beklentilerini bağlama göre tanımla. | Gereksinim ve test girdisi; uygulanabilirlik açıklaması. |
| OM-AIG-04 | AI Risk Oversight | AI'ye özgü riskleri RSK ortak kaydına bağla, teknik risk kanıtı talep et, artan riski escalate et. | AI risk görünümü ve GE/EE kanıt bağlantıları. |
| OM-AIG-05 | AI Lifecycle Review Criteria | AI kullanımının tasarım, deployment, değişiklik ve emeklilik review gereksinimlerini tanımla. | Lifecycle review checklist; mevcut activation gate referansları. |
| OM-AIG-06 | AI Deployment Eligibility Review | Model/harness/config ve amaç için zorunlu bağımsız kanıtları, veri koşullarını ve açık riskleri kontrol ederek karar öner. | Go/no-go paketi; eksik capability halinde deny gerekçesi. |
| OM-AIG-07 | AI Human Oversight Planning | İnsan incelemesi, müdahale, itiraz ve acil durdurma sorumluluk koşullarını planla. | Oversight senaryoları; GE/HE ve GOV sınırları. |
| OM-AIG-08 | AI Third-party Governance | Model ve AI sağlayıcısı kullanım koşulları, veri sınırı, lisans, değişiklik ve çıkış riskini CMP ile incele. | AI vendor risk ve onay dosyası; otomatik fallback yok. |
| OM-AIG-09 | AI Accountability & Disclosure | AI kullanımının açıklanması ve etkilenen paydaşların bildirim/itiraz gereksinimlerini tanımla. | Disclosure ve itiraz süreci taslağı; gizli veri yok. |
| OM-AIG-10 | AI Governance Monitoring & Retirement | Davranış, model/config değişimi ve risk sinyalleriyle yeniden inceleme veya durdurma öner. | Review tetikleyicileri ve retirement gerekçesi. |

**Checkpoint:** Tanımlar 04 paketinin toplu kullanıcı onayıyla kabul edildi.

### 3.4 CB-DISC-OM-004 — Product & Value Management

**Durum:** APPROVED (toplu tasarım kabulü).

**Purpose:** Kullanıcı ve iş ihtiyaçlarını ürün hedefi, öncelik ve iş kabulü önerilerine dönüştürür.

**Scope & responsibilities:** Aşağıdaki competency tanımları ve aday deliverable kapsamı; yetki ataması değil.

**Out of scope:** Teknik requirement REQ; UX tasarım/araştırma UX; proje teslimat planı PMG; portföy stratejisi STR.

**Methods & tools (aday):** Discovery; value hypothesis; outcome roadmap; backlog prioritization.

**Deliverables (aday):** Product brief; value roadmap; backlog; business acceptance pack.

**Quality criteria (aday):** Hedefe bağlı backlog; doğrulanmış kullanıcı değeri; kabul izlenebilirliği. Ölçüm hedefi ve paydası uygulama bağlamında belirlenir.

**Dependencies:** CB-DISC-OM-001, CB-DISC-OM-013, CB-DISC-OM-005, CB-DISC-OM-010, CB-DISC-OM-007; logical collaboration, permission veya deployment order değil.

**Anti-patterns:** Feature factory; kullanıcı verisi olmadan değer iddiası; test geçişini iş kabulü sayma.

**AI/SW boundary:** PRD ne/neden/öncelik ve iş kabulü girdisi; REQ sistem sözleşmesi; QAT/EE bağımsız teknik kanıt; insan kabulü.

**Source refs:** OM-SRC-02, OM-SRC-09, OM-SRC-10.

| Competency ID | Name | Responsibility | Evidence candidate |
|---|---|---|---|
| OM-PRD-01 | Product Discovery & Problem Framing | Kullanıcı problemi, hedef segment ve başarı varsayımını araştırma kanıtıyla tanımla. | Problem statement ve doğrulanmamış hipotezler. |
| OM-PRD-02 | Product Vision & Outcome Roadmap | Ürün vizyonunu hedef sonuçlar, kilometre taşları ve koşullarla ilişkilendir. | Outcome roadmap ve bağımlılıklar. |
| OM-PRD-03 | Value Hypothesis & Experiment Planning | Değer varsayımını doğrulanabilir hipotez ve güvenli deney planına dönüştür. | Deney taslağı, ölçüm yöntemi ve risk sınırlaması. |
| OM-PRD-04 | Product Backlog Stewardship | İhtiyaç kalemlerini öncelik, kaynak, sonuç ve kabul bağlantılarıyla düzenle. | Sürümlü backlog ve gerekçe kaydı. |
| OM-PRD-05 | Product Scope Prioritization | Ürün kapsamı seçeneklerini değer, feasibility, risk ve maliyet girdileriyle kıyasla. | Öncelik önerisi ve kapsam dışı liste. |
| OM-PRD-06 | Business Acceptance Planning | İş kabulü için beklenti, paydaş ve gerekli teknik kanıtı önceden belirle. | Business acceptance checklist; yetkili insan kararı bekler. |
| OM-PRD-07 | Product Outcome Measurement | Kullanım, memnuniyet ve iş sonucunu tanımlı ölçüm bağlamında değerlendir. | Ürün outcome raporu; ölçüm sınırlamaları. |
| OM-PRD-08 | Product Lifecycle & Launch Readiness | Lansman, bakım ve ürün sonlandırma kararlarına müşteri etkisi ve teknik hazırlık girdisi hazırla. | Launch/retirement decision pack; release yetkisi değil. |

**Checkpoint:** Tanımlar 04 paketinin toplu kullanıcı onayıyla kabul edildi.

### 3.5 CB-DISC-OM-005 — Project & Program Management

**Durum:** APPROVED (toplu tasarım kabulü).

**Purpose:** Onaylı girişimin kapsam, zaman, maliyet, bağımlılık ve teslimat planını yönetir.

**Scope & responsibilities:** Aşağıdaki competency tanımları ve aday deliverable kapsamı; yetki ataması değil.

**Out of scope:** Portföy seçimi STR; ürün backlog PRD; agent DAG ve routing OE; CI/release DEL.

**Methods & tools (aday):** WBS; rolling-wave planning; critical path; change control.

**Deliverables (aday):** Project charter taslağı; plan; dependency/issue log; closure pack.

**Quality criteria (aday):** Plan sapması; risk ve engel görünürlüğü; kanıtlı milestone kabulü. Ölçüm hedefi ve paydası uygulama bağlamında belirlenir.

**Dependencies:** CB-DISC-OM-001, CB-DISC-OM-004, CB-DISC-OM-006, CB-DISC-OM-007, CB-DISC-OM-008, CB-DISC-OM-013; logical collaboration, permission veya deployment order değil.

**Anti-patterns:** Planı gerçek başarı sayma; zaman baskısıyla gate atlama; OE task ownership'i tek taraflı değiştirme.

**AI/SW boundary:** PMG girişim kapsamı ve takvimi; LE/OE yürütme state/DAG; teknik teslimat ve doğrulama AI/SW.

**Source refs:** OM-SRC-02, OM-SRC-03, OM-SRC-10.

| Competency ID | Name | Responsibility | Evidence candidate |
|---|---|---|---|
| OM-PMG-01 | Project Initiation & Scope Baseline | Girişim hedefi, kapsam, teslimat, kısıt ve kabul otoritesi için başlangıç dosyası hazırla. | Project charter ve scope baseline önerisi. |
| OM-PMG-02 | Work Breakdown & Milestone Planning | Teslimatları yönetilebilir iş paketlerine ve kabul edilebilir kilometre taşlarına ayır. | WBS; milestone bağımlılığı ve kabul referansı. |
| OM-PMG-03 | Schedule & Dependency Planning | Süre tahmini, kritik bağımlılık, kapasite ve gecikme etkilerini modelle. | Takvim senaryoları; belirsizlik aralığı. |
| OM-PMG-04 | Project Cost & Effort Tracking | Planlanan/gerçekleşen maliyet ve eforu FIN kaynaklarıyla izleyip sapmayı raporla. | Variance report; bütçe değişikliği talebi. |
| OM-PMG-05 | Project Issue & Blocker Management | Engelleri etki, sahip, çözüm tarihi ve escalation koşuluyla takip et. | Issue log; kapatma kanıtı. |
| OM-PMG-06 | Project Change Control | Kapsam, tarih veya maliyet değişikliklerini etki ve yetkili karar referansıyla izle. | Change request ve etki analizi. |
| OM-PMG-07 | Program Dependency Coordination | Birden fazla ilişkili projenin teslimat ve karar bağımlılıklarını koordine et. | Program dependency map; çakışma önerileri. |
| OM-PMG-08 | Delivery Status & Forecasting | Kanıta dayalı ilerleme, tahmini tamamlanma ve belirsizliği raporla. | Status report; tamamlanan ve pending işler ayrı. |
| OM-PMG-09 | Project Closure & Handoff | Teslimat, kalan yükümlülük, kabul ve öğrenim kanıtını kapanış için derle. | Closure dossier; yetkili kapanış ve handoff kaydı. |

**Checkpoint:** Tanımlar 04 paketinin toplu kullanıcı onayıyla kabul edildi.

### 3.6 CB-DISC-OM-006 — Resource, Workforce & Competency Planning

**Durum:** APPROVED (toplu tasarım kabulü).

**Purpose:** İş hedefi için insan/sanal kapasite ve yetkinlik ihtiyacını planlar; doğrulanmış profil ile açık ihtiyacı ayırır.

**Scope & responsibilities:** Aşağıdaki competency tanımları ve aday deliverable kapsamı; yetki ataması değil.

**Out of scope:** 05 framework ve rubric; AE agent profili; EE validation/certification; OE runtime allocation; 06–08 gerçek organizasyon/rol/personel.

**Methods & tools (aday):** Demand forecasting; skill gap analysis; capacity scenarios.

**Deliverables (aday):** Capacity plan; competency demand; resourcing options; development plan.

**Quality criteria (aday):** Yetkinlik açığı; plan/kullanım farkı; görev öncesi kanıt kapsaması. Ölçüm hedefi ve paydası uygulama bağlamında belirlenir.

**Dependencies:** CB-DISC-OM-005, CB-DISC-OM-001, CB-DISC-OM-007, CB-DISC-OM-002, CB-DISC-OM-003, CB-DISC-OM-012; logical collaboration, permission veya deployment order değil.

**Anti-patterns:** Katalog yetkinliğini kişide var sayma; sayısal headcount uydurma; yetkisiz yeniden atama.

**AI/SW boundary:** RES planlama ihtiyacını belirler; AE profil, EE kanıt, OE assignment ve HE limit; gerçek atamalar 06–08.

**Source refs:** OM-SRC-02, OM-SRC-11, OM-SRC-12.

| Competency ID | Name | Responsibility | Evidence candidate |
|---|---|---|---|
| OM-RES-01 | Demand & Capacity Forecasting | İş hacmi ve kısıtlardan ihtiyaç duyulan kapasite senaryolarını çıkar. | Demand/supply planı; varsayım ve belirsizlik. |
| OM-RES-02 | Competency Demand Analysis | İş paketlerini mevcut katalog ID'lerine bağlayıp gerekli yetkinlik ihtiyacını öner. | Requirement-to-competency listesi; 05 rubric bekler. |
| OM-RES-03 | Verified Capability Gap Analysis | İstenen kapasiteyi doğrulanmış yetkinlik kanıtı ile karşılaştır; belirsiz olanı açık göster. | Gap report; unvalidated/certified ayrımı. |
| OM-RES-04 | Resource Allocation Planning | Proje seviyesinde kapasite tahsis seçeneklerini yetki, bütçe ve çıkar çatışmasıyla değerlendir. | Allocation options; runtime task ataması değil. |
| OM-RES-05 | Workload & Bottleneck Analysis | Eşzamanlı talep, darboğaz ve bağımsız inceleme kapasitesini değerlendir. | Bottleneck raporu ve alternatif tahsis. |
| OM-RES-06 | Competency Development Planning | Yetkinlik açığı için öğrenme, deneme, bağımsız değerlendirme ve revalidation planı öner. | Development plan; sertifika verilmez. |
| OM-RES-07 | Continuity & Backup Capacity Planning | Kritik yetkinlik veya insan onayındaki tekil bağımlılıkları ve yedek kapasiteyi planla. | Coverage/backup planı; onay devri değil. |
| OM-RES-08 | Resourcing Decision Support | İnsan, mevcut agent, yeni yetkinlik veya dış kaynak seçeneklerini maliyet/risk/evidence ile kıyasla. | Resourcing decision pack; personel sayısı kararı yok. |

**Checkpoint:** Tanımlar 04 paketinin toplu kullanıcı onayıyla kabul edildi.

### 3.7 CB-DISC-OM-007 — Financial, Budget & Value Management

**Durum:** APPROVED (toplu tasarım kabulü).

**Purpose:** Finansal kaynak ihtiyacı, bütçe ve teknoloji ekonomisi kararlarına izlenebilir girdi sağlar.

**Scope & responsibilities:** Aşağıdaki competency tanımları ve aday deliverable kapsamı; yetki ataması değil.

**Out of scope:** Muhasebe/vergi uzman kararı; agent token telemetry AO; teknik quota HE/INF; gerçek harcama yetkisi insan.

**Methods & tools (aday):** Budget baseline; TCO; scenario forecast; variance analysis; unit economics.

**Deliverables (aday):** Bütçe taslağı; cost model; tahmin; harcama inceleme dosyası.

**Quality criteria (aday):** Tahmin sapması; maliyet kapsamı; doğrulanmış birim maliyet; bütçe aşımı sinyali. Ölçüm hedefi ve paydası uygulama bağlamında belirlenir.

**Dependencies:** CB-DISC-OM-001, CB-DISC-OM-005, CB-DISC-OM-006, CB-DISC-OM-009, CB-DISC-OM-002; logical collaboration, permission veya deployment order değil.

**Anti-patterns:** Sahte fiyat/ROI; güvenlik kontrolünü maliyetle takas; bütçe iznini tool izni sayma.

**AI/SW boundary:** FIN bütçe politikası ve iş finansı; AO kullanım/maliyet ölçümü, HE limit, OE dağıtım, SW altyapı maliyet kanıtı.

**Source refs:** OM-SRC-02, OM-SRC-03, OM-SRC-13.

| Competency ID | Name | Responsibility | Evidence candidate |
|---|---|---|---|
| OM-FIN-01 | Financial Baseline & Budget Planning | Kapsam ve maliyet sürücülerinden bütçe senaryosu hazırla; kaynak tarihini belirt. | Versiyonlu bütçe önerisi; finansman yetkisi yok. |
| OM-FIN-02 | Total Cost of Ownership Analysis | Geliştirme, kullanım, işletim, güvenlik, geçiş ve bakım maliyetlerini karşılaştır. | TCO tablosu ve kapsam/varsayımlar. |
| OM-FIN-03 | Cost Forecasting | Tüketim, fiyat ve iş hacmi varsayımlarıyla maliyet tahmini üret. | Forecast senaryoları; ölçüm ve tahmin ayrı. |
| OM-FIN-04 | Cost Allocation Policy Design | Ortak maliyetlerin proje/ürüne atfedilme ilkelerini ve payda yöntemini öner. | Allocation rule taslağı; AO ölçüm kaynağı. |
| OM-FIN-05 | Unit Economics & Value Analysis | Doğrulanmış başarılı iş başına maliyet ve faydayı karşılaştır; başarısızlıkları gizleme. | Birim maliyet raporu; kalite/güvenlik filtreleri. |
| OM-FIN-06 | Budget Variance & Spend Review | Gerçekleşen harcamayı onaylı bütçe ve forecast ile karşılaştır; sapmayı escalate et. | Variance kaydı ve düzeltme önerisi. |
| OM-FIN-07 | Financial Approval & Limits Planning | Harcama limit ve onay gereksinimini GOV ile tasarla; teknik enforcement doğrulamasını iste. | Bütçe limit/onay sözleşmesi önerisi. |
| OM-FIN-08 | Investment & Cost Optimization Review | Tasarruf ve yatırım seçeneklerini iş değeri, risk ve doğrulanabilir kanıtla incele. | Trade-off kararı önerisi; zorunlu kontroller korunur. |

**Checkpoint:** Tanımlar 04 paketinin toplu kullanıcı onayıyla kabul edildi.

### 3.8 CB-DISC-OM-008 — Enterprise Risk, Resilience & Continuity Management

**Durum:** APPROVED (toplu tasarım kabulü).

**Purpose:** Kurumsal riskleri ve iş sürekliliği ihtiyaçlarını tanımlar; teknik riskleri ortak iş etkisiyle ilişkilendirir.

**Scope & responsibilities:** Aşağıdaki competency tanımları ve aday deliverable kapsamı; yetki ataması değil.

**Out of scope:** R0–R4 action risk GE; uygulama threat SEC; teknik incident/DR AO/REL; AI impact AIG.

**Methods & tools (aday):** Risk register; business impact analysis; scenario exercise; treatment tracking.

**Deliverables (aday):** Risk register; treatment plan; continuity requirements; escalation pack.

**Quality criteria (aday):** Açık risk yaşı; treatment gecikmesi; süreklilik kanıt kapsaması. Ölçüm hedefi ve paydası uygulama bağlamında belirlenir.

**Dependencies:** CB-DISC-OM-002, CB-DISC-OM-003, CB-DISC-OM-009, CB-DISC-OM-007, CB-DISC-OM-005, CB-DISC-OM-014; logical collaboration, permission veya deployment order değil.

**Anti-patterns:** Risk kabulünü gate bypass sayma; ordinal risk puanını gerçek olasılık sayma; test edilmemiş DR garantisi.

**AI/SW boundary:** RSK iş riski/tolerans önerisi ve continuity hedefi; GE/SEC teknik risk, AO/REL kurtarma, insan residual risk kabulü.

**Source refs:** OM-SRC-04, OM-SRC-05, OM-SRC-14, OM-SRC-15.

| Competency ID | Name | Responsibility | Evidence candidate |
|---|---|---|---|
| OM-RSK-01 | Enterprise Risk Identification | Stratejik, mali, operasyonel, güvenlik ve dış bağımlılık risklerini ortak kayda al. | Risk register; olay/neden/etki ve kaynak. |
| OM-RSK-02 | Risk Analysis & Prioritization | Riskleri etki, olasılık belirsizliği, zaman ve mevcut kontrol bağlamıyla değerlendir. | Gerekçeli risk sıralaması; R0–R4 yeniden tanımlanmaz. |
| OM-RSK-03 | Risk Appetite & Tolerance Proposal | İş hedefleriyle uyumlu risk tolerans önerileri hazırla; zorunlu kontrolleri hariç tut. | Tolerans önerisi; insan kararı bekler. |
| OM-RSK-04 | Risk Treatment Planning | Kaçınma, azaltma, transfer veya kabul adayını maliyet ve etkinlik kanıtıyla planla. | Treatment plan; kontrol ve sorumlu referansları. |
| OM-RSK-05 | Residual Risk Decision Support | Kontrol sonrası kalan riskleri, kanıt eksiklerini ve yetkili kabul ihtiyacını göster. | Residual risk dosyası; izin veya istisna değil. |
| OM-RSK-06 | Risk Monitoring & Escalation | Risk sinyallerini ve treatment durumunu izle; limit veya yeni riskte escalation öner. | Risk review ve tetikleyici kaydı. |
| OM-RSK-07 | Business Impact & Continuity Analysis | Kritik işlev, bağımlılık ve kabul edilebilir kesinti koşullarını değerlendir. | BIA ve RTO/RPO hedef önerisi; teknik feasibility girdisi. |
| OM-RSK-08 | Continuity Exercise & Recovery Readiness | Süreklilik tatbikatı kapsamını ve yetkili geri dönüş kanıt gereksinimini tanımla. | Exercise plan ve bulgular; gerçek DR testi değil. |
| OM-RSK-09 | Crisis Management Coordination | Krizde iş etkisi, yetkili insan bilgilendirmesi ve karar akışını koordine et. | Crisis briefing ve karar kaydı; kill switch teknik sahipte. |

**Checkpoint:** Tanımlar 04 paketinin toplu kullanıcı onayıyla kabul edildi.

### 3.9 CB-DISC-OM-009 — Compliance, Information & Supplier Governance

**Durum:** APPROVED (toplu tasarım kabulü).

**Purpose:** Uygulanabilir yükümlülükler, bilgi yönetim kuralları ve üçüncü taraf sözleşme riskleri için karar desteği sağlar.

**Scope & responsibilities:** Aşağıdaki competency tanımları ve aday deliverable kapsamı; yetki ataması değil.

**Out of scope:** Hukuki görüş/bağlayıcı sözleşme yetkili insan/uzman; teknik data security SEC/GE; AI use-case AIG; bağımsız denetim AAS.

**Methods & tools (aday):** Obligation register; data inventory; vendor due diligence; contract review.

**Deliverables (aday):** Applicability matrix; data governance rules; vendor dossier; obligation tracker.

**Quality criteria (aday):** Kanıta bağlı yükümlülük oranı; açık vendor riski; retention istisnaları. Ölçüm hedefi ve paydası uygulama bağlamında belirlenir.

**Dependencies:** CB-DISC-OM-002, CB-DISC-OM-008, CB-DISC-OM-003, CB-DISC-OM-007, CB-DISC-OM-014; logical collaboration, permission veya deployment order değil.

**Anti-patterns:** Uyum etiketiyle garanti; lisansı erişim izni sayma; secret loglama; sözleşmeyi agent kabul eder.

**AI/SW boundary:** CMP kurumsal yükümlülük/retention ve vendor şartları; KE/ME veri kaydı, GE/SEC teknik kontrol, TE/SE supply chain kanıtı.

**Source refs:** OM-SRC-02, OM-SRC-06, OM-SRC-08, OM-SRC-16, OM-SRC-17.

| Competency ID | Name | Responsibility | Evidence candidate |
|---|---|---|---|
| OM-CMP-01 | Obligation & Applicability Analysis | Yargı alanı, sözleşme, veri ve ürün bağlamı bilindiğinde olası yükümlülükleri tespit et; uzman doğrulaması iste. | Applicability matrix; bilinmeyenler ve kaynak sürümü. |
| OM-CMP-02 | Compliance Control Mapping | Yükümlülükleri mevcut kontrol ve kanıt sahiplerine eşle; boşlukları bildir. | Obligation-to-control matrix; yeni politika etkinleşmez. |
| OM-CMP-03 | Information Governance Requirements | Veri amacı, sınıfı, erişim, retention, silme ve yetkili kaynak koşullarını mevcut manifestoya bağla. | Bilgi yönetişimi gereksinimleri; DC-0–4 korunur. |
| OM-CMP-04 | Privacy & Data Use Review | Veri kullanım amacı, minimizasyon, aktarım ve ilgili kişi riskini inceleyip uzman kararına sun. | Data use review; kişisel veri gereksiz kopyalanmaz. |
| OM-CMP-05 | Records & Evidence Retention Governance | Kurumsal kayıt ve kanıtların saklama/silme, erişim ve yasal bekletme ihtiyaçlarını belirle. | Retention schedule önerisi; silme yetkisi değil. |
| OM-CMP-06 | Supplier Due Diligence | Dış sağlayıcının güvenlik, veri, lisans, süreklilik ve hizmet risklerini değerlendirmek için kanıt topla. | Supplier review dossier; eksik kanıt listesi. |
| OM-CMP-07 | Commercial & License Obligation Review | Lisans ve sözleşme kısıtlarını teknik kullanımla karşılaştır; hukuk/tedarik yetkilisine aktar. | License/contract issue log; hukuki görüş değil. |
| OM-CMP-08 | Supplier Performance & Exit Planning | Sağlayıcı hizmetini sözleşme hedefleriyle izle; çıkış, veri iadesi ve bağımlılık azaltımı planla. | Supplier review ve exit plan önerisi. |
| OM-CMP-09 | Compliance Issue Remediation Tracking | Uyum açığı için düzeltme, sahip ve bağımsız doğrulama gereksinimini takip et. | Compliance action register; self-closure yok. |

**Checkpoint:** Tanımlar 04 paketinin toplu kullanıcı onayıyla kabul edildi.

### 3.10 CB-DISC-OM-010 — Quality Management & Acceptance Governance

**Durum:** APPROVED (toplu tasarım kabulü).

**Purpose:** Kurumsal kalite hedefi, kalite yönetim sistemi ve kabul gereksinimlerini koordine eder.

**Scope & responsibilities:** Aşağıdaki competency tanımları ve aday deliverable kapsamı; yetki ataması değil.

**Out of scope:** Teknik test/rubric QAT/EE; gate enforcement HE/DEL; independent assurance AAS; iş kabulü PRD/insan.

**Methods & tools (aday):** Quality planning; management review; nonconformance/CAPA; evidence checklist.

**Deliverables (aday):** Quality policy önerisi; quality plan; nonconformance register; acceptance package.

**Quality criteria (aday):** Kalite hedefi kapsaması; tekrarlayan uygunsuzluk; bağımsız kanıt eksikleri. Ölçüm hedefi ve paydası uygulama bağlamında belirlenir.

**Dependencies:** CB-DISC-OM-002, CB-DISC-OM-004, CB-DISC-OM-005, CB-DISC-OM-011, CB-DISC-OM-014; logical collaboration, permission veya deployment order değil.

**Anti-patterns:** Test sayısını kalite sayma; kalite müdürünün kendi çıktısını onaylaması; kriteri sonradan gevşetme.

**AI/SW boundary:** QMG kalite hedefi/kanıt gereksinimi; QAT/EE teknik ölçüm, HE/DEL gate; yetkili kabul ayrı.

**Source refs:** OM-SRC-02, OM-SRC-18, OM-SRC-04.

| Competency ID | Name | Responsibility | Evidence candidate |
|---|---|---|---|
| OM-QMG-01 | Quality Objectives & Policy Design | Kalite hedeflerini müşteri, risk ve normatif kontrol kısıtlarına bağla. | Quality objectives ve policy önerisi. |
| OM-QMG-02 | Quality Management Planning | İş türüne göre gerekli inceleme, kanıt, sorumluluk ve takip gereksinimini planla. | Quality plan; teknik test tasarımı referanslı. |
| OM-QMG-03 | Acceptance Evidence Governance | Kabul öncesi gerekli bağımsız ürün/agent kanıtlarının tür ve sürüm koşullarını belirle. | Acceptance evidence checklist; QAT/EE kanıtı. |
| OM-QMG-04 | Quality Gate Change Review | Kabul ölçütündeki değişikliğin etkisini ve bağımsız review/insan onayı gereksinimini incele. | Gate change request; runtime değişikliği yok. |
| OM-QMG-05 | Nonconformance Classification | Uygunsuzluğu kapsam, etki ve kaynağıyla kaydet; release blocking koşullarını sakla. | Nonconformance record ve escalation. |
| OM-QMG-06 | Corrective & Preventive Action Coordination | Uygunsuzluk için kök neden analizini, düzeltme ve doğrulama planını koordine et. | CAPA planı; bağımsız kapanış gerekir. |
| OM-QMG-07 | Quality Trend & Management Review | Kalite hedeflerine göre eğilim, tekrar ve kanıt boşluklarını yönetime raporla. | Management review; metrik paydası ve veri kaynağı. |
| OM-QMG-08 | Acceptance Readiness Assessment | Gerekli kanıt, açık bulgu ve yetki koşullarını kontrol edip kabul/durdurma öner. | Readiness dossier; gerçek acceptance veya sertifika değil. |

**Checkpoint:** Tanımlar 04 paketinin toplu kullanıcı onayıyla kabul edildi.

### 3.11 CB-DISC-OM-011 — Process Management & Continuous Improvement

**Durum:** APPROVED (toplu tasarım kabulü).

**Purpose:** Kurumsal iş süreçleri, ölçüm ve kontrollü iyileştirme önerilerini tasarlar.

**Scope & responsibilities:** Aşağıdaki competency tanımları ve aday deliverable kapsamı; yetki ataması değil.

**Out of scope:** Agent workflow implementasyonu OE; skill prosedürü SE; pipeline DEL; organizational adoption OCM; kalite kriteri QMG.

**Methods & tools (aday):** Process mapping; value stream analysis; PDCA; root cause analysis.

**Deliverables (aday):** Process inventory; SDLC process profile önerisi; improvement backlog.

**Quality criteria (aday):** Lead time; rework; handoff kaybı; iyileştirme regression evidence. Ölçüm hedefi ve paydası uygulama bağlamında belirlenir.

**Dependencies:** CB-DISC-OM-002, CB-DISC-OM-010, CB-DISC-OM-005, CB-DISC-OM-012, CB-DISC-OM-006; logical collaboration, permission veya deployment order değil.

**Anti-patterns:** Araç için süreç tasarlama; otomasyon uğruna onay atlama; metrik oyunlaştırma.

**AI/SW boundary:** PIM kurumsal süreç ve ölçüm; OE/SE agent workflow/skill tanımı, DEL teknik pipeline; gerçek workflow 10.

**Source refs:** OM-SRC-02, OM-SRC-18, OM-SRC-19.

| Competency ID | Name | Responsibility | Evidence candidate |
|---|---|---|---|
| OM-PIM-01 | Business Process Inventory & Mapping | İş süreçlerinin amacı, giriş/çıkış, bağımlılık ve kontrol noktalarını çıkar. | Process map ve sınır kaydı. |
| OM-PIM-02 | SDLC Process Governance Design | Yazılım yaşam döngüsü için riskle uyumlu süreç ve artifact geçiş beklentilerini tasarla. | SDLC profile önerisi; teknik gates mevcut sahipte. |
| OM-PIM-03 | Value Stream & Bottleneck Analysis | Bekleme, rework ve handoff kaynaklı darboğazları ölçüm üzerinden incele. | Value stream analizi; ölçüm penceresi. |
| OM-PIM-04 | Process Standardization & Tailoring | Ortak süreç kurallarını ve bağlama göre izinli varyasyonu tanımla; zorunlu kontrol korunur. | Standard/tailoring önerisi ve istisna sınırı. |
| OM-PIM-05 | Process Measurement Design | Süreç ölçümlerinin amaç, payda, veri ve yorum sınırını tanımla. | Process metric dictionary; kişi sıralaması değil. |
| OM-PIM-06 | Root Cause & Improvement Prioritization | Süreç sorunlarının kök neden ve alternatif iyileştirmelerini değerlendir. | RCA ve gerekçeli improvement backlog. |
| OM-PIM-07 | Controlled Process Improvement | İyileştirmeyi baseline, sınırlı deney, regression ve bağımsız review şartıyla planla. | Improvement experiment plan; change request. |
| OM-PIM-08 | Process Adoption & Effectiveness Review | Onaylı süreç değişiminin benimsenme ve sonuç kanıtlarını incele. | Before/after review; yeni politika onayı değil. |

**Checkpoint:** Tanımlar 04 paketinin toplu kullanıcı onayıyla kabul edildi.

### 3.12 CB-DISC-OM-012 — Organizational Capability, Leadership & Change Management

**Durum:** APPROVED (toplu tasarım kabulü).

**Purpose:** Organizasyonel kabiliyet gelişimi, liderlik davranışı ve değişime hazırlığı tasarlar.

**Scope & responsibilities:** Aşağıdaki competency tanımları ve aday deliverable kapsamı; yetki ataması değil.

**Out of scope:** Organizasyon şeması 06; rol tanımı 07; agent persona 08/AE; yetkinlik değerlendirmesi EE/05; gerçek personel işlemi insan.

**Methods & tools (aday):** Readiness assessment; change impact; learning plan; feedback loops.

**Deliverables (aday):** Capability improvement plan; change/adoption plan; escalation guidance.

**Quality criteria (aday):** Benimsenme kanıtı; hazırlık açığı; açık engel; geri bildirim çözümü. Ölçüm hedefi ve paydası uygulama bağlamında belirlenir.

**Dependencies:** CB-DISC-OM-001, CB-DISC-OM-002, CB-DISC-OM-006, CB-DISC-OM-011, CB-DISC-OM-013; logical collaboration, permission veya deployment order değil.

**Anti-patterns:** Agent insan yöneticisinin nihai yetkisini üstlenir; kişilik uzmanlık sayılır; çalışan gözetimi.

**AI/SW boundary:** OCM organizasyonel değişim ve davranış; AE agent persona/role binding, EE takım değerlendirmesi; atama 06–08.

**Source refs:** OM-SRC-02, OM-SRC-12, OM-SRC-20.

| Competency ID | Name | Responsibility | Evidence candidate |
|---|---|---|---|
| OM-OCM-01 | Organizational Capability Assessment | İş hedeflerine göre kurumsal kabiliyet boşluğunu ölçüm ve kanıtla analiz et. | Capability gap report; rol şeması değil. |
| OM-OCM-02 | Operating Model Requirements | Organizasyonun karar, işbirliği, koordinasyon ve bilgi akışı gereksinimlerini çıkar. | Operating model drivers; 06 tasarım girdisi. |
| OM-OCM-03 | Leadership & Ethical Conduct Guidance | Hesap verebilirlik, güvenli escalation ve çıkar çatışması farkındalığı için davranış beklentisi öner. | Leadership guidance; insan otoritesi saklı. |
| OM-OCM-04 | Change Impact & Readiness Assessment | Değişimin iş süreçleri, insan, agent, veri ve kontrol üzerindeki etkisini incele. | Change impact/readiness kaydı. |
| OM-OCM-05 | Change Enablement Planning | Eğitim, iletişim, geçiş ve destek ihtiyacını planla; yetkisiz uygulama yok. | Adoption planı ve onay gereksinimleri. |
| OM-OCM-06 | Team Collaboration Facilitation | Ortak hedef, anlaşmazlık ve bağımlılıkları görünür kılacak kolaylaştırma yaklaşımı tasarla. | Facilitation planı; teknik routing değil. |
| OM-OCM-07 | Feedback & Learning Culture | Geri bildirim, hata bildirimi ve öğrenim önerilerini güvenli kanallara bağla. | Feedback/lesson plan; ME/KE promotion ayrı. |
| OM-OCM-08 | Organizational Change Effectiveness | Değişim sonucunu hedef ve gerçek kanıtla kıyasla; geri alma/iyileştirme öner. | Adoption review; ölçüm belirsizliği. |

**Checkpoint:** Tanımlar 04 paketinin toplu kullanıcı onayıyla kabul edildi.

### 3.13 CB-DISC-OM-013 — Stakeholder, Communication & Service Relationship Management

**Durum:** APPROVED (toplu tasarım kabulü).

**Purpose:** Paydaş beklentilerini, karar iletişimini, hizmet ilişkilerini ve çatışma çözümünü yönetir.

**Scope & responsibilities:** Aşağıdaki competency tanımları ve aday deliverable kapsamı; yetki ataması değil.

**Out of scope:** Teknik requirements REQ; UX test UX; agent messaging OE; resmi dış taahhüt yetkili insan.

**Methods & tools (aday):** Stakeholder mapping; communication plan; expectation alignment; negotiation.

**Deliverables (aday):** Stakeholder register; communication plan; service expectation record; issue/feedback log.

**Quality criteria (aday):** Paydaş kapsaması; çözülmemiş beklenti; karar/geri bildirim izlenebilirliği. Ölçüm hedefi ve paydası uygulama bağlamında belirlenir.

**Dependencies:** CB-DISC-OM-004, CB-DISC-OM-005, CB-DISC-OM-002, CB-DISC-OM-012, CB-DISC-OM-009; logical collaboration, permission veya deployment order değil.

**Anti-patterns:** Yetkisiz müşteri taahhüdü; hassas veriyi rapora koyma; memnuniyeti uydurma.

**AI/SW boundary:** STM insan/iş paydaşı iletişimi; OE agent protokolü, REQ teknik ihtiyacı işler; external action R3/R4 kontrolü.

**Source refs:** OM-SRC-02, OM-SRC-03, OM-SRC-21.

| Competency ID | Name | Responsibility | Evidence candidate |
|---|---|---|---|
| OM-STM-01 | Stakeholder Identification & Engagement | Etkilenen ve karar yetkili paydaşları, ihtiyaç ve iletişim sınırlarıyla belirle. | Stakeholder map; yetki kaynağı. |
| OM-STM-02 | Expectation & Commitment Alignment | Paydaş beklentisini iş kapsamı ve doğrulanabilir taahhüt seçenekleriyle karşılaştır. | Expectation log; bağlayıcı taahhüt yok. |
| OM-STM-03 | Communication Planning | Bilgi alıcısı, sıklığı, hassasiyeti, amaç ve onay koşullarını tasarla. | Communication matrix; veri minimizasyonu. |
| OM-STM-04 | Decision Communication & Reporting | Karar ve ilerlemeyi kanıtı, belirsizliği ve beklenen eylemi açık biçimde aktar. | Decision brief; restricted bilgi redaksiyonu. |
| OM-STM-05 | Negotiation & Conflict Facilitation | Çatışan beklentileri seçenek ve trade-off ile ortaya koyup yetkili karara taşı. | Conflict record; karşılıklı kabul koşulları. |
| OM-STM-06 | Service Expectation & Relationship Review | İş hizmet hedeflerini teknik SLO feasibility ve müşteri beklentisiyle kıyasla. | Service expectation review; SLO mühendisliği REL/AO. |
| OM-STM-07 | Stakeholder Feedback & Complaint Handling | Geri bildirim ve itirazları kaynağı, etki ve yönlendirme koşuluyla yönet. | Feedback/complaint record; yetkili yanıt. |
| OM-STM-08 | External Communication Readiness | Dış iletişim içeriğini doğruluk, veri sınıfı, sözleşme ve gönderim yetkisi açısından incele. | Onay için iletişim paketi; gönderim yapılmaz. |

**Checkpoint:** Tanımlar 04 paketinin toplu kullanıcı onayıyla kabul edildi.

### 3.14 CB-DISC-OM-014 — Independent Assurance & Audit Management

**Durum:** APPROVED (toplu tasarım kabulü).

**Purpose:** Kurumsal yönetişim, risk ve kontrol kanıtı üzerinde bağımsız güvence incelemesi tasarlar.

**Scope & responsibilities:** Aşağıdaki competency tanımları ve aday deliverable kapsamı; yetki ataması değil.

**Out of scope:** Domain eval EE/QAT; GE audit telemetry; yönetimin risk kabulü RSK/GOV/insan; resmi bağımsız denetçi görüşü yetkili uzman.

**Methods & tools (aday):** Risk-based assurance plan; evidence sampling; independence checks; follow-up.

**Deliverables (aday):** Assurance scope; evidence review; findings register; follow-up report.

**Quality criteria (aday):** Bağımsızlık ihlali; kanıt kapsaması; açık bulgu yaşı; doğrulanmış closure. Ölçüm hedefi ve paydası uygulama bağlamında belirlenir.

**Dependencies:** CB-DISC-OM-002, CB-DISC-OM-008, CB-DISC-OM-009, CB-DISC-OM-010, CB-DISC-OM-003; logical collaboration, permission veya deployment order değil.

**Anti-patterns:** Self-audit; kanıtı değiştirerek geçirme; sertifika taklidi; audit erişimini sınırsız sayma.

**AI/SW boundary:** AAS yönetim kontrol sistemine güvence; EE agent/skill/model, QAT ürün testleri; GE/HE/DEL kontrol ve kanıt üretimi; insan nihai kabul.

**Source refs:** OM-SRC-04, OM-SRC-08, OM-SRC-18.

| Competency ID | Name | Responsibility | Evidence candidate |
|---|---|---|---|
| OM-AAS-01 | Assurance Scope & Risk Planning | İncelenecek yönetişim/risk/kontrol nesnesini, kriter ve sınırı belirle. | Risk-based assurance planı; erişim yetkisi ayrı. |
| OM-AAS-02 | Independence & Conflict Assessment | İnceleyenin üretim, onay ve çıkar ilişkilerini kontrol et; bağımsızlık sağlanamazsa sonuç verme. | Independence declaration ve exclusion kaydı. |
| OM-AAS-03 | Evidence Sufficiency Review | Kriter, artifact sürümü, kaynak, bütünlük ve kanıt kapsamını incele. | Evidence sufficiency matrix; eksik kanıt fail-closed. |
| OM-AAS-04 | Audit Sampling & Traceability | Risk bazlı örneklem ve iz sürme yöntemini gerekçelendir; coverage sınırını bildir. | Sample plan ve trace record; exhaustive iddia yok. |
| OM-AAS-05 | Control Effectiveness Assurance | Domain test kanıtı ile kontrol tasarımı/işletim kanıtını kıyasla; zayıflıkları kaydet. | Assurance finding; teknik testin yerine geçmez. |
| OM-AAS-06 | Finding Classification & Reporting | Bulguyu kriter, durum, etki, kanıt ve sınırlamalarla raporla. | Findings register; normatif severity değiştirilmez. |
| OM-AAS-07 | Remediation Follow-up & Closure Review | Düzeltmenin bağımsız kanıtla kapanış şartlarını incele ve yetkili karara aktar. | Follow-up report; self-closure yok. |
| OM-AAS-08 | Assurance Escalation & Limitations | Engellenen erişim, eksik bağımsızlık veya kritik bulguyu yetkili insana bildir. | Qualified/no-conclusion raporu; sertifika iddiası yok. |

**Checkpoint:** Tanımlar 04 paketinin toplu kullanıcı onayıyla kabul edildi.

## 3. Karar ve güvenlik sınırı

Ayrıntılı karar ayrımı, negatif senaryolar, araştırma kayıtları, iterasyon ledger ve açık riskler `ORGANIZATIONAL-MANAGEMENT-RESEARCH-AND-BOUNDARY-REPORT.md` içindedir. İlişkiler `ORGANIZATIONAL-MANAGEMENT-CROSS-CATALOG-MAPPING.yaml` içindedir. 05 kapsamındaki ortak family/ownership/seviye/priority kararları yapılmamıştır.
