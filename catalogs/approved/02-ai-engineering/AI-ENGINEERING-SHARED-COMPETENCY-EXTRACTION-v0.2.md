# CodeBears — Shared Competency Extraction

**Doküman:** CB-ANALYSIS-AI-1.14.2  
**Sürüm:** 0.2 — onay kaydı eklenmiş arşiv  
**Tarih:** 2026-12-13  
**Durum:** APPROVED — 1.14.2  
**Ön koşul:** 1.14.1 kullanıcı onayı (02 sohbeti, 2026-12-13).

## 1. Kapsam ve yöntem

Kaynaklar: AI-ENGINEERING-DISCIPLINE-CATALOG.md, AI-ENGINEERING-COMPETENCY-CATALOG.yaml, ARCHITECTURAL-PRINCIPLES.md, SECURITY-MANIFESTO.md, CONSOLIDATION-PLAN.md, PROJECT-ROADMAP-AND-CHAT-PROMPTS.md, PROJECT-STATUS.md v0.1 ve AI-ENGINEERING-DUPLICATE-ANALYSIS-v0.2.md (1.14.1 onay kaydı). Önceki analizdeki baseline dosya hash’leri yeniden eşleşti. 28 G grubunun 347 ID kapsaması programatik doğrulandı.

Aile, yetkinliklerin anlamsal gruplama ve ortak yöntem çıkarma aracıdır; yeni disiplin, agent, canonical competency, zorunlu skill veya ownership değildir. F01–F21 çalışma etiketi; G01–G28 onaylanan analiz raporundaki etikettir. Bir ID birden fazla aileye girebilir; bu, aynı yetkinliğin birden fazla sahibi olduğu anlamına gelmez.

Her aile için ortak uygulanabilir çekirdek önerilir: hedef, üretilebilir çıktı ve korunacak domain farkı. Ortak çekirdek ayrı ölçülebilir yetkinlik olarak mı yoksa ortak yöntem/standart referansı olarak mı tutulacak, 1.14.3–4 ve 05 ile uyumlu şekilde kesinleşir. Mimari prensip veya policy tek başına competency değildir. Tüm kaynak ID’ler korunur; yeni ID ve merge uygulanmaz. Aşağıdaki varsayılan retain, nihai retain kararı değil, kayıpsız çalışma durumudur.

## 2. Aile önerileri (21)

### F01 — Portability & Capability Adaptation

**Kaynak grupları:** G01 G02 · **Kaynak ID sayısı:** 24

**Ortak çekirdek:** Canonical sözleşmeyi platforma eşle, required/optional yetenekleri doğrula, fark ve eksikleri raporla.

**Korunacak ayrım:** Prompt/context/harness/tool/skill/agent vb. ayrı adapter ve conformance kanıtı; EE-15 bağımsız ölçüm, AO-11 operasyonel fallback. CB-AP-001–009 referans, yeni kural değil.

**Kaynak ID’ler:** PE-11, PE-15, PE-16, PE-17, PE-18, CE-17, CE-18, CE-19, HE-02, HE-03, HE-04, LE-02, AE-09, OE-02, EE-15, ME-02, KE-02, TE-02, TE-11, SE-02, SE-03, GE-02, AO-02, AO-11

### F02 — Evaluation & Evidence Engineering

**Kaynak grupları:** G03 G04 · **Kaynak ID sayısı:** 45

**Ortak çekirdek:** Ölçülebilir rubric, dataset, grader ve kanıt sözleşmesi tasarla; değerlendirme sonuçlarını doğrula.

**Korunacak ayrım:** Domain testleri, bağımsız değerlendirme, sertifikasyon ve operasyon SLO ayrı. AO-19/21 yalnız komşu kapsam. EE-25 benchmark integrity korunur.

**Kaynak ID’ler:** PE-14, CE-15, HE-20, LE-21, AE-06, AE-20, OE-27, EE-01, EE-02, EE-03, EE-04, EE-05, EE-06, EE-07, EE-08, EE-09, EE-10, EE-11, EE-12, EE-13, EE-14, EE-15, EE-16, EE-17, EE-18, EE-19, EE-20, EE-21, EE-22, EE-23, EE-24, EE-25, EE-26, EE-27, EE-28, EE-29, ME-27, KE-29, TE-27, TE-28, SE-25, GE-25, GE-28, AO-19, AO-21

### F03 — Optimization & Controlled Improvement

**Kaynak grupları:** G05 · **Kaynak ID sayısı:** 20

**Ortak çekirdek:** Ölçümden kök neden çıkar, iyileştirme önerisini baseline ve regression ile karşılaştır.

**Korunacak ayrım:** Debugging, görev içi self-correction, skill/agent evolution ve operasyonel iyileştirme ayrılır. Güvenlik kalite/maliyet karşılığında gevşetilemez.

**Kaynak ID’ler:** PE-08, PE-09, CE-16, HE-21, LE-07, LE-08, LE-22, AE-20, AE-21, AE-24, OE-28, EE-28, EE-29, ME-26, TE-29, SE-26, SE-27, GE-29, AO-23, AO-34

### F04 — Lifecycle, Version & Release

**Kaynak grupları:** G06 G28 · **Kaynak ID sayısı:** 31

**Ortak çekirdek:** Değişiklikleri sürüm, bağımlılık, review ve geçiş kanıtıyla yönet.

**Korunacak ayrım:** Canonical tanım, çalışma durumu, memory retention, sürüm yayınlama, canary, rollback ve model lifecycle farklı. AO-08/10/11 operasyonel komşu alanlar; version ≠ release.

**Kaynak ID’ler:** PE-12, CE-10, HE-05, HE-07, HE-22, AE-10, AE-18, AE-19, AE-24, EE-30, ME-28, KE-22, KE-30, TE-30, TE-32, SE-24, SE-27, SE-28, GE-30, AO-03, AO-04, AO-05, AO-06, AO-07, AO-08, AO-09, AO-10, AO-11, AO-28, AO-29, AO-32

### F05 — Identity, Authorization & Policy Enforcement

**Kaynak grupları:** G07 · **Kaynak ID sayısı:** 20

**Ortak çekirdek:** Kimlik/authority/scope/risk/policy koşullarını kontrol sözleşmesine dönüştür, reddedilen durumları test et.

**Korunacak ayrım:** Policy kararı, security principal, tool scope, runtime enforcement ve operasyon birbirinden ayrı. Prompt constraint güvenlik yaptırımı değildir.

**Kaynak ID’ler:** PE-03, PE-05, HE-09, HE-10, HE-11, HE-12, AE-02, AE-11, AE-12, TE-16, TE-17, TE-18, GE-07, GE-10, GE-11, GE-12, GE-13, GE-14, GE-15, AO-33

### F06 — Security & Supply Chain

**Kaynak grupları:** G08 G09 · **Kaynak ID sayısı:** 29

**Ortak çekirdek:** Tehdit ve güven sınırlarını tanımla; kontrol, provenance ve bütünlük kanıtı iste.

**Korunacak ayrım:** Guardrail sistem çapında güvenlik; tool/skill supply chain, memory/knowledge provenance ve benchmark integrity farklı nesneler. Provenance izin vermez.

**Kaynak ID’ler:** PE-10, CE-14, HE-19, AE-22, OE-26, EE-25, ME-17, ME-22, KE-19, KE-27, TE-19, TE-31, SE-21, SE-22, GE-01, GE-03, GE-04, GE-05, GE-06, GE-07, GE-08, GE-09, GE-16, GE-17, GE-20, GE-22, GE-23, GE-24, AO-33

### F07 — Observability, Audit & Evidence

**Kaynak grupları:** G10 · **Kaynak ID sayısı:** 15

**Ortak çekirdek:** Olay, correlation, metrik ve evidence referansları için ortak gözlemlenebilirlik sözleşmesi tasarla.

**Korunacak ayrım:** Event üretimi, toplayıcı/analiz, güvenlik audit ve bağımsız eval evidence ayrı. Gizli bilgi loglanmaz; behavior drift ile config drift farklı.

**Kaynak ID’ler:** HE-17, LE-05, LE-11, EE-27, TE-26, GE-19, GE-27, AO-12, AO-13, AO-14, AO-15, AO-16, AO-17, AO-18, AO-32

### F08 — Resource, Budget & Capacity

**Kaynak grupları:** G11 · **Kaynak ID sayısı:** 12

**Ortak çekirdek:** Kaynak bütçesi, ölçüm, dağıtım ve sınır aşımı davranışını modelle.

**Korunacak ayrım:** Context token, tool limiti, loop bütçesi, workflow allocation, FinOps ve runtime enforcement farklı. Error budget güvenlik muafiyeti değil.

**Kaynak ID’ler:** CE-05, HE-16, LE-17, OE-22, OE-23, TE-25, AO-20, AO-22, AO-24, AO-25, AO-26, AO-27

### F09 — Human Approval & Escalation

**Kaynak grupları:** G12 · **Kaynak ID sayısı:** 5

**Ortak çekirdek:** Yetkili insan, kapsam, artifact ve action digest ile onay gereksinimini modelle.

**Korunacak ayrım:** Onay politikası, teknik gate, loop pause/resume, workflow koordinasyonu ayrı; escalation onay değildir.

**Kaynak ID’ler:** HE-18, LE-16, LE-20, OE-25, GE-18

### F10 — Reliability, Recovery & Incident

**Kaynak grupları:** G13 · **Kaynak ID sayısı:** 12

**Ortak çekirdek:** Kesinti için güvenli state doğrulaması, checkpoint, kurtarma ve olay kanıtı tasarla.

**Korunacak ayrım:** Runtime/loop/workflow/memory kurtarma, release rollback, DR ve security incident farklı. Kill switch kurtarma değil; unknown outcome doğrulanır.

**Kaynak ID’ler:** HE-15, LE-13, LE-18, OE-24, ME-24, TE-22, GE-21, GE-26, AO-11, AO-29, AO-30, AO-31

### F11 — Planning, Feedback & Termination

**Kaynak grupları:** G14 G24 · **Kaynak ID sayısı:** 21

**Ortak çekirdek:** Görevi planla, ilerleme ve sonlandırma kriterlerini tanımla, gözlemlere göre kontrollü adaptasyon tasarla.

**Korunacak ayrım:** Agent görev içi plan ve organizasyonel DAG ayrı; harness feedback, loop karar, guardrail goal/kill switch, operasyon alarmı ayrı.

**Kaynak ID’ler:** HE-13, LE-03, LE-05, LE-06, LE-07, LE-08, LE-09, LE-10, LE-11, LE-12, LE-14, LE-15, LE-16, OE-04, OE-05, OE-19, GE-09, GE-19, GE-21, AO-17, AO-18

### F12 — Retrieval & Context Assembly

**Kaynak grupları:** G15 · **Kaynak ID sayısı:** 14

**Ortak çekirdek:** Yetkili kaynaklardan uygun veriyi seç, sırala, bütçeye ve göreve uygun biçimde bağlama al.

**Korunacak ayrım:** Knowledge index/retrieval, memory retrieval, context assembly/compaction, skill disclosure ayrı; retrieval yetki değildir.

**Kaynak ID’ler:** CE-02, CE-03, CE-04, CE-06, CE-07, CE-08, ME-11, ME-12, KE-12, KE-13, KE-15, KE-16, KE-17, SE-11

### F13 — State, Persistence & Isolation

**Kaynak grupları:** G16 · **Kaynak ID sayısı:** 17

**Ortak çekirdek:** State sınırı, kapsam, dayanıklılık ve izolasyon şartlarını modelle.

**Korunacak ayrım:** Context snapshot, runtime, workflow ve memory state farklı; ortam ve güvenlik enforcement ayrı, worktree tek başına sandbox değil.

**Kaynak ID’ler:** CE-09, CE-20, HE-05, HE-06, HE-07, HE-14, HE-15, LE-18, OE-15, OE-16, ME-03, ME-10, ME-19, ME-20, ME-25, GE-20, AO-06

### F14 — Handoff & Collaboration

**Kaynak grupları:** G17 · **Kaynak ID sayısı:** 11

**Ortak çekirdek:** Kimlik, görev durumu, artifact/evidence ve yetki sınırı içeren aktarım sözleşmesi tasarla.

**Korunacak ayrım:** Context transfer, sahiplik transferi, delegasyon, communication protocol ve distributed execution ayrı; delegasyon yetki artırmaz.

**Kaynak ID’ler:** CE-11, CE-21, AE-14, AE-15, OE-08, OE-09, OE-10, OE-11, OE-20, OE-21, GE-22

### F15 — Agent Identity, Competency & Routing

**Kaynak grupları:** G18 · **Kaynak ID sayısı:** 20

**Ortak çekirdek:** Rol/required competency, doğrulama profili ve uygunluk koşullarını birbirinden ayırarak modelle.

**Korunacak ayrım:** Persona, agent kimliği, authority/autonomy, agent routing, model routing ve independent validation ayrı; skill erişimi kanıt değil.

**Kaynak ID’ler:** PE-02, AE-02, AE-03, AE-04, AE-05, AE-06, AE-07, AE-11, AE-12, AE-16, AE-17, OE-06, OE-07, EE-12, EE-13, EE-16, SE-19, AO-08, AO-10, AO-11

### F16 — Contract, Schema & Metadata

**Kaynak grupları:** G19 · **Kaynak ID sayısı:** 13

**Ortak çekirdek:** Girdi/çıktı, metadata, pre/postconditions ve hata sözleşmesini modelle ve doğrulanabilir yap.

**Korunacak ayrım:** İş sözleşmesi, schema, description, template ve knowledge representation farklı sonuçlar üretir.

**Kaynak ID’ler:** PE-07, AE-13, OE-11, ME-09, KE-05, KE-14, TE-03, TE-04, TE-05, SE-06, SE-07, SE-08, SE-17

### F17 — Instruction & Composition

**Kaynak grupları:** G20 · **Kaynak ID sayısı:** 17

**Ortak çekirdek:** Modüler talimat ve bileşenleri açık hiyerarşi ve çatışma yönetimiyle birleştir.

**Korunacak ayrım:** Prompt, skill prosedürü, agent composition, tool composition ve multi-agent sonuç toplama ayrı. Üst politika değiştirilemez.

**Kaynak ID’ler:** PE-01, PE-02, PE-03, PE-04, PE-05, PE-06, PE-13, AE-08, OE-17, OE-18, TE-15, SE-04, SE-12, SE-14, SE-17, SE-18, SE-20

### F18 — Registry, Discovery & Dependencies

**Kaynak grupları:** G21 · **Kaynak ID sayısı:** 16

**Ortak çekirdek:** Versiyonlu envanter, uygunluk filtreleri, discovery/selection ve bağımlılık çözümleme tasarla.

**Korunacak ayrım:** Tool, skill, agent registry/selection ve knowledge base farklı; task DAG paket bağımlılığı değildir. Discovery izin vermez.

**Kaynak ID’ler:** AE-23, OE-06, OE-07, OE-14, KE-09, TE-06, TE-12, TE-13, TE-14, SE-05, SE-09, SE-10, SE-13, SE-15, SE-23, AO-07

### F19 — Controlled Execution & Side Effects

**Kaynak grupları:** G22 G23 · **Kaynak ID sayısı:** 22

**Ortak çekirdek:** İşlem sözleşmesi, input/output validation, hata, idempotency ve yan etki kontrolü tasarla.

**Korunacak ayrım:** Harness execution, loop retry, workflow scheduling, API/CLI/MCP/script, tool correctness ve guardrail security ayrı. Belirsiz dış etki doğrulanmadan retry yok.

**Kaynak ID’ler:** HE-08, LE-04, LE-13, LE-19, OE-12, OE-13, OE-16, OE-20, TE-07, TE-08, TE-09, TE-10, TE-20, TE-21, TE-22, TE-23, TE-24, TE-27, SE-16, GE-05, GE-06, GE-15

### F20 — Memory & Knowledge Stewardship

**Kaynak grupları:** G25 G26 · **Kaynak ID sayısı:** 39

**Ortak çekirdek:** Kaynak/deneyimi sınıflandır, provenance ve güncelliği koru, doğrulama ve promotion şartlarını belirle.

**Korunacak ayrım:** Memory deneyim, Knowledge yetkili bilgi, Context seçilen bilgi, Skill prosedür; taxonomy/ontology/graph ve ingestion farklı. Memory policy değildir.

**Kaynak ID’ler:** CE-12, CE-13, ME-04, ME-05, ME-06, ME-07, ME-08, ME-09, ME-13, ME-14, ME-15, ME-16, ME-17, ME-18, ME-21, ME-23, ME-26, KE-03, KE-04, KE-05, KE-06, KE-07, KE-08, KE-09, KE-10, KE-11, KE-12, KE-13, KE-14, KE-18, KE-19, KE-20, KE-21, KE-23, KE-24, KE-25, KE-26, KE-28, SE-15

### F21 — Component Architecture

**Kaynak grupları:** G27 · **Kaynak ID sayısı:** 14

**Ortak çekirdek:** Bileşen sorumluluklarını, sözleşmelerini, bağımlılıklarını ve kalite sınırlarını tasarla.

**Korunacak ayrım:** Her bileşenin architecture nesnesi ve acceptance kanıtı farklı; genel architecture yetkinliğinin kataloglar arası yeri 03/05 için açık.

**Kaynak ID’ler:** CE-01, HE-01, LE-01, AE-01, OE-01, OE-03, EE-01, ME-01, KE-01, TE-01, SE-01, GE-01, AO-01, AO-12

## 3. Birleştirme adayları (uygulanmamış)

| Aday | Kaynak | Önerilen ortak ad (geçici) | Gerekçe ve korunacak kapsam | Durum |
|---|---|---|---|---|
| M01 | AE-06 / EE-12 | Competency Validation | Tek ölçüm ve kanıt anlamı örtüşüyor. AE tarafında profil gereksinimi, kanıt talebi ve sonuç tüketimi korunur; bağımsız grading/certification ayrı. AE-05/17 silinmez. | merge_adayi; AE Anatomy/autonomy ayrıntıları etkiliyorsa kaynak doğrulaması; 1.14.3/4 sınır/sahiplik incelemesi |
| M02 | EE-17 / SE-25 | Skill Evaluation | Tek değerlendirme tanımı altında skill-specific senaryo/rubric ve bağımsız eval ayrılır; format, negative trigger, script, security, regression ve on/off kanıtı kaybolmaz. | merge_adayi; 1.14.3/4 kapsam ve bağımsızlık doğrulanmalı |
| M03 | OE-27 / EE-22 | Team / Orchestration Evaluation | Takım performansı ölçümü ortak; workflow routing, handoff, dependency, coordination overhead ve tek agent baseline gibi OE-specific ölçütler ayrıca korunur. | merge_adayi; team vs workflow kapsamı eşdeğer değilse specialization |
| M04 | CE-15 / EE-19 | Context Evaluation | Bağlam kalitesi ölçümü ortak; relevance/freshness/budget/handoff/compaction ve domain evidence korunur. | blocked_candidate; CE özgün kapsamı eksik (S01) |
| M05 | PE-11 / PE-18 | Prompt Model / Capability Adaptation | İki tanımın model/platform yeteneklerine uyarlama kapsamı çok yakın; capability negotiation ve instruction mapping ayrı kalır. | blocked_candidate; PE v0.2 özgün kapsamı eksik (S01) |

M01–M03 güçlü adaylar, kesin eşdeğerlik değildir. M04–M05 özgün kaynak doğrulaması veya açık kullanıcı kararı olmadan kesinleştirilemez. Bir merge sonucu bir canonical tanım, domain-specific kriter/uygulama referansları ve tüm kaynak ID mapping’i gerekebilir; bağımsız doğrulama kaldırılmaz. Bu iterasyonda sayı azaltma hesabı, yeni ID ve nihai sahiplik yoktur.

## 4. Koruma ve specialization önerileri

| Kaynak ID | Öneri | Gerekçe |
|---|---|---|
| LE-10 / OE-05 | retain_distinct | Tek agent görev adımları vs agent’lar arası iş dağılımı; farklı çıktı ve hesap verebilirlik. |
| HE-09 / HE-10 / GE-10 / GE-12 | retain_pending_boundary | Permission enforcement policy enforcement alt kapsamı olabilir; policy karar ve teknik enforcement ayrı. S01/S04 açık. |
| HE-18 / LE-20 / OE-25 / GE-18 | reference_specialization | Ortak approval contract; politika, teknik gate, loop, workflow ayrı. |
| TE-31 / SE-22 / GE-24 | reference_specialization | Ortak supply chain standardı; araç ve skill artifact güvenliği farklı. GE-24 sistem çapında. |
| TE-03 / TE-04 | reference_specialization | Contract davranışı, schema biçim doğrulamasını ifade eder. |
| CE-11 / CE-21 / OE-09 | reference_specialization | Cross-platform context handoff context handoff özelleşmesi; görev sahipliği devri ayrı. S01. |
| PE-15 / PE-16; CE-17 / CE-18 | retain_pending_boundary | Canonical design ile platforma taşıma farklı çıktılar; S01. |
| TE-16 / TE-17 / TE-18 | retain_distinct | İzin tasarımı, authentication, işlem authorization farklı. |
| TE-27 / TE-28 / EE-18 | retain_pending_boundary | Tool correctness, tool eval ve agent usage ölçümü ayrılır; TE-28 kapsamı 1.14.3’te incelenir. |
| GE-25 / EE-20 / EE-21 | reference_specialization | Security red-team senaryo uzmanlığı ile bağımsız adversarial grading ayrı. |
| GE-26 / AO-30 | reference_specialization | Ortak incident lifecycle; güvenlik olaylarında daha sıkı containment ve yetkili recovery. |
| AE-16 / EE-16 / AO-10 | retain_distinct | Model seçim tasarımı, bağımsız ölçüm ve onaylı runtime routing. |
| HE-16 / LE-17 / OE-23 / TE-25 / AO-27 | retain_pending_boundary | Bütçe ve enforcement katmanları ayrı; AO-27/HE-16 sınırı S01 ile açık. |
| HE-17 / TE-26 / EE-27 / AO-12–16 / GE-27 | reference_specialization | Ortak telemetry sözleşmesi, farklı üretim/toplama/audit/evidence yetkinlikleri. |
| ME-11 / CE-07 / KE-15–17 | reference_specialization | Ortak retrieval deseni; farklı kaynak ve sonuç; S01. |
| LE-19 / TE-23 / TE-24 | reference_specialization | Tool işlem idempotency ve yan etki sözleşmesi; loop retry güvenliği ayrı. |
| AE-10 / AO-05; HE-05 / AO-06 | retain_pending_boundary | Definition config ile operasyon desired/actual state; ortam tasarımı/işletimi ayrı; S01/S02. |
| GE-19 / AO-32 | retain_distinct | Behavior drift ile config drift farklı. |
| ME-13 / ME-26 / KE-25 / SE-27 / AE-24 / AO-34 | retain_distinct | Deneyim, onaylı bilgi, değişiklik önerisi ve kontrollü release aşamaları ayrı. |
| PE-10 / GE-08; CE-14 / ME-22 / GE-23 | reference_specialization | Domain güvenliği ile sistem çapında kontrol; prompt-only enforcement yasak; S01. |
| AO-19 / AO-21 | retain_distinct | Operational SLO ve reliability bağımsız evaluation yerine geçmez; S03. |

## 5. Kaynak ID → aile izlenebilirliği (347/347)

Bu türetilmiş indeks canonical katalog değildir; aile üyeliği ortak kapsamı gösterir, birebir eşdeğerlik göstermez. Aday etiketi olan ID’ler de korunur. Diğer ID’ler `retain_pending_review` statüsündedir; kapsam/sahiplik incelemesi sonrasında yeni adaylar çıkabilir.

### Prompt Engineering (18)

| ID | Kaynak adı | Aile | Durum |
|---|---|---|---|
| PE-01 | Instruction Design | F17 | retain_pending_review |
| PE-02 | Role & Persona Design | F15, F17 | retain_pending_review |
| PE-03 | Instruction Hierarchy | F05, F17 | retain_pending_review |
| PE-04 | Prompt Composition | F17 | retain_pending_review |
| PE-05 | Constraint Design | F05, F17 | retain_pending_review |
| PE-06 | Few-Shot Learning | F17 | retain_pending_review |
| PE-07 | Structured Output Design | F16 | retain_pending_review |
| PE-08 | Prompt Optimization | F03 | retain_pending_review |
| PE-09 | Prompt Debugging | F03 | retain_pending_review |
| PE-10 | Prompt Security | F06 | retain_pending_review |
| PE-11 | Model Adaptation | F01 | M05 — blocked_candidate |
| PE-12 | Prompt Lifecycle Management | F04 | retain_pending_review |
| PE-13 | Tool Instruction Design | F17 | retain_pending_review |
| PE-14 | Prompt Evaluation | F02 | retain_pending_review |
| PE-15 | Canonical Prompt Design | F01 | retain_pending_review |
| PE-16 | Prompt Portability | F01 | retain_pending_review |
| PE-17 | Instruction Hierarchy Mapping | F01 | retain_pending_review |
| PE-18 | Prompt Capability Adaptation | F01 | M05 — blocked_candidate |

### Context Engineering (21)

| ID | Kaynak adı | Aile | Durum |
|---|---|---|---|
| CE-01 | Context Architecture | F21 | retain_pending_review |
| CE-02 | Context Assembly | F12 | retain_pending_review |
| CE-03 | Context Selection | F12 | retain_pending_review |
| CE-04 | Context Prioritization | F12 | retain_pending_review |
| CE-05 | Context Budget Management | F08 | retain_pending_review |
| CE-06 | Dynamic Context Injection | F12 | retain_pending_review |
| CE-07 | Context Retrieval | F12 | retain_pending_review |
| CE-08 | Context Compaction | F12 | retain_pending_review |
| CE-09 | Context Isolation | F13 | retain_pending_review |
| CE-10 | Context Lifecycle | F04 | retain_pending_review |
| CE-11 | Context Handoff | F14 | retain_pending_review |
| CE-12 | Context Grounding | F20 | retain_pending_review |
| CE-13 | Context Freshness | F20 | retain_pending_review |
| CE-14 | Context Security | F06 | retain_pending_review |
| CE-15 | Context Evaluation | F02 | M04 — blocked_candidate |
| CE-16 | Context Debugging | F03 | retain_pending_review |
| CE-17 | Canonical Context Design | F01 | retain_pending_review |
| CE-18 | Context Portability | F01 | retain_pending_review |
| CE-19 | Model-Aware Context Adaptation | F01 | retain_pending_review |
| CE-20 | External Context Persistence | F13 | retain_pending_review |
| CE-21 | Cross-Platform Context Handoff | F14 | retain_pending_review |

### Harness Engineering (22)

| ID | Kaynak adı | Aile | Durum |
|---|---|---|---|
| HE-01 | Harness Architecture | F21 | retain_pending_review |
| HE-02 | Portable Harness Design | F01 | retain_pending_review |
| HE-03 | Platform Adapter Engineering | F01 | retain_pending_review |
| HE-04 | Capability Negotiation | F01 | retain_pending_review |
| HE-05 | Execution Environment Design | F04, F13 | retain_pending_review |
| HE-06 | Sandbox Engineering | F13 | retain_pending_review |
| HE-07 | Workspace Management | F04, F13 | retain_pending_review |
| HE-08 | Tool Execution Management | F19 | retain_pending_review |
| HE-09 | Permission Enforcement | F05 | retain_pending_review |
| HE-10 | Policy Enforcement | F05 | retain_pending_review |
| HE-11 | Architectural Enforcement | F05 | retain_pending_review |
| HE-12 | Quality Gate Design | F05 | retain_pending_review |
| HE-13 | Feedback Engineering | F11 | retain_pending_review |
| HE-14 | Runtime State Management | F13 | retain_pending_review |
| HE-15 | Checkpoint & Recovery | F10, F13 | retain_pending_review |
| HE-16 | Resource & Budget Control | F08 | retain_pending_review |
| HE-17 | Runtime Observability | F07 | retain_pending_review |
| HE-18 | Human Approval Mechanisms | F09 | retain_pending_review |
| HE-19 | Harness Security | F06 | retain_pending_review |
| HE-20 | Harness Testing | F02 | retain_pending_review |
| HE-21 | Harness Optimization | F03 | retain_pending_review |
| HE-22 | Harness Lifecycle Management | F04 | retain_pending_review |

### Loop Engineering (22)

| ID | Kaynak adı | Aile | Durum |
|---|---|---|---|
| LE-01 | Loop Architecture | F21 | retain_pending_review |
| LE-02 | Portable Loop Design | F01 | retain_pending_review |
| LE-03 | Planning Loop Design | F11 | retain_pending_review |
| LE-04 | Execution Loop Design | F19 | retain_pending_review |
| LE-05 | Observation Engineering | F07, F11 | retain_pending_review |
| LE-06 | Feedback Loop Design | F11 | retain_pending_review |
| LE-07 | Reflection & Self-Correction | F03, F11 | retain_pending_review |
| LE-08 | Evaluator-Optimizer Design | F03, F11 | retain_pending_review |
| LE-09 | Adaptive Planning | F11 | retain_pending_review |
| LE-10 | Task Decomposition | F11 | retain_pending_review |
| LE-11 | Progress Tracking | F07, F11 | retain_pending_review |
| LE-12 | Termination Design | F11 | retain_pending_review |
| LE-13 | Retry Strategy Design | F10, F19 | retain_pending_review |
| LE-14 | Stagnation Detection | F11 | retain_pending_review |
| LE-15 | Infinite Loop Prevention | F11 | retain_pending_review |
| LE-16 | Escalation Design | F09, F11 | retain_pending_review |
| LE-17 | Loop Budget Management | F08 | retain_pending_review |
| LE-18 | Durable Loop Design | F10, F13 | retain_pending_review |
| LE-19 | Idempotency & Side-Effect Control | F19 | retain_pending_review |
| LE-20 | Human-in-the-Loop Design | F09 | retain_pending_review |
| LE-21 | Loop Evaluation | F02 | retain_pending_review |
| LE-22 | Loop Optimization | F03 | retain_pending_review |

### Agent Engineering (24)

| ID | Kaynak adı | Aile | Durum |
|---|---|---|---|
| AE-01 | Agent Architecture | F21 | retain_pending_review |
| AE-02 | Agent Identity Design | F05, F15 | retain_pending_review |
| AE-03 | Agent Personality Design | F15 | retain_pending_review |
| AE-04 | Role & Responsibility Design | F15 | retain_pending_review |
| AE-05 | Competency Binding | F15 | retain_pending_review |
| AE-06 | Competency Validation | F02, F15 | M01 — merge_candidate |
| AE-07 | Agent Specialization | F15 | retain_pending_review |
| AE-08 | Agent Composition | F17 | retain_pending_review |
| AE-09 | Portable Agent Design | F01 | retain_pending_review |
| AE-10 | Agent Configuration | F04 | retain_pending_review |
| AE-11 | Authority Boundary Design | F05, F15 | retain_pending_review |
| AE-12 | Autonomy Design | F05, F15 | retain_pending_review |
| AE-13 | Agent Contract Design | F16 | retain_pending_review |
| AE-14 | Collaboration Design | F14 | retain_pending_review |
| AE-15 | Delegation Design | F14 | retain_pending_review |
| AE-16 | Model Selection | F15 | retain_pending_review |
| AE-17 | Agent Capability Profiling | F15 | retain_pending_review |
| AE-18 | Agent Lifecycle Management | F04 | retain_pending_review |
| AE-19 | Agent Versioning | F04 | retain_pending_review |
| AE-20 | Agent Testing & Debugging | F02, F03 | retain_pending_review |
| AE-21 | Agent Optimization | F03 | retain_pending_review |
| AE-22 | Agent Security Design | F06 | retain_pending_review |
| AE-23 | Agent Registry Management | F18 | retain_pending_review |
| AE-24 | Agent Evolution | F03, F04 | retain_pending_review |

### Orchestration Engineering (28)

| ID | Kaynak adı | Aile | Durum |
|---|---|---|---|
| OE-01 | Multi-Agent Architecture | F21 | retain_pending_review |
| OE-02 | Portable Orchestration | F01 | retain_pending_review |
| OE-03 | Hierarchical Orchestration | F21 | retain_pending_review |
| OE-04 | Workflow Engineering | F11 | retain_pending_review |
| OE-05 | Task Decomposition | F11 | retain_pending_review |
| OE-06 | Task Routing | F15, F18 | retain_pending_review |
| OE-07 | Competency-Based Assignment | F15, F18 | retain_pending_review |
| OE-08 | Delegation Engineering | F14 | retain_pending_review |
| OE-09 | Handoff Engineering | F14 | retain_pending_review |
| OE-10 | Agent Communication | F14 | retain_pending_review |
| OE-11 | Communication Protocol Design | F14, F16 | retain_pending_review |
| OE-12 | Sequential Execution | F19 | retain_pending_review |
| OE-13 | Parallel Execution | F19 | retain_pending_review |
| OE-14 | Dependency Management | F18 | retain_pending_review |
| OE-15 | Shared State Management | F13 | retain_pending_review |
| OE-16 | Concurrency Control | F13, F19 | retain_pending_review |
| OE-17 | Conflict Resolution | F17 | retain_pending_review |
| OE-18 | Result Aggregation | F17 | retain_pending_review |
| OE-19 | Dynamic Workflow Adaptation | F11 | retain_pending_review |
| OE-20 | Distributed Execution | F14, F19 | retain_pending_review |
| OE-21 | Cross-Platform Collaboration | F14 | retain_pending_review |
| OE-22 | Workload Scheduling | F08 | retain_pending_review |
| OE-23 | Resource Allocation | F08 | retain_pending_review |
| OE-24 | Orchestration Recovery | F10 | retain_pending_review |
| OE-25 | Human-in-the-Loop Coordination | F09 | retain_pending_review |
| OE-26 | Orchestration Security | F06 | retain_pending_review |
| OE-27 | Orchestration Evaluation | F02 | M03 — merge_candidate |
| OE-28 | Orchestration Optimization | F03 | retain_pending_review |

### Evaluation Engineering (30)

| ID | Kaynak adı | Aile | Durum |
|---|---|---|---|
| EE-01 | Evaluation Architecture | F02, F21 | retain_pending_review |
| EE-02 | Evaluation-Driven Development | F02 | retain_pending_review |
| EE-03 | Benchmark Engineering | F02 | retain_pending_review |
| EE-04 | Dataset Engineering | F02 | retain_pending_review |
| EE-05 | Golden Dataset Design | F02 | retain_pending_review |
| EE-06 | Rubric Engineering | F02 | retain_pending_review |
| EE-07 | Deterministic Grading | F02 | retain_pending_review |
| EE-08 | LLM-as-a-Judge | F02 | retain_pending_review |
| EE-09 | Human Evaluation | F02 | retain_pending_review |
| EE-10 | Outcome Evaluation | F02 | retain_pending_review |
| EE-11 | Trajectory Evaluation | F02 | retain_pending_review |
| EE-12 | Competency Validation | F02, F15 | M01 — merge_candidate |
| EE-13 | Agent Certification | F02, F15 | retain_pending_review |
| EE-14 | Regression Evaluation | F02 | retain_pending_review |
| EE-15 | Cross-Platform Evaluation | F01, F02 | retain_pending_review |
| EE-16 | Model Evaluation | F02, F15 | retain_pending_review |
| EE-17 | Skill Evaluation | F02 | M02 — merge_candidate |
| EE-18 | Tool Usage Evaluation | F02 | retain_pending_review |
| EE-19 | Context Evaluation | F02 | M04 — blocked_candidate |
| EE-20 | Security Evaluation | F02 | retain_pending_review |
| EE-21 | Adversarial Evaluation | F02 | retain_pending_review |
| EE-22 | Team Evaluation | F02 | M03 — merge_candidate |
| EE-23 | Statistical Evaluation | F02 | retain_pending_review |
| EE-24 | Evaluator Calibration | F02 | retain_pending_review |
| EE-25 | Benchmark Integrity | F02, F06 | retain_pending_review |
| EE-26 | Continuous Evaluation | F02 | retain_pending_review |
| EE-27 | Evaluation Observability | F02, F07 | retain_pending_review |
| EE-28 | Cost & Performance Evaluation | F02, F03 | retain_pending_review |
| EE-29 | Evaluation Failure Analysis | F02, F03 | retain_pending_review |
| EE-30 | Evaluation Lifecycle Management | F04 | retain_pending_review |

### Memory Engineering (28)

| ID | Kaynak adı | Aile | Durum |
|---|---|---|---|
| ME-01 | Memory Architecture | F21 | retain_pending_review |
| ME-02 | Portable Memory Design | F01 | retain_pending_review |
| ME-03 | Working Memory Management | F13 | retain_pending_review |
| ME-04 | Episodic Memory Engineering | F20 | retain_pending_review |
| ME-05 | Semantic Memory Engineering | F20 | retain_pending_review |
| ME-06 | Procedural Memory Engineering | F20 | retain_pending_review |
| ME-07 | Organizational Memory | F20 | retain_pending_review |
| ME-08 | Memory Extraction | F20 | retain_pending_review |
| ME-09 | Memory Encoding | F16, F20 | retain_pending_review |
| ME-10 | Memory Persistence | F13 | retain_pending_review |
| ME-11 | Memory Retrieval | F12 | retain_pending_review |
| ME-12 | Memory Ranking | F12 | retain_pending_review |
| ME-13 | Memory Consolidation | F20 | retain_pending_review |
| ME-14 | Memory Deduplication | F20 | retain_pending_review |
| ME-15 | Memory Conflict Resolution | F20 | retain_pending_review |
| ME-16 | Memory Freshness | F20 | retain_pending_review |
| ME-17 | Memory Provenance | F06, F20 | retain_pending_review |
| ME-18 | Memory Forgetting | F20 | retain_pending_review |
| ME-19 | Memory Isolation | F13 | retain_pending_review |
| ME-20 | Memory Sharing | F13 | retain_pending_review |
| ME-21 | Memory Governance | F20 | retain_pending_review |
| ME-22 | Memory Security | F06 | retain_pending_review |
| ME-23 | Memory Poisoning Prevention | F20 | retain_pending_review |
| ME-24 | Memory Recovery | F10 | retain_pending_review |
| ME-25 | Cross-Platform Memory Migration | F13 | retain_pending_review |
| ME-26 | Continuous Learning Design | F03, F20 | retain_pending_review |
| ME-27 | Memory Evaluation | F02 | retain_pending_review |
| ME-28 | Memory Lifecycle Management | F04 | retain_pending_review |

### Knowledge Engineering (30)

| ID | Kaynak adı | Aile | Durum |
|---|---|---|---|
| KE-01 | Knowledge Architecture | F21 | retain_pending_review |
| KE-02 | Portable Knowledge Design | F01 | retain_pending_review |
| KE-03 | Knowledge Acquisition | F20 | retain_pending_review |
| KE-04 | Knowledge Extraction | F20 | retain_pending_review |
| KE-05 | Knowledge Representation | F16, F20 | retain_pending_review |
| KE-06 | Knowledge Taxonomy | F20 | retain_pending_review |
| KE-07 | Ontology Engineering | F20 | retain_pending_review |
| KE-08 | Knowledge Graph Engineering | F20 | retain_pending_review |
| KE-09 | Knowledge Base Engineering | F18, F20 | retain_pending_review |
| KE-10 | Documentation Engineering | F20 | retain_pending_review |
| KE-11 | Knowledge Ingestion | F20 | retain_pending_review |
| KE-12 | Knowledge Chunking | F12, F20 | retain_pending_review |
| KE-13 | Knowledge Indexing | F12, F20 | retain_pending_review |
| KE-14 | Metadata Engineering | F16, F20 | retain_pending_review |
| KE-15 | RAG Engineering | F12 | retain_pending_review |
| KE-16 | Semantic Retrieval | F12 | retain_pending_review |
| KE-17 | Hybrid Retrieval | F12 | retain_pending_review |
| KE-18 | Knowledge Grounding | F20 | retain_pending_review |
| KE-19 | Knowledge Provenance | F06, F20 | retain_pending_review |
| KE-20 | Knowledge Validation | F20 | retain_pending_review |
| KE-21 | Knowledge Authority Management | F20 | retain_pending_review |
| KE-22 | Knowledge Versioning | F04 | retain_pending_review |
| KE-23 | Knowledge Freshness | F20 | retain_pending_review |
| KE-24 | Knowledge Conflict Resolution | F20 | retain_pending_review |
| KE-25 | Knowledge Promotion | F20 | retain_pending_review |
| KE-26 | Knowledge Governance | F20 | retain_pending_review |
| KE-27 | Knowledge Security | F06 | retain_pending_review |
| KE-28 | Knowledge Gap Analysis | F20 | retain_pending_review |
| KE-29 | Knowledge Evaluation | F02 | retain_pending_review |
| KE-30 | Knowledge Lifecycle Management | F04 | retain_pending_review |

### Tool Engineering (32)

| ID | Kaynak adı | Aile | Durum |
|---|---|---|---|
| TE-01 | Tool Architecture | F21 | retain_pending_review |
| TE-02 | Portable Tool Design | F01 | retain_pending_review |
| TE-03 | Tool Contract Design | F16 | retain_pending_review |
| TE-04 | Tool Schema Engineering | F16 | retain_pending_review |
| TE-05 | Tool Description Engineering | F16 | retain_pending_review |
| TE-06 | Tool Granularity Design | F18 | retain_pending_review |
| TE-07 | Function Calling Engineering | F19 | retain_pending_review |
| TE-08 | MCP Engineering | F19 | retain_pending_review |
| TE-09 | API Integration Engineering | F19 | retain_pending_review |
| TE-10 | CLI Integration Engineering | F19 | retain_pending_review |
| TE-11 | Tool Adapter Engineering | F01 | retain_pending_review |
| TE-12 | Tool Registry Management | F18 | retain_pending_review |
| TE-13 | Tool Discovery | F18 | retain_pending_review |
| TE-14 | Tool Selection | F18 | retain_pending_review |
| TE-15 | Tool Composition | F17 | retain_pending_review |
| TE-16 | Tool Permission Design | F05 | retain_pending_review |
| TE-17 | Tool Authentication | F05 | retain_pending_review |
| TE-18 | Tool Authorization | F05 | retain_pending_review |
| TE-19 | Tool Security | F06 | retain_pending_review |
| TE-20 | Tool Input Validation | F19 | retain_pending_review |
| TE-21 | Tool Output Validation | F19 | retain_pending_review |
| TE-22 | Tool Error Engineering | F10, F19 | retain_pending_review |
| TE-23 | Tool Idempotency | F19 | retain_pending_review |
| TE-24 | Tool Side-Effect Management | F19 | retain_pending_review |
| TE-25 | Tool Resource Management | F08 | retain_pending_review |
| TE-26 | Tool Observability | F07 | retain_pending_review |
| TE-27 | Tool Testing & Mocking | F02, F19 | retain_pending_review |
| TE-28 | Tool Evaluation | F02 | retain_pending_review |
| TE-29 | Tool Optimization | F03 | retain_pending_review |
| TE-30 | Tool Versioning | F04 | retain_pending_review |
| TE-31 | Tool Supply Chain Security | F06 | retain_pending_review |
| TE-32 | Tool Lifecycle Management | F04 | retain_pending_review |

### Skill Engineering (28)

| ID | Kaynak adı | Aile | Durum |
|---|---|---|---|
| SE-01 | Skill Architecture | F21 | retain_pending_review |
| SE-02 | Portable Skill Design | F01 | retain_pending_review |
| SE-03 | Agent Skills Standard | F01 | retain_pending_review |
| SE-04 | Skill Authoring | F17 | retain_pending_review |
| SE-05 | Skill Granularity Design | F18 | retain_pending_review |
| SE-06 | Skill Contract Design | F16 | retain_pending_review |
| SE-07 | Skill Metadata Engineering | F16 | retain_pending_review |
| SE-08 | Skill Description Engineering | F16 | retain_pending_review |
| SE-09 | Skill Discovery | F18 | retain_pending_review |
| SE-10 | Skill Selection | F18 | retain_pending_review |
| SE-11 | Progressive Disclosure | F12 | retain_pending_review |
| SE-12 | Skill Composition | F17 | retain_pending_review |
| SE-13 | Skill Dependency Management | F18 | retain_pending_review |
| SE-14 | Skill Parameterization | F17 | retain_pending_review |
| SE-15 | Skill Resource Engineering | F18, F20 | retain_pending_review |
| SE-16 | Skill Script Engineering | F19 | retain_pending_review |
| SE-17 | Skill Template Engineering | F16, F17 | retain_pending_review |
| SE-18 | Skill Tool Binding | F17 | retain_pending_review |
| SE-19 | Skill Competency Binding | F15 | retain_pending_review |
| SE-20 | Skill Conflict Resolution | F17 | retain_pending_review |
| SE-21 | Skill Security | F06 | retain_pending_review |
| SE-22 | Skill Supply Chain Security | F06 | retain_pending_review |
| SE-23 | Skill Registry Management | F18 | retain_pending_review |
| SE-24 | Skill Versioning | F04 | retain_pending_review |
| SE-25 | Skill Evaluation | F02 | M02 — merge_candidate |
| SE-26 | Skill Optimization | F03 | retain_pending_review |
| SE-27 | Skill Evolution | F03, F04 | retain_pending_review |
| SE-28 | Skill Lifecycle Management | F04 | retain_pending_review |

### Guardrail Engineering (30)

| ID | Kaynak adı | Aile | Durum |
|---|---|---|---|
| GE-01 | Guardrail Architecture | F06, F21 | retain_pending_review |
| GE-02 | Portable Guardrail Design | F01 | retain_pending_review |
| GE-03 | Defense in Depth | F06 | retain_pending_review |
| GE-04 | Agent Threat Modeling | F06 | retain_pending_review |
| GE-05 | Input Guardrails | F06, F19 | retain_pending_review |
| GE-06 | Output Guardrails | F06, F19 | retain_pending_review |
| GE-07 | Runtime Guardrails | F05, F06 | retain_pending_review |
| GE-08 | Prompt Injection Defense | F06 | retain_pending_review |
| GE-09 | Goal Integrity Protection | F06, F11 | retain_pending_review |
| GE-10 | Policy as Code | F05 | retain_pending_review |
| GE-11 | Agent Identity Management | F05 | retain_pending_review |
| GE-12 | Access Control Engineering | F05 | retain_pending_review |
| GE-13 | Least Privilege Engineering | F05 | retain_pending_review |
| GE-14 | Zero Trust Engineering | F05 | retain_pending_review |
| GE-15 | Action Risk Assessment | F05, F19 | retain_pending_review |
| GE-16 | Data Loss Prevention | F06 | retain_pending_review |
| GE-17 | Credential & Secret Protection | F06 | retain_pending_review |
| GE-18 | Human Approval Design | F09 | retain_pending_review |
| GE-19 | Behavioral Drift Detection | F07, F11 | retain_pending_review |
| GE-20 | Blast Radius Control | F06, F13 | retain_pending_review |
| GE-21 | Kill Switch Engineering | F10, F11 | retain_pending_review |
| GE-22 | Multi-Agent Security | F06, F14 | retain_pending_review |
| GE-23 | Memory & Context Protection | F06 | retain_pending_review |
| GE-24 | Agent Supply Chain Security | F06 | retain_pending_review |
| GE-25 | Agent Red Teaming | F02 | retain_pending_review |
| GE-26 | Security Incident Response | F10 | retain_pending_review |
| GE-27 | Security Auditability | F07 | retain_pending_review |
| GE-28 | Guardrail Evaluation | F02 | retain_pending_review |
| GE-29 | Guardrail Optimization | F03 | retain_pending_review |
| GE-30 | Guardrail Lifecycle Management | F04 | retain_pending_review |

### AgentOps & Observability (34)

| ID | Kaynak adı | Aile | Durum |
|---|---|---|---|
| AO-01 | AgentOps Architecture | F21 | retain_pending_review |
| AO-02 | Portable Agent Operations | F01 | retain_pending_review |
| AO-03 | Agent Deployment Engineering | F04 | retain_pending_review |
| AO-04 | Agent Release Management | F04 | retain_pending_review |
| AO-05 | Configuration Management | F04 | retain_pending_review |
| AO-06 | Environment Management | F04, F13 | retain_pending_review |
| AO-07 | Agent Fleet Management | F04, F18 | retain_pending_review |
| AO-08 | LLMOps Engineering | F04, F15 | retain_pending_review |
| AO-09 | Model Lifecycle Management | F04 | retain_pending_review |
| AO-10 | Model Routing | F04, F15 | retain_pending_review |
| AO-11 | Model Fallback Engineering | F01, F04, F10, F15 | retain_pending_review |
| AO-12 | Observability Architecture | F07, F21 | retain_pending_review |
| AO-13 | Distributed Tracing | F07 | retain_pending_review |
| AO-14 | Structured Logging | F07 | retain_pending_review |
| AO-15 | Metrics Engineering | F07 | retain_pending_review |
| AO-16 | OpenTelemetry Engineering | F07 | retain_pending_review |
| AO-17 | Agent Health Monitoring | F07, F11 | retain_pending_review |
| AO-18 | Alerting Engineering | F07, F11 | retain_pending_review |
| AO-19 | SLI & SLO Engineering | F02 | retain_pending_review |
| AO-20 | Error Budget Management | F08 | retain_pending_review |
| AO-21 | Agent Reliability Engineering | F02 | retain_pending_review |
| AO-22 | Capacity Planning | F08 | retain_pending_review |
| AO-23 | Performance Engineering | F03 | retain_pending_review |
| AO-24 | AI FinOps | F08 | retain_pending_review |
| AO-25 | Token Analytics | F08 | retain_pending_review |
| AO-26 | Cost Allocation | F08 | retain_pending_review |
| AO-27 | Budget Enforcement | F08 | retain_pending_review |
| AO-28 | Canary Deployment | F04 | retain_pending_review |
| AO-29 | Rollback Engineering | F04, F10 | retain_pending_review |
| AO-30 | Operational Incident Management | F10 | retain_pending_review |
| AO-31 | Disaster Recovery | F10 | retain_pending_review |
| AO-32 | Configuration Drift Detection | F04, F07 | retain_pending_review |
| AO-33 | Operational Security | F05, F06 | retain_pending_review |
| AO-34 | Continuous Improvement | F03 | retain_pending_review |

## 6. Açık konular ve geçiş kriteri

- S01–S06 (1.14.1 raporu) açık kalır. PE/CE/HE 61 ID özet kaynaklı; Agent Anatomy ve A0–A4 eksik; Effective Permission ifadeleri 1.14.3/7’de incelenir. AO-21 reliability olarak korunur. Özgün sohbet doğrulaması bu iterasyonda yapılmadı.
- Aile sayısı 21, 28 tematik grubun amaç bazlı düzenlenmesiyle elde edilmiş öneridir; ontoloji veya optimum aile sayısı kanıtı değildir. Tüm olası 60.031 çift için ayrı semantik analiz yapılmadı.
- Ortak çekirdeklerin genel yazılım mühendisliği ve management kataloglarıyla örtüşmesi 03–05’te değerlendirilir. Bu aşama dışındaki kataloglar üzerinde karar alınmaz.
- M01–M05 kapsam farklarının kapanması, gerekli source evidence, bağımsızlık ve güvenlik kontrolü gereklidir. Onay 1.14.2 önerilerini sonraki sınır analizine girdi yapar; nihai merge veya ownership değildir.

## 7. Checkpoint

| Alan | Sonuç |
|---|---|
| Aktif aşama | 02 — IN_PROGRESS |
| Aktif iterasyon | 1.14.2 — AWAITING_APPROVAL |
| Son onaylı iterasyon | 1.14.1 |
| Aile önerisi | 21 |
| Kaynak ID kapsaması | 347/347 |
| Merge adayları | 5 çift (3 inceleme adayı, 2 kaynak bloklu) |
| Uygulanan merge / silme / yeni ID / owner / priority | 0 / 0 / 0 / 0 / 0 |
| Sonraki iterasyon | 1.14.3 — Discipline Boundary Refinement (yalnız kullanıcı onayıyla) |

Bu rapor kullanıcı onayı bekler. Kalıcı proje kaynağına yazılmadı; güncel status ve onaylı rapor kullanıcı tarafından projeye eklenmelidir.

## 8. Kullanıcı onayı

02 sohbeti, 2026-12-13: “Bunu da onaylıyorum ama bundan sonraki işlemleri bana detaylıca anlatmana gerek yok. Gerekli dökümanları oluştur ve bana özet geç. CodeBears 02'deki bütün işlemleri bitirene kadar sıralı şekilde yapabilirsin”

1.14.2 aile/strateji önerileri onaylandı. Bölüm 7 tarihsel inceleme checkpoint’idir. M01–M05 aday statüsü nihai merge onayı değildir. 1.14.3–9 çalışmalarının sıralı hazırlanması yetkilendirildi; sonuçların nihai kabulü ayrıca kaydedilir.
