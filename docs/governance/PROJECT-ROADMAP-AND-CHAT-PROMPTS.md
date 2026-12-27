# CodeBears — Project Roadmap & Chat Prompts

- Doküman ID: CB-PLAN-PROJECT-ROADMAP
- Sürüm: 0.2
- Tarih: 2026-12-13
- Durum: Çalışma organizasyonu önerisi; 0.2 sürümünde kullanıcının Codex implementasyon kararı ve PROJECT-STATUS.md bağlantısı işlendi.
- Kapsam: ChatGPT CodeBears projesindeki sohbetlerin yönlendirilmesi; CodeBears runtime orchestration implementasyonu değildir.

## 1. Amaç ve kullanım

Bu doküman, 13 çalışma sohbetinin kapsamını, başlangıç talimatlarını, ön koşullarını ve beklenen teslimatlarını bir arada tutan bir Project Roadmap ve Chat Registry'dir. Sohbetler arası aktarımın tek başına hafızaya dayanmasını engellemeyi hedefler.

Yeni bir proje sohbetinde `CodeBears 02 başlat.` gibi açık bir komut kullan. `CodeBears 02 devam et.` komutu, mevcut onaylanmış checkpoint'ten ilerlemek içindir. `CodeBears sıradaki aşamayı belirle.` komutu, kanıta dayalı durum kontrolü ve sonraki aşama önerisi içindir; kendiliğinden bütün aşamaları çalıştırma yetkisi değildir.

Sohbet başlığı tek başına tetikleyici değildir. Kullanıcı yeni sohbeti açar veya mevcut sohbeti seçer. ChatGPT proje kaynaklarını inceleyerek ilgili çalışma talimatını uygular; sohbetleri kendiliğinden açacağı, arka planda ilerleteceği veya proje dosyalarını otomatik güncelleyeceği varsayılmaz.

## 2. Ortak çalışma protokolü

Her başlangıç prompt'u bu ortak protokolle birlikte uygulanır:

1. İstenen sohbet ID'sini, kapsamını ve hedefini belirle. Kullanıcı açıkça bir aşama istemediyse sonraki aşamayı öner; başlatma yetkisi varsayma.
2. Gerekli proje kaynaklarını gerçekten oku. Dosya adını görmek, içeriğini doğrulamak değildir. Onaylı güncel sürümleri, bağımlılıkları ve varsa son checkpoint'i doğrula. Eksik veya çelişkili kaynakları bildir; etkilenen kararları kesinleştirme.
3. Türkçe, uzman yazılım mimarı yaklaşımıyla, sade ve somut örnekli iterasyonlar halinde çalış. İlk olarak çalışma planını ve uygun ilk alt iterasyonu sun. Kullanıcı sorularını cevapla; mevcut iterasyon onaylanmadan sonraki iterasyona geçme.
4. Competency First, Single Source of Truth, Model/Harness Independence, Separation of Concerns, Independent Verification, Least Privilege, Bounded Autonomy, Fail-Closed ve Human Sovereignty ilkelerini koru. Onaylı kararları sessizce değiştirme; değişiklik önerilerini gerekçeleriyle ayrı göster.
5. Tasarım, örnek, implementasyon ve doğrulanmış sonuçları ayır. Doğrulanmamış performans, yetkinlik veya platform desteği uydurma. Gereksiz altyapı geliştirme; açık standartlar ve native yetenekleri uygun olduğunda kullan.
6. Her iterasyon sonunda kararlar, açık sorular, kaynak boşlukları, yeni varsayımlar, onay durumu ve sonraki adımı bildir. Kullanıcının açık onayı olmadan tamamlandı işaretleme.
7. Aşama sonunda versioned teslimat ve handoff hazırla. Baseline dosyalarını yerinde değiştirme. Kullanıcıya yeni çıktıları proje kaynaklarına kaydetmesi gerektiğini bildir; gerçekten kaydedilmediyse kaydedilmiş gibi raporlama.
8. `PROJECT-STATUS.md` dosyasını güncel ilerleme ve son onay için esas al. Bu yol haritasındaki başlangıç durumları tarihsel snapshot'tır. Çelişki varsa onay ve teslimat kanıtlarını doğrula; belirsiz durumda ilerlemeyi varsayma.
9. 01–11 tasarım aşamalarını ChatGPT CodeBears projesinde yürüt. Gerekli tasarım kararları ve teslimatlar onaylandıktan sonra 12. aşamadaki gerçeklemeyi Codex üzerinde gerçekleştir. ChatGPT'den Codex'e geçiş için bölüm 6.1'i uygula. Kullanıcı kararı CB-PROJ-DEC-001, `PROJECT-STATUS.md` bölüm 3'te kayıtlıdır. Codex seçimi platform bağımsızlığı veya güvenlik prensiplerini değiştirmez.

## 3. Chat Registry

| ID | Sohbet | Sorumluluk | Başlangıç durumu | Önerilen ön koşul |
|---|---|---|---|---|
| 01 | AI Engineering Discipline Catalog | AI Engineering tasarım baseline'ı | Tasarım onaylandı | — |
| 02 | AI Engineering Consolidation & Rationalization | Konsolidasyon | READY | 01 |
| 03 | Software Engineering Discipline Catalog | Yazılım mühendisliği disiplinleri | NOT_STARTED | 02 |
| 04 | Organizational & Management Catalog | Organizasyon ve yönetim disiplinleri | NOT_STARTED | 03 |
| 05 | Competency Framework & Matrix | Yetkinlik modeli | NOT_STARTED | 02–04 |
| 06 | Organizational Design | Şirket organizasyonu | NOT_STARTED | 05 |
| 07 | Role & Responsibility Design | Roller ve sorumluluklar | NOT_STARTED | 06 |
| 08 | Virtual Employee Design | Sanal personeller | NOT_STARTED | 07 |
| 09 | Skill & Tool Library | Skill ve araç kütüphanesi | NOT_STARTED | 08 |
| 10 | Workflow & Collaboration Design | İş akışları | NOT_STARTED | 08–09 |
| 11 | Platform Adapter Design | Platform entegrasyonları | NOT_STARTED | 09–10 |
| 12 | CodeBears MVP Implementation | Implementasyon | NOT_STARTED | 02–11 |
| 13 | Evaluation & Certification | Değerlendirme ve sertifikasyon | NOT_STARTED | 12 |

Ön koşullar önerilen sıralı çalışma geçitleridir; kesin teknik bağımlılık grafiği değildir. Evaluation ve güvenlik doğrulaması bütün aşamalarda yapılır; 13. aşama bunların ilk kez uygulanacağı anlamına gelmez.

## 4. Proje kaynakları — mevcut baseline

- `AI-ENGINEERING-DISCIPLINE-CATALOG.md`
- `AI-ENGINEERING-COMPETENCY-CATALOG.yaml`
- `ARCHITECTURAL-PRINCIPLES.md`
- `SECURITY-MANIFESTO.md`
- `CONSOLIDATION-PLAN.md`

13 disiplin ve 347 kaynak yetkinlik onaylanmış tasarımları temsil eder. İlk üç disiplinin bazı açıklamaları özetlerden yeniden derlenmiştir. Agent Anatomy/Autonomy ayrıntılarındaki bilinen boşluklar katalogda belirtilmiştir. Bu boşluklar onaylanmış gerçekler gibi doldurulmaz. Nihai konsolide katalog henüz mevcut değildir.

Proje yönetim kaynakları: `PROJECT-ROADMAP-AND-CHAT-PROMPTS.md` (bu dosya) ve `PROJECT-STATUS.md` (güncel durum). Beş baseline dosyasının kapsamı değişmez.

## 5. Başlangıç prompt'ları

Aşağıdaki prompt'lar, ilgili ID seçildiğinde ortak protokolle birlikte uygulanır. Çıktı adları gelecekte oluşturulması önerilen dosyalardır; şu anda mevcut oldukları iddia edilmez. Sonraki aşamalar, sabit bir dosya adı yerine gerçekten onaylanmış güncel teslimatları da kullanabilir.

### 01 — AI Engineering Discipline Catalog

**Başlangıç prompt'u:** CodeBears AI Engineering Discipline Catalog çalışma geçmişini incele. Mevcut disiplin ve yetkinlik kataloglarını, mimari prensipleri ve Security Manifesto'yu oku. 13 disiplinin onaylı baseline'ını ve 347 kaynak yetkinliği koru. Kaynak bütünlüğü, eksik özgün ayrıntılar veya kullanıcının açıkça talep ettiği düzeltmeler üzerinde çalış; tamamlanmış tasarımı kendiliğinden yeniden başlatma. Konsolidasyon kararlarını 02 numaralı sohbete bırak. Bir değişiklik gerekiyorsa kaynak, etki ve onay gereksinimini bildir.

**Teslimat:** Mevcut beş baseline dosyası; gerekirse ayrı kaynak doğrulama/düzeltme kaydı. Bu aşama zaten tasarım bakımından tamamlandı.

### 02 — AI Engineering Consolidation & Rationalization

**Başlangıç prompt'u:** CodeBears projesi kapsamında İterasyon 1.14 — Discipline Consolidation & Rationalization çalışmasını başlat. Beş mevcut baseline dosyasını oku ve `CONSOLIDATION-PLAN.md` bölüm 8'deki canonical başlangıç prompt'unu uygula. 13 disiplinin, 347 kaynak ID'nin, sürümlerin, 9 mimari ve 15 güvenlik prensibinin bütünlüğünü doğrula. Yalnızca 1.14.1 — Duplicate Competency Analysis ile başla; henüz nihai birleştirme yapma. Planın alt iterasyonlarını sırayla ve kullanıcı onayıyla yürüt. Sayı azaltmayı amaç edinme; tüm kaynak ID'lerin izlenebilirliğini koru.

**Teslimat:** Konsolide AI Engineering Discipline Catalog v1.0, competency mapping, ownership matrix, dependency graph, deliverable/principle consolidation, MVP priority ve changelog. Önerilen dosyalar: `AI-ENGINEERING-DISCIPLINE-CATALOG-v1.0.md`, `AI-ENGINEERING-COMPETENCY-CATALOG-v1.0.yaml`, `AI-ENGINEERING-CONSOLIDATION-REPORT.md` ve gerekiyorsa ayrı ekler. Nihai onay gerekir.

### 03 — Software Engineering Discipline Catalog

**Başlangıç prompt'u:** CodeBears için Software Engineering Discipline Catalog tasarımını başlat. Onaylanmış AI Engineering konsolidasyon sonuçlarını ve mimari/güvenlik prensiplerini referans al. Requirements, architecture, development, quality, security, data, reliability, delivery ve diğer ilgili yazılım mühendisliği alanlarını araştırarak aday disiplinleri belirle. AI Engineering ile örtüşen sorumlulukları ayır; teknoloji bağımsız yetkinlikleri .NET gibi teknoloji uzmanlıklarından ayırt et. Önce disiplin envanterini ve kapsam sınırlarını onaya sun; ardından her disiplini standart katalog şablonuyla ayrı iterasyonda tanımla. Henüz personel veya organizasyon tasarlama.

**Teslimat:** `SOFTWARE-ENGINEERING-DISCIPLINE-CATALOG.md`, `SOFTWARE-ENGINEERING-COMPETENCY-CATALOG.yaml` ve kaynak/örtüşme notları.

### 04 — Organizational & Management Catalog

**Başlangıç prompt'u:** CodeBears için Organizational & Management Discipline Catalog tasarımını başlat. Onaylı AI ve Software Engineering kataloglarını, mimari prensipleri ve Security Manifesto'yu oku. Yönetim, yönetişim, ürün/proje yönetimi, kaynak planlama, risk, kalite, karar ve hesap verebilirlik alanlarını aday disiplinler olarak incele; AI Governance ve teknik operasyon sınırlarını ayır. Önce aday envanteri onaya sun, sonra her disiplinin kapsamını ve yetkinliklerini iteratif tanımla. Bu aşamada organizasyon şeması veya sanal personel sayısını kesinleştirme.

**Teslimat:** `ORGANIZATIONAL-MANAGEMENT-DISCIPLINE-CATALOG.md`, `ORGANIZATIONAL-MANAGEMENT-COMPETENCY-CATALOG.yaml`.

### 05 — Competency Framework & Matrix

**Başlangıç prompt'u:** Üç onaylı disiplin ve yetkinlik kataloğunu okuyarak CodeBears ortak Competency Framework ve Matrix tasarımını başlat. L1–L5 Foundation, Practitioner, Advanced, Expert, Principal modelini koru; Required, Validated ve Certified ayrımını somutlaştır. Yetkinlik aileleri, birincil sahiplik, specialization, bağımlılık, seviye rubric'leri ve doğrulanabilir kanıt gereksinimlerini belirle. P0–P3 önceliğini uzmanlık seviyesinden ayır. İlk iterasyonda ortak veri modeli ve kataloglar arası örtüşme yöntemini sun. Henüz belirli personellerin doğrulanmış seviyelerini uydurma.

**Teslimat:** `COMPETENCY-FRAMEWORK.md`, `COMPETENCY-MATRIX.yaml`, değerlendirme rubric ve mapping kayıtları.

### 06 — Organizational Design

**Başlangıç prompt'u:** Onaylı kataloglar ve Competency Framework üzerinden CodeBears organizasyon tasarımını başlat. Management & Governance, AI Engineering & Enablement ve Software Delivery katmanlarını temel al. Departman ve takım sorumluluklarını, raporlama, karar yetkisi, bağımsız doğrulama, escalation ve insan kontrolünü tasarla. MVP için minimum güvenli organizasyon ile ileri aşamaları ayır. İlk iterasyonda organizasyon alternatiflerini ve trade-off'larını sun. Henüz somut personel kimlikleri oluşturma; gereksiz agent çoğalmasından kaçın.

**Teslimat:** `ORGANIZATIONAL-DESIGN.md`, `ORGANIZATIONAL-STRUCTURE.yaml`.

### 07 — Role & Responsibility Design

**Başlangıç prompt'u:** Onaylı organizasyon tasarımı ve Competency Framework üzerinden rol kataloğunu oluştur. Her rolün amacı, sorumluluğu, gerekli yetkinlik ve seviyeleri, karar/işlem yetkileri, bağımsız inceleme sınırları, escalation ve iş çıktıları tanımlansın. Rol ile agent instance, competency ile skill ve permission ile autonomy kavramlarını ayır. RACI veya uygun sorumluluk modeliyle çakışmaları incele. İlk iterasyonda MVP rol envanterini ve ortak rol sözleşmesini öner. Unvanı yetkinlik kanıtı kabul etme.

**Teslimat:** `ROLE-CATALOG.yaml`, `ROLE-RESPONSIBILITY-MATRIX.md`, rol yetki profilleri.

### 08 — Virtual Employee Design

**Başlangıç prompt'u:** Onaylı roller ve yetkinlik profilleri üzerinden CodeBears sanal personellerini tasarla. Canonical Agent Definition, identity, profesyonel davranış, rol, gerekli yetkinlikler, authority, autonomy, prompt/context/loop/harness profilleri, skill/tool/knowledge/memory bağımlılıkları ve evaluation gereksinimlerini belirle. Model ve deployment tanımını agent kimliğinden ayır. İlk iterasyonda MVP agent listesi ve ortak sözleşme taslağını sun. Henüz test edilmemiş agent'ları CERTIFIED olarak gösterme. Fiziksel dağıtımı 12. aşamaya, Codex üzerinde yapılacak implementasyona bırak.

**Teslimat:** `AGENT-REGISTRY.yaml`, canonical agent definitions, agent design ve değerlendirme profilleri.

### 09 — Skill & Tool Library

**Başlangıç prompt'u:** Onaylı personel, yetkinlik ve güvenlik sözleşmelerine dayanarak CodeBears Skill & Tool Library tasarımını başlat. Tekrar kullanılabilir uzmanlık prosedürlerini açık Agent Skills standardı (SKILL.md) ve ayrı CodeBears yönetim metadata'sıyla tanımla. Araçlarda canonical contracts, risk, permissions, idempotency, error/output schemas ve evidence gereksinimlerini koru. Native First, Custom When Necessary yaklaşımını uygula; MCP tek zorunlu arayüz değildir. İlk iterasyonda MVP skill/tool envanterini ve bağımlılıklarını sun. Tasarım ve gerçek çalıştırılabilir paketleri ayır; bu aşamada taslak ve sözleşmeleri hazırla, gerçek implementasyonu Codex üzerindeki 12. aşamaya bırak.

**Teslimat:** `SKILL-REGISTRY.yaml`, `TOOL-REGISTRY.yaml`, skill/tool contracts ve onaylanan paket taslakları.

### 10 — Workflow & Collaboration Design

**Başlangıç prompt'u:** Onaylı organizasyon, agent, skill ve tool tanımlarıyla CodeBears iş akışlarını tasarla. Task lifecycle, routing, delegation, handoff, shared state, parallel execution, conflict management, bağımsız review, acceptance criteria, approval gates, budget ve recovery sınırlarını belirle. Tek agent baseline'ını ve gereksiz multi-agent koordinasyon maliyetini göz önüne al. İlk iterasyonda bir pilot uçtan uca yazılım teslimat workflow'unu ve ilgili durum sözleşmelerini öner. Güvenlik veya yetki kontrollerini workflow üzerinden gevşetme.

**Teslimat:** `WORKFLOW-CATALOG.yaml`, `COLLABORATION-PROTOCOL.md`, task/handoff/state sözleşmeleri ve pilot senaryolar.

### 11 — Platform Adapter Design

**Başlangıç prompt'u:** Onaylı canonical agent, skill, tool, workflow ve security sözleşmeleri için Codex, Claude Code, OpenCode ve GitHub Copilot adapter tasarımını başlat. Güncel resmi platform kaynaklarından sürüm ve çalışma modu bazında capability matrix oluştur; native mekanizmaları, dönüşüm ve harici enforcement gereksinimlerini ayır. Required/optional capabilities, instruction hierarchy mapping, packaging, state transfer, telemetry ve security conformance tasarla. İlk iterasyonda platform yetenek analizi ve ortak adapter contract önerisini sun. Belgesel destek ile gerçek test kanıtını ayrı işaretle; zorunlu kontrol yoksa fail-closed uygula. Codex üzerinde implementasyona geçiş için bölüm 6.1’deki handoff paketini hazırla. Dört hedef platformun kapsamını koru; Codex geliştirme ortamı seçimi runtime platform seçimi değildir.

**Teslimat:** `PLATFORM-ADAPTER-SPECIFICATION.md`, `PLATFORM-CAPABILITY-MATRIX.yaml`, adapter contracts, conformance test planı ve önerilen `CODEX-IMPLEMENTATION-HANDOFF.md` ile `AGENTS.md` başlangıç taslağı.

### 12 — CodeBears MVP Implementation

**Çalışma ortamı:** Codex. ChatGPT projesinde 12 başlat komutu verilirse burada gerçeklemeye başlama; geçiş ön koşullarını ve Codex handoff paketini kontrol et, kullanıcıya aktarım talimatlarını ver.

**Codex başlangıç prompt'u:** CodeBears repository'sindeki `AGENTS.md`, `PROJECT-STATUS.md`, `PROJECT-ROADMAP-AND-CHAT-PROMPTS.md`, `CODEX-IMPLEMENTATION-HANDOFF.md` ve bunların referans verdiği güncel onaylı tasarım dokümanlarını oku. 01–11 aşamalarının tamamlandığını, gerekli tasarım kararlarının, implementasyon stack'inin, MVP kapsamının, pilot görevin ve kabul kriterlerinin kullanıcı tarafından onaylandığını doğrula. Eksik veya çelişkili karar varsa implementasyona başlama; açıkça bildir. File-Based First, Native First, Deterministic When Possible ve Evaluation before Deployment ilkelerini uygula. Onaylı kapsam içinde küçük vertical slice'larla geliştir, gerçek test ve evidence kayıtlarını sakla. Her iterasyonu kullanıcıya sun; onay almadan sonraki iterasyona geçme. Zorunlu güvenlik kontrollerini MVP sonrasına erteleme. Codex'e özgü ayrıntıları adapter/dağıtım katmanında tut; canonical tanımları platforma bağımlı hale getirme.

**Teslimat:** Çalışan MVP repository/artifact'ları, `MVP-IMPLEMENTATION-PLAN.md`, kurulum ve test dokümantasyonu, gerçek test/evidence kayıtları.

### 13 — Evaluation & Certification

**Çalışma ortamı önerisi:** Codex üzerinde çalıştırılabilir değerlendirmeler; bağımsız değerlendirme, platform conformance ve yetkili insan onayı ayrıca sağlanır.

**Başlangıç prompt'u:** CodeBears MVP'nin gerçek artifact ve konfigürasyonlarını, onaylı yetkinlik ve evaluation sözleşmelerini, security politikalarını ve test kanıtlarını incele. EDD, deterministik grading, kalibre LLM judge, bağımsız insan denetimi, outcome/trajectory evaluation, regression ve cross-platform conformance yöntemleriyle risk bazlı test planı oluştur. Sertifikasyonu belirli agent/model/harness/adapter/skill/tool/policy konfigürasyonuna ve görev kapsamına bağla. İlk iterasyonda acceptance gates, benchmark kapsamı ve evidence gereksinimlerini onaya sun. Testleri gerçekten gerçekleştirebildiğin ölçüde çalıştır; gerçekleştirilemeyen testleri ve erişim engellerini açıkça bildir. Kendini sertifikalandırma; yetkili onayı gerektir. Başarısız veya doğrulanmamış konfigürasyona sertifika verme.

**Teslimat:** `EVALUATION-REPORT.md`, test/evidence artifact'ları, `CERTIFICATION-REGISTRY.yaml`, açık risk ve iyileştirme kayıtları.

## 6. Handoff ve ilerleme kaydı

Her onaylanan iterasyon sonunda aşağıdaki biçimde kısa bir checkpoint üret. Aşama bitiminde bunu ilgili teslimatlarla birlikte proje kaynaklarına kaydetmek üzere kullanıcıya sun. Bir proje kaynağı olarak gerçekten kaydedilene kadar diğer sohbetlerin bu kaydı eksiksiz görebileceğini varsayma. `PROJECT-STATUS.md` güncel tek durum kaynağıdır; her onaylı iterasyondan sonra güncellenmiş sürümünü kullanıcıya sun. Proje kaynaklarına kayıt doğrulanmadan diğer sohbetlerin erişeceğini varsayma.

```yaml
chat_id: '02'
iteration: '1.14.1'
status: NOT_STARTED # örnek; gerçek ilerleme kaydı değildir
last_approved_iteration: null
approval_reference: null
input_artifacts: []
output_artifacts: []
approved_decisions: []
open_questions: []
blockers: []
next_iteration: '1.14.1'
next_chat_id: '03'
```

Durumlar: NOT_STARTED, READY, IN_PROGRESS, AWAITING_APPROVAL, BLOCKED, COMPLETED. COMPLETED ancak aşama teslimatları ve kullanıcı onayı doğrulanırsa kullanılır. Sonraki sohbetin READY olması da ön koşulların doğrulanmasına bağlıdır.

### 6.1 ChatGPT → Codex handoff (11 → 12)

Kullanıcının kararı: Gerekli tasarım ve mimari kararlar ChatGPT CodeBears projesinde tamamlanır; gerçekleme Codex üzerinde yapılır. `PROJECT-STATUS.md` bölüm 3 bu kararın kayıt kaynağıdır. İlk geliştirme ortamının seçilmesi, CodeBears'ın yalnızca Codex'te çalışacağı veya belirli bir model/teknoloji stack'inin seçildiği anlamına gelmez.

Geçiş koşulları (önerilen çalışma protokolü):

- 01–11 aşamalarının onaylı teslimatları, son checkpoint ve ilgili karar referansları doğrulanmış olmalı.
- İlk implementasyon kapsamı, minimum güvenli vertical slice, pilot görev, stack, kabul kriterleri, güvenlik sınırları ve test yaklaşımı kullanıcı tarafından onaylanmış olmalı. Bunlar 11. aşamanın kapanışında veya geçiş öncesi tasarım görüşmesinde kesinleştirilir; onay alınmadan kodlama başlamaz.
- Bilinen kaynak boşlukları ve blocker'lar açıkça kaydedilmeli; implementasyonu etkileyenler çözülmeli.
- `CODEX-IMPLEMENTATION-HANDOFF.md` adıyla onaylı kaynak/versiyon listesi, kararlar, varsayımlar, MVP kapsamı, görev sırası, kabul kriterleri, güvenlik politikaları, test/evidence gereksinimleri ve ilk görev hazırlanmalı.
- Repository kökündeki kısa `AGENTS.md` için başlangıç taslağı oluşturulmalı; bu dosya canonical dokümanlara yönlendirmeli, onları kopyalayarak ikinci bir yetkili kaynak oluşturmamalı.
- Kullanıcı onaylı dosyaları ve handoff paketini Codex'in erişebileceği Git repository'sine aktarmalı ve 12. aşamanın Codex başlangıç prompt'unu vermeli. ChatGPT proje kaynaklarının Codex'e otomatik aktarılacağı varsayılmaz.
- Geçişten sonra yetkili implementasyon durumu, karar değişiklikleri ve gerçek test kanıtları repository'de versiyonlanmalı. ChatGPT kopyaları gerektiğinde güncellenen referans snapshot'lardır. Güvenlik, independent verification ve human approval kuralları değişmez.

Bu handoff dosyası ve repository henüz oluşturulmamıştır. Geçişi şimdi başlatma.

## 7. Project Instructions için kısa yönlendirme

Aşağıdaki metni mevcut proje talimatlarına ekle; mevcut talimatları silme:

> CodeBears çalışma organizasyonu için `PROJECT-ROADMAP-AND-CHAT-PROMPTS.md` dosyasını kullan. Kullanıcı bir sohbet ID'si (01–13) veya aşama adı verdiğinde ilgili başlangıç prompt'unu ve ortak çalışma protokolünü oku. Önce PROJECT-STATUS.md dosyasını, güncel onaylı proje kaynaklarını, ön koşulları ve checkpoint'i doğrula. Türkçe, iteratif ilerle; mevcut iterasyon kullanıcı tarafından onaylanmadan sonraki iterasyona geçme. Eksik kaynakları, varsayımları ve çelişkileri bildir. Onaylı baseline'ı sessizce değiştirme. Aşama sonunda teslimatları, handoff kaydını ve sıradaki aşamayı sun. Yeni sohbetleri veya arka plan işlerini kendiliğinden başlatma; dosyaların proje kaynaklarına kaydedildiğini doğrulamadan bunu iddia etme. 01–11 tasarım çalışmaları ChatGPT projesinde, onaylı tasarım sonrası 12. aşama gerçekleme Codex üzerinde yürütülür; bölüm 6.1 handoff protokolünü uygula. Codex seçimi platform bağımsızlığını değiştirmez.

## 8. Tasarım notu

13 sohbet adı ve sırası önceki yol haritasından korunmuştur. Ön koşul geçitleri, gelecekteki dosya adları, kısa komutlar ve checkpoint şablonu bu dokümanda önerilen yeni çalışma organizasyonu ayrıntılarıdır; kullanıcı tarafından ayrıca onaylanmış mimari kararlar değildir. 02 aşaması için mevcut CONSOLIDATION-PLAN.md canonical ayrıntılı plan olarak korunur. Bu dosya diğer beş baseline dosyasını değiştirmez; konsolidasyona veya sonraki aşamalara başlamaz.


## 9. Değişiklik kaydı

| Sürüm | Tarih | Değişiklik |
|---|---|---|
| 0.1 | 2026-12-13 | İlk 13 aşamalı yol haritası ve başlangıç prompt'ları |
| 0.2 | 2026-12-13 | Kullanıcı tarafından bildirilen Codex implementasyon tercihi, PROJECT-STATUS.md referansı, 11 → 12 handoff koşulları ve Codex başlangıç prompt'u eklendi. |

0.2 sürümünde Codex geliştirme ortamı kullanıcı kararıdır. Geçiş paketinin dosya adları, 11. aşama sonunda kararların kapanması, repository'ye durum kaydı aktarımı ve 13. aşamanın test ortamı ayrımı bu kararı uygulamak için önerilen organizasyon ayrıntılarıdır. Mevcut mimari/güvenlik prensipleri ve 13 aşamanın sırası değiştirilmemiştir.
