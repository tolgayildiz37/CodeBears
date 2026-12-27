# CodeBears — AI Engineering Discipline Catalog

**Doküman:** CB-CAT-AI-DISC · **Sürüm:** 1.0 · **Tarih:** 2026-12-13
**Durum:** APPROVED — 1.14.1–9 tasarım onayı tamamlandı.
**Onay:** 02 sohbeti, 2026-12-13: “02 aşamasını onaylıyorum fakat 03'e geçme”.

## 1. Catalog authority

Bu katalog AI Engineering kapsamının onaylanmış konsolidasyon tasarımıdır. Baseline `AI-ENGINEERING-DISCIPLINE-CATALOG.md` ve `AI-ENGINEERING-COMPETENCY-CATALOG.yaml` değişmeden tarihsel kaynak olarak saklanır. v1.0 bu katalog discipline boundary için, eşlik eden YAML competency definition/mapping/priority için, dependency graph ve deliverable registry kendi alanında SSOT olarak kullanılır. Önceden onaylanmış mimari/güvenlik prensipleri değişmez. Ayrıntılı özgün yöntem, tool örneği, deliverable ve kalite kriterleri arşivdeki source refs üzerinden korunur; onaylanmış değişiklikler rapordaki mapping ile izlenir.

13 disiplin / 347 source ID / 345 canonical competency / 21 competency family / 19 shared contract. 2 kaynak ID alias; 0 kaynaksız yeni competency. P0–P3 onaylı tasarım önceliği, L1–L5 doğrulanmış yetkinlik seviyesi değildir.

## 2. Discipline inventory

| ID | Discipline | Canonical count |
|---|---|---:|
| CB-DISC-AI-001 | Prompt Engineering | 18 |
| CB-DISC-AI-002 | Context Engineering | 21 |
| CB-DISC-AI-003 | Harness Engineering | 22 |
| CB-DISC-AI-004 | Loop Engineering | 22 |
| CB-DISC-AI-005 | Agent Engineering | 23 |
| CB-DISC-AI-006 | Orchestration Engineering | 28 |
| CB-DISC-AI-007 | Evaluation Engineering | 30 |
| CB-DISC-AI-008 | Memory Engineering | 28 |
| CB-DISC-AI-009 | Knowledge Engineering | 30 |
| CB-DISC-AI-010 | Tool Engineering | 32 |
| CB-DISC-AI-011 | Skill Engineering | 27 |
| CB-DISC-AI-012 | Guardrail Engineering | 30 |
| CB-DISC-AI-013 | AgentOps & Observability | 34 |

## 3. Discipline definitions

### CB-DISC-AI-001 — Prompt Engineering
**Purpose:** Talimat davranışını tasarlamak ve platforma eşlemek.
**Scope & Responsibilities:** Canonical instruction, hierarchy, composition, persona uygulaması, constraints, output, prompt eval/debug.
**Out of Scope:** Agent kimliği/rolü (AE), prosedür paketi (SE), context assembly (CE), teknik güvenlik yaptırımı (HE/GE), bağımsız sertifika (EE).
**Primary outcome:** Prompt schema, library, mapping ve prompt regression girdisi.
**Competencies:** 18 canonical; P0 8, P1 9, P2 1, P3 0. Ayrıntılı ID/definition/owner/priority YAML kaynağında.
**Methods & Tools:** Baseline `CB-DISC-AI-001` → Methodologies, Tools & Design Decisions (v0.2); örnekler ve teknoloji adayları kesinleşmiş implementasyon değildir.
**Deliverables:** DLV-PE-* registry profilleri; ortak contract refs registry içinde.
**Quality Criteria (baseline):** Instruction adherence, task success, output compliance, consistency, security, efficiency, regression, portability, instruction fidelity, cross-platform behavioral consistency.
**Dependencies & Anti-patterns (baseline):** Agent Engineering rolü tanımlar; Context Engineering doğru bilgiyi sağlar; Harness ve Guardrail kuralları uygular; Evaluation sonuçları ölçer; Skill Engineering prosedür talimatlarını kullanır. Kaçınılacaklar: persona ile uzmanlık varsayımı, prompt-only enforcement, çelişen ve tekrarlanan talimatlar, belirsiz constraints, gereksiz uzun prompt, Platform-Specific Prompt Coupling. İlk üç disipline ait anti-pattern açıklamaları özet temellidir; özgün listenin tam metni doğrulanmalıdır.
**Refined dependencies:** `AI-ENGINEERING-DEPENDENCY-GRAPH.yaml` consumer `PE`; bağımsızlık ve protected control plane saklı.
**Provenance:** baseline CB-DISC-AI-001, İterasyon 1.1, v0.2.

### CB-DISC-AI-002 — Context Engineering
**Purpose:** Görev için yetkili, doğru ve yeterli bağlamı hazırlamak.
**Scope & Responsibilities:** Selection, prioritization, assembly, retrieval koordinasyonu, compaction, budget, snapshot/handoff, context güvenliği.
**Out of Scope:** Kaynak knowledge/memory yazma ve otorite (KE/ME), task ownership handoff (OE), runtime state (HE), güvenlik kararı (GE).
**Primary outcome:** Kaynak referanslı context snapshot, budget ve handoff.
**Competencies:** 21 canonical; P0 9, P1 12, P2 0, P3 0. Ayrıntılı ID/definition/owner/priority YAML kaynağında.
**Methods & Tools:** Baseline `CB-DISC-AI-002` → Methodologies, Tools & Design Decisions (v0.2); örnekler ve teknoloji adayları kesinleşmiş implementasyon değildir.
**Deliverables:** DLV-CE-* registry profilleri; ortak contract refs registry içinde.
**Quality Criteria (baseline):** Relevance, completeness, accuracy, freshness, efficiency, retrieval precision/recall, handoff fidelity, compaction fidelity, leakage, portability, session recovery accuracy.
**Dependencies & Anti-patterns (baseline):** Knowledge ve Memory kaynakları, Prompt talimat önceliği, Guardrail erişim sınırları, Harness runtime, Orchestration handoff ve Evaluation metrikleri. Kaçınılacaklar: bütün veriyi context'e yükleme, ilgisiz/eski bilgi, doğrulanmamış kaynak, critical bilgiyi kaybeden compaction, bağlam sızıntısı, Platform Memory Lock-In. Özgün listenin tam metni doğrulanmalıdır.
**Refined dependencies:** `AI-ENGINEERING-DEPENDENCY-GRAPH.yaml` consumer `CE`; bağımsızlık ve protected control plane saklı.
**Provenance:** baseline CB-DISC-AI-002, İterasyon 1.2, v0.2.

### CB-DISC-AI-003 — Harness Engineering
**Purpose:** Güvenli ve taşınabilir yürütme kontrol düzlemi bağlantısını sağlamak.
**Scope & Responsibilities:** Capability check, adapter, sandbox, workspace, tool execution, teknik policy/permission/approval/gate, runtime state, checkpoint, kaynak limiti.
**Out of Scope:** Politikayı değiştirme/onaylama (governance/GE), task planı (LE), workflow (OE), tool business logic (TE), bağımsız değerlendirme (EE), ortam işletimi (AO).
**Primary outcome:** Execution profile, enforcement sonucu, checkpoint ve evidence.
**Competencies:** 22 canonical; P0 17, P1 4, P2 1, P3 0. Ayrıntılı ID/definition/owner/priority YAML kaynağında.
**Methods & Tools:** Baseline `CB-DISC-AI-003` → Methodologies, Tools & Design Decisions (v0.1); örnekler ve teknoloji adayları kesinleşmiş implementasyon değildir.
**Deliverables:** DLV-HE-* registry profilleri; ortak contract refs registry içinde.
**Quality Criteria (baseline):** Execution success, policy violations, enforcement coverage, unauthorized actions, quality gate coverage, failure detection, recovery, checkpoint integrity, platform conformance, overhead, resource efficiency, audit completeness.
**Dependencies & Anti-patterns (baseline):** Guardrail ve governance politikaları; Tool contract; Context/Loop runtime; Evaluation kriterleri ve evidence; AgentOps dağıtım ve izleme. Kaçınılacaklar: prompt-only enforcement, unrestricted execution, platform lock-in, silent degradation, self-certification, unbounded execution, mutable guardrails, workspace collision, nonrecoverable execution, overengineering.
**Refined dependencies:** `AI-ENGINEERING-DEPENDENCY-GRAPH.yaml` consumer `HE`; bağımsızlık ve protected control plane saklı.
**Provenance:** baseline CB-DISC-AI-003, İterasyon 1.3, v0.1.

### CB-DISC-AI-004 — Loop Engineering
**Purpose:** Tek agent görevini sınırlı ve doğrulanabilir döngüyle yürütme tasarımı.
**Scope & Responsibilities:** Plan/adım, observe, adapt, retry, progress, termination, budget, pause/resume/escalation, side-effect awareness.
**Out of Scope:** Agentlar arası iş dağıtımı (OE), runtime enforcement (HE), tool idempotency (TE), bağımsız başarı kararı (EE).
**Primary outcome:** Loop state machine, limit, termination ve retry stratejisi.
**Competencies:** 22 canonical; P0 13, P1 7, P2 2, P3 0. Ayrıntılı ID/definition/owner/priority YAML kaynağında.
**Methods & Tools:** Baseline `CB-DISC-AI-004` → Methodologies, Tools & Design Decisions (v0.1); örnekler ve teknoloji adayları kesinleşmiş implementasyon değildir.
**Deliverables:** DLV-LE-* registry profilleri; ortak contract refs registry içinde.
**Quality Criteria (baseline):** Task Completion Rate; Average Iterations; First-Pass Success Rate; Correction Success Rate; Progress Efficiency; Stagnation Rate; Retry Efficiency; False Completion Rate; Termination Accuracy; Escalation Accuracy; Loop Recovery Rate; Cross-Platform Conformance; Cost per Successful Task.
**Dependencies & Anti-patterns (baseline):** Harness uygular; Evaluation başarı kriterlerini belirler; Context ve Memory bağlamı korur; Tool işlem yapar; Orchestration agent'lar arası görevleri koordine eder; Guardrail sınırları uygular. Anti-patterns: Infinite Loop, Blind Retry, False Completion, Premature Termination, Unbounded Reflection, Self-Approval, Goal Drift, Retry Side Effects, Loop Lock-In, Moving Acceptance Criteria, Uncontrolled Nested Loops, Unnecessary Agent Loops.
**Refined dependencies:** `AI-ENGINEERING-DEPENDENCY-GRAPH.yaml` consumer `LE`; bağımsızlık ve protected control plane saklı.
**Provenance:** baseline CB-DISC-AI-004, İterasyon 1.4, v0.1.

### CB-DISC-AI-005 — Agent Engineering
**Purpose:** Sanal personelin taşınabilir tanımını ve gerekli yetkinlik profilini tasarlamak.
**Scope & Responsibilities:** Identity, personality, role, binding, agent composition/config, authority/autonomy sınırı, model seçim kriteri, registry ve lifecycle.
**Out of Scope:** Security principal doğrulaması (GE), bağımsız competency validation/certification (EE), runtime routing/deployment (AO), görev atama (OE).
**Primary outcome:** Canonical agent definition, required competency profile, evidence reference ve deployment gereksinimleri.
**Competencies:** 23 canonical; P0 12, P1 9, P2 2, P3 0. Ayrıntılı ID/definition/owner/priority YAML kaynağında.
**Methods & Tools:** Baseline `CB-DISC-AI-005` → Methodologies, Tools & Design Decisions (v0.1); örnekler ve teknoloji adayları kesinleşmiş implementasyon değildir.
**Deliverables:** DLV-AE-* registry profilleri; ortak contract refs registry içinde.
**Quality Criteria (baseline):** Role Adherence; Competency Coverage; Competency Validation Rate; Task Success Rate; Behavioral Consistency; Authority Compliance; Autonomy Compliance; Collaboration Effectiveness; Contract Compliance; Agent Portability; Regression Rate; Cost per Successful Task; Escalation Accuracy; Human Intervention Rate.
**Dependencies & Anti-patterns (baseline):** Prompt, Context, Harness, Loop, Skill, Tool, Knowledge, Memory, Guardrail, Evaluation, Orchestration, AgentOps ve ileride Organizational Design. Anti-patterns: Persona Inflation, God Agent, Agent Proliferation, Role Ambiguity, Authority Inflation, Unvalidated Competency, Agent Duplication, Platform-Coupled Identity, Uncontrolled Agent Evolution, Session-Dependent Identity, Self-Certification, Autonomy Without Accountability.
**Refined dependencies:** `AI-ENGINEERING-DEPENDENCY-GRAPH.yaml` consumer `AE`; bağımsızlık ve protected control plane saklı.
**Provenance:** baseline CB-DISC-AI-005, İterasyon 1.5, v0.1.

### CB-DISC-AI-006 — Orchestration Engineering
**Purpose:** Agentlar arası görev sahipliği, bağımlılık ve koordinasyonu tasarlamak.
**Scope & Responsibilities:** Workflow, routing, delegation/handoff, messaging, DAG, shared state, concurrency, scheduling, allocation, recovery.
**Out of Scope:** Agent içi loop (LE), context içeriği (CE), izin genişletme (GE), gerçek tool yürütme (HE/TE), bağımsız takım değerlendirmesi (EE).
**Primary outcome:** Workflow/task contract, ownership transition ve koordinasyon evidence.
**Competencies:** 28 canonical; P0 12, P1 10, P2 4, P3 2. Ayrıntılı ID/definition/owner/priority YAML kaynağında.
**Methods & Tools:** Baseline `CB-DISC-AI-006` → Methodologies, Tools & Design Decisions (v0.1); örnekler ve teknoloji adayları kesinleşmiş implementasyon değildir.
**Deliverables:** DLV-OE-* registry profilleri; ortak contract refs registry içinde.
**Quality Criteria (baseline):** Workflow Success Rate; Routing Accuracy; Delegation Success Rate; Handoff Fidelity; Dependency Violation Rate; State Consistency; Parallel Execution Efficiency; Conflict Rate; Conflict Resolution Rate; Duplicate Work Rate; Orchestration Overhead; Cross-Platform Success Rate; Workflow Recovery Rate; End-to-End Delivery Time; Cost per Successful Workflow; Unauthorized Delegation Rate.
**Dependencies & Anti-patterns (baseline):** Agent profiles/competencies, Context handoff, Harness, Loop, Guardrail, Evaluation, AgentOps ve governance. Anti-patterns: God Orchestrator, LLM-Only Orchestration, Unbounded Delegation, Circular Delegation, Agent Proliferation, Communication Flooding, Shared State Corruption, Uncontrolled Parallelism, Authority Bypass, Consensus Fallacy, Orchestration Lock-In, Orphaned Tasks, Duplicate Execution, Management Overhead.
**Refined dependencies:** `AI-ENGINEERING-DEPENDENCY-GRAPH.yaml` consumer `OE`; bağımsızlık ve protected control plane saklı.
**Provenance:** baseline CB-DISC-AI-006, İterasyon 1.6, v0.1.

### CB-DISC-AI-007 — Evaluation Engineering
**Purpose:** Yetkinlik ve bileşen sonuçlarını ölçülebilir, bağımsız kanıtla değerlendirmek.
**Scope & Responsibilities:** Rubric, dataset, benchmark, grader, outcome/trajectory, regression, competency validation, certification evidence, cross-platform ve team evaluation.
**Out of Scope:** Üreticinin self-approval’ı, güvenlik gate bypass, domain implementasyonu, SLO işletimi (AO). İnsan/ yetkili onay sertifikasyonun parçası.
**Primary outcome:** Evaluation spec, evidence report ve sertifikasyon önerisi/kararı için yetkili kayıt.
**Competencies:** 30 canonical; P0 16, P1 12, P2 2, P3 0. Ayrıntılı ID/definition/owner/priority YAML kaynağında.
**Methods & Tools:** Baseline `CB-DISC-AI-007` → Methodologies, Tools & Design Decisions (v0.1); örnekler ve teknoloji adayları kesinleşmiş implementasyon değildir.
**Deliverables:** DLV-EE-* registry profilleri; ortak contract refs registry içinde.
**Quality Criteria (baseline):** Evaluation Coverage; Competency Validation Rate; Task Success Rate; Grader Accuracy; Evaluator Agreement; False Positive Rate (başarısız sonucu başarılı sayma); False Negative Rate; Regression Detection Rate; Benchmark Contamination Rate; Evaluation Reproducibility; Evidence Completeness; Security Violation Detection Rate; Certification Coverage; Cross-Platform Consistency; Evaluation Cost; Evaluation Duration; Production Correlation.
**Dependencies & Anti-patterns (baseline):** Bütün disiplinler değerlendirme hedefi sağlar; Harness enforcement, Guardrail güvenlik, AgentOps operasyonel ölçüm, governance yetkili sertifika. Anti-patterns: Vibe-Based Evaluation, Self-Certification, Single-Trial Evaluation, Benchmark Overfitting, Dataset Leakage, Reward Hacking, Judge Bias, Uncalibrated Judges, Metric Gaming, Outcome-Only Evaluation, Trajectory Overconstraint, Average Score Fallacy, Static Certification, Platform Bias, Evaluation Overengineering.
**Refined dependencies:** `AI-ENGINEERING-DEPENDENCY-GRAPH.yaml` consumer `EE`; bağımsızlık ve protected control plane saklı.
**Provenance:** baseline CB-DISC-AI-007, İterasyon 1.7, v0.1.

### CB-DISC-AI-008 — Memory Engineering
**Purpose:** Deneyimi güvenli ve yeniden kullanılabilir hafızaya dönüştürmek.
**Scope & Responsibilities:** Working/episodic/semantic/procedural memory, extraction, ranking, retention, sharing, provenance, promotion adayı, recovery.
**Out of Scope:** Normatif bilgi/policy onayı (KE/governance), görev context assembly (CE), skill sürüm onayı (SE/governance).
**Primary outcome:** Doğrulanabilir memory record, retrieval ve lesson proposal.
**Competencies:** 28 canonical; P0 5, P1 16, P2 6, P3 1. Ayrıntılı ID/definition/owner/priority YAML kaynağında.
**Methods & Tools:** Baseline `CB-DISC-AI-008` → Methodologies, Tools & Design Decisions (v0.1); örnekler ve teknoloji adayları kesinleşmiş implementasyon değildir.
**Deliverables:** DLV-ME-* registry profilleri; ortak contract refs registry içinde.
**Quality Criteria (baseline):** Memory Accuracy; Memory Relevance; Memory Freshness; Retrieval Precision; Retrieval Recall; Memory Utilization Rate; Memory Reuse Success Rate; Consolidation Fidelity; Duplicate Memory Rate; Memory Conflict Rate; Stale Memory Rate; Memory Poisoning Detection Rate; Memory Leakage Rate; Provenance Coverage; Cross-Platform Recall Fidelity; Learning Effectiveness; Memory Storage Efficiency; Memory-Induced Regression Rate. Memory on/off karşılaştırması önerilir.
**Dependencies & Anti-patterns (baseline):** Context seçer; Knowledge doğrulanmış kurumsal bilgiyi yönetir; Skill onaylı prosedürü paketler; Evaluation etkiyi ölçer; Guardrail/Harness erişimi ve güvenliği sağlar; Agent profil, Loop extraction, Orchestration paylaşım. Anti-patterns: Remember Everything, Memory Dumping, Memory Pollution, Memory Poisoning, Blind Memory Trust, Stale Memory, Uncontrolled Self-Learning, Memory-Based Authority Escalation, Memory Lock-In, Cross-Project Leakage, Memory Duplication, Premature Generalization, Memory as Policy, Evidence-Free Memory, Irreversible Memory Changes, Memory Overengineering.
**Refined dependencies:** `AI-ENGINEERING-DEPENDENCY-GRAPH.yaml` consumer `ME`; bağımsızlık ve protected control plane saklı.
**Provenance:** baseline CB-DISC-AI-008, İterasyon 1.8, v0.1.

### CB-DISC-AI-009 — Knowledge Engineering
**Purpose:** Yetkili kurumsal bilgi kaynaklarını ve doğrulanabilir erişimi yönetmek.
**Scope & Responsibilities:** Taxonomy, ontology, documentation, ingestion, indexing, retrieval, authority, versioning, provenance, promotion/validation.
**Out of Scope:** Geçmiş deneyim store (ME), anlık bağlam (CE), onaylı iş prosedürü paketi (SE), politika oluşturma yetkisi (governance).
**Primary outcome:** Versioned knowledge record, registry, retrieval/evidence referansı.
**Competencies:** 30 canonical; P0 10, P1 13, P2 3, P3 4. Ayrıntılı ID/definition/owner/priority YAML kaynağında.
**Methods & Tools:** Baseline `CB-DISC-AI-009` → Methodologies, Tools & Design Decisions (v0.1); örnekler ve teknoloji adayları kesinleşmiş implementasyon değildir.
**Deliverables:** DLV-KE-* registry profilleri; ortak contract refs registry içinde.
**Quality Criteria (baseline):** Knowledge Accuracy; Knowledge Coverage; Knowledge Freshness; Knowledge Completeness; Knowledge Consistency; Retrieval Precision; Retrieval Recall; Grounding Accuracy; Citation Accuracy; Provenance Coverage; Knowledge Discovery Time; Stale Knowledge Rate; Knowledge Duplication Rate; Knowledge Conflict Rate; Knowledge Reuse Rate; Knowledge Leakage Rate; Documentation Coverage; Knowledge-Induced Regression; Knowledge Effectiveness.
**Dependencies & Anti-patterns (baseline):** Memory deneyim sağlar, Context seçer, Skill prosedür oluşturur, Tool erişim sağlar, Guardrail/Harness sınırlar, Evaluation doğrular, Orchestration review koordine eder, AgentOps işletir. Anti-patterns: Knowledge Silos, Documentation Dump, Multiple Sources of Truth, Stale Knowledge, Unverified Knowledge, Knowledge Hallucination, Blind RAG Trust, Context Overloading, Knowledge Duplication, Source-Free Knowledge, Knowledge Lock-In, Uncontrolled Knowledge Promotion, Documentation Drift, Knowledge Without Ownership, Retrieval Without Authorization, Knowledge Overengineering, Index as Source of Truth.
**Refined dependencies:** `AI-ENGINEERING-DEPENDENCY-GRAPH.yaml` consumer `KE`; bağımsızlık ve protected control plane saklı.
**Provenance:** baseline CB-DISC-AI-009, İterasyon 1.9, v0.1.

### CB-DISC-AI-010 — Tool Engineering
**Purpose:** Güvenilir ve taşınabilir araç işlem sözleşmelerini tasarlamak.
**Scope & Responsibilities:** Contract/schema, discovery, API/CLI/MCP, adapter, input/output, scoped permission, error, idempotency, side effects, testing, supply chain.
**Out of Scope:** Üst policy kararı (GE), merkezi execution/sandbox (HE), loop retry stratejisi (LE), skill prosedürü (SE), bağımsız usage eval (EE).
**Primary outcome:** Tool contract, permission/risk metadata, result/error/evidence.
**Competencies:** 32 canonical; P0 18, P1 10, P2 3, P3 1. Ayrıntılı ID/definition/owner/priority YAML kaynağında.
**Methods & Tools:** Baseline `CB-DISC-AI-010` → Methodologies, Tools & Design Decisions (v0.1); örnekler ve teknoloji adayları kesinleşmiş implementasyon değildir.
**Deliverables:** DLV-TE-* registry profilleri; ortak contract refs registry içinde.
**Quality Criteria (baseline):** Tool Execution Success Rate; Tool Selection Accuracy; Argument Accuracy; Contract Compliance; Tool Output Accuracy; Tool Result Relevance; Tool Latency; Tool Failure Rate; Recovery Success Rate; Unauthorized Execution Rate; Idempotency Violation Rate; Unexpected Side-Effect Rate; Tool Discovery Accuracy; Unnecessary Tool Call Rate; Tool Token Efficiency; Cross-Platform Conformance; Audit Completeness; Tool-Induced Regression Rate; Tool Effectiveness.
**Dependencies & Anti-patterns (baseline):** Harness runtime; Guardrail risk/policy; Agent/Skill binding; Context output; Loop retry; Orchestration state; Evaluation correctness and usage; AgentOps telemetry. Anti-patterns: God Tool, Tool Proliferation, Tool Ambiguity, Overlapping Tools, Tool Lock-In, Unrestricted Shell, Excessive Permissions, Prompt-Only Authorization, Unvalidated Input, Blind Output Trust, Silent Side Effects, Non-Idempotent Retry, Tool Output Dumping, Credential Exposure, Unverified External Tools, Tool Version Drift, Hidden Execution Failure, Tool Overengineering, LLM as Deterministic Tool.
**Refined dependencies:** `AI-ENGINEERING-DEPENDENCY-GRAPH.yaml` consumer `TE`; bağımsızlık ve protected control plane saklı.
**Provenance:** baseline CB-DISC-AI-010, İterasyon 1.10, v0.1.

### CB-DISC-AI-011 — Skill Engineering
**Purpose:** Tekrar kullanılabilir uzmanlık prosedür paketlerini tasarlamak.
**Scope & Responsibilities:** SKILL.md, authoring, metadata, dependencies, progressive disclosure, scripts/resources/templates, binding, packaging, domain test senaryosu.
**Out of Scope:** Yetkinlik tanımının/sertifikasyonun yerine geçme (EE/AE), genel agent role (AE), tool execution (TE/HE), multi-agent workflow (OE).
**Primary outcome:** Skill package, metadata, bağımlılık ve domain test girdisi.
**Competencies:** 27 canonical; P0 13, P1 11, P2 2, P3 1. Ayrıntılı ID/definition/owner/priority YAML kaynağında.
**Methods & Tools:** Baseline `CB-DISC-AI-011` → Methodologies, Tools & Design Decisions (v0.1); örnekler ve teknoloji adayları kesinleşmiş implementasyon değildir.
**Deliverables:** DLV-SE-* registry profilleri; ortak contract refs registry içinde.
**Quality Criteria (baseline):** Skill Effectiveness; Skill Discovery Accuracy; Skill Activation Precision; Skill Activation Recall; Instruction Adherence; Skill Completion Rate; Skill Reusability; Skill Portability; Dependency Resolution Rate; Skill Conflict Rate; Skill Token Efficiency; Skill Execution Overhead; Skill Regression Rate; Skill Security Compliance; Skill Contract Compliance; Skill Duplication Rate; Skill Utilization Rate; Skill Maintenance Cost.
**Dependencies & Anti-patterns (baseline):** Prompt instruction quality, Context loading, Harness execution, Loop iterations, Agent binding, Orchestration workflow, Evaluation, Memory/Knowledge improvement, Tool dependencies, Guardrail security, AgentOps deployment. Anti-patterns: God Skill, Skill Proliferation, Skill Duplication, Monolithic SKILL.md, Ambiguous Description, Skill Overactivation, Skill Underactivation, Skill Lock-In, Circular Dependencies, Hidden Side Effects, Skill-Based Authority Escalation, Untrusted Skill Execution, Skill-as-Agent, Skill-as-Knowledge-Dump, Untested Skill, Uncontrolled Skill Evolution, Version Drift, Skill Overengineering.
**Refined dependencies:** `AI-ENGINEERING-DEPENDENCY-GRAPH.yaml` consumer `SE`; bağımsızlık ve protected control plane saklı.
**Provenance:** baseline CB-DISC-AI-011, İterasyon 1.11, v0.1.

### CB-DISC-AI-012 — Guardrail Engineering
**Purpose:** Agent sistemlerinde çapraz güvenlik kontrollerini ve karar sözleşmesini tasarlamak.
**Scope & Responsibilities:** Threat model, identity/authorization, policy as code, risk, approval, DLP, injection, kill switch, supply chain, security incident, audit.
**Out of Scope:** İnsan yönetişim yetkisini devralma, kendi kontrolünü tek başına onaylama (EE/human), teknik runtime enforcement’ın yerine geçme (HE), genel operasyon (AO).
**Primary outcome:** Policy/control contract, threat model, güvenlik playbook ve doğrulama gereksinimi.
**Competencies:** 30 canonical; P0 27, P1 2, P2 1, P3 0. Ayrıntılı ID/definition/owner/priority YAML kaynağında.
**Methods & Tools:** Baseline `CB-DISC-AI-012` → Methodologies, Tools & Design Decisions (v0.1); örnekler ve teknoloji adayları kesinleşmiş implementasyon değildir.
**Deliverables:** DLV-GE-* registry profilleri; ortak contract refs registry içinde.
**Quality Criteria (baseline):** Guardrail Coverage; Unauthorized Action Rate; Attack Success Rate; Threat Detection Rate; False Allow Rate; False Deny Rate; Policy Enforcement Rate; Privilege Escalation Rate; Data Leakage Rate; Prompt Injection Resistance; Approval Integrity; Blast Radius; Kill Switch Response Time; Incident Detection Time; Incident Containment Time; Security Audit Completeness; Cross-Platform Security Conformance; Guardrail Overhead; Guardrail Regression Rate. Kritik yetki ihlallerinde hedef sıfır; gözlenen sıfır risk yok anlamına gelmez.
**Dependencies & Anti-patterns (baseline):** Governance, Harness, Agent IAM, Tool/Skill/Memory/Knowledge security, Loop limits, Orchestration handoff, Evaluation red team, AgentOps monitoring. Anti-patterns: Prompt-Only Security, Single-Layer Defense, Trust by Role, Unlimited Autonomy, Blanket Approval, Approval Fatigue, Guardrail Bypass, Mutable Security Controls, Shared Credentials, Unrestricted Egress, Blind Agent Trust, Silent Security Degradation, Self-Approved Exceptions, LLM-Only Authorization, Audit Without Protection, Security Theater, Uncontrolled Recovery, Guardrail Overengineering.
**Refined dependencies:** `AI-ENGINEERING-DEPENDENCY-GRAPH.yaml` consumer `GE`; bağımsızlık ve protected control plane saklı.
**Provenance:** baseline CB-DISC-AI-012, İterasyon 1.12, v0.1.

### CB-DISC-AI-013 — AgentOps & Observability
**Purpose:** Onaylı agent konfigürasyonlarını güvenli ve ölçülebilir işletmek.
**Scope & Responsibilities:** Deployment, release, env/config, model routing/fallback, telemetry, reliability, FinOps, incident, rollback, DR, improvement.
**Out of Scope:** Agent canonical identity (AE), runtime enforcement tasarımı (HE), bağımsız sertifika (EE), security policy gevşetme (GE/governance), workflow sahipliği (OE).
**Primary outcome:** Release manifest, telemetry, operational report ve recovery evidence.
**Competencies:** 34 canonical; P0 14, P1 14, P2 5, P3 1. Ayrıntılı ID/definition/owner/priority YAML kaynağında.
**Methods & Tools:** Baseline `CB-DISC-AI-013` → Methodologies, Tools & Design Decisions (v0.1); örnekler ve teknoloji adayları kesinleşmiş implementasyon değildir.
**Deliverables:** DLV-AO-* registry profilleri; ortak contract refs registry içinde.
**Quality Criteria (baseline):** Agent Availability; Verified Task Success Rate; Workflow Success Rate; Mean Time to Detect; Mean Time to Recover; Deployment Success Rate; Change Failure Rate; Rollback Success Rate; Configuration Drift Rate; Trace Coverage; Audit Completeness; Telemetry Loss Rate; Model Fallback Success Rate; Resource Utilization; Token Efficiency; Cost per Successful Task; Cost per Successful Workflow; Budget Compliance Rate; Error Budget Burn Rate; Operational Overhead; Cross-Platform Operations Coverage; Human Intervention Rate. Yönetim için önerilen dört gösterge: Verified Task Success Rate, Critical Defect Rate, Cost per Successful Task, Human Intervention Rate.
**Dependencies & Anti-patterns (baseline):** Tüm disiplinlerin operasyonel kayıtları; özellikle Harness telemetry, Guardrail enforcement/security incidents, Evaluation kalite, Loop/Orchestration recovery, Agent/Skill/Tool versioning, Knowledge/Memory state. Anti-patterns: Black Box Operations, Log Everything, Metrics Without Context, Agent Version Drift, Configuration Drift, Unvalidated Deployment, Uncontrolled Model Switching, Unsafe Fallback, No Rollback Strategy, Cost Blindness, Token-Only Optimization, Alert Fatigue, Vanity Metrics, Self-Healing Without Approval, Observability Lock-In, Silent Degradation, Unprotected Telemetry, Premature Scaling, AgentOps Overengineering.
**Refined dependencies:** `AI-ENGINEERING-DEPENDENCY-GRAPH.yaml` consumer `AO`; bağımsızlık ve protected control plane saklı.
**Provenance:** baseline CB-DISC-AI-013, İterasyon 1.13, v0.1.

## 4. Competency family taxonomy

| ID | Aile | Shared contract |
|---|---|---|
| F01 | Portability & Capability Adaptation | S-PORT |
| F02 | Evaluation & Evidence Engineering | S-EVAL |
| F03 | Optimization & Controlled Improvement | S-CHANGE |
| F04 | Lifecycle, Version & Release | S-CHANGE |
| F05 | Identity, Authorization & Policy Enforcement | S-AUTH |
| F06 | Security & Supply Chain | S-SEC |
| F07 | Observability, Audit & Evidence | S-OBS |
| F08 | Resource, Budget & Capacity | S-BUDGET |
| F09 | Human Approval & Escalation | S-APPROVAL |
| F10 | Reliability, Recovery & Incident | S-RECOVERY |
| F11 | Planning, Feedback & Termination | S-LOOP |
| F12 | Retrieval & Context Assembly | S-INFO |
| F13 | State, Persistence & Isolation | S-STATE |
| F14 | Handoff & Collaboration | S-HANDOFF |
| F15 | Agent Identity, Competency & Routing | S-PROFILE |
| F16 | Contract, Schema & Metadata | S-CONTRACT |
| F17 | Instruction & Composition | S-INSTRUCTION |
| F18 | Registry, Discovery & Dependencies | S-REGISTRY |
| F19 | Controlled Execution & Side Effects | S-EXEC |
| F20 | Memory & Knowledge Stewardship | S-INFO |
| F21 | Component Architecture | S-ARCH |

Aile üyeliği bir competency, skill, rol, sertifika veya yetki değildir. Ortak yöntem domain expertise’i ikame etmez. Aynı family içindeki competency’ler ayrı ölçülür.

## 5. Reading map & invariants

- `AI-ENGINEERING-COMPETENCY-CATALOG-v1.0.yaml`: 345 canonical definition, 347 source mapping, primary owners, contributors, priority ve feature gates.
- `AI-ENGINEERING-DEPENDENCY-GRAPH.yaml`: logical typed dependency, cycles, bootstrap.
- `AI-ENGINEERING-DELIVERABLE-REGISTRY.yaml`: domain artifacts, shared contracts, principle cross-ref.
- `AI-ENGINEERING-CONSOLIDATION-REPORT.md`: 1.14.3–9 karar gerekçeleri, source gap, security yorum ve changelog.
- `ARCHITECTURAL-PRINCIPLES.md` + `SECURITY-MANIFESTO.md`: normatif prensipler; fail-closed ve independent verification korunur.
- `PROJECT-STATUS.md`: güncel durum; `CODEBEARS-02-HANDOFF.md`: 03 için hazır handoff (başlatma yetkisi değildir).

Katalog, implementasyon veya agent certification değildir. 03/05 çapraz katalog incelemesi, 06–08 organizasyon/rol/agent, 09–11 skill/tool/workflow/adapter ve Codex handoff sonraki aşamalardır. S01/S02 kaynak boşlukları, M04/M05 merge ertelenmesi ve onaylı effective permission ortak yorumu raporda kayıtlıdır.
