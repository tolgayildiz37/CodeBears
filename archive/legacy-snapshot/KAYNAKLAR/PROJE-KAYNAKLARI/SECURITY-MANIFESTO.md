# CodeBears — Security Manifesto

| Alan | Değer |
|---|---|
| Doküman kimliği | CB-SEC-MANIFESTO |
| Kaynak | İterasyon 1.12 — Guardrail Engineering v0.1 |
| Tarih | 2026-12-13 |
| Durum | 15 prensip kullanıcı tarafından onaylandı; açıklamalar arşiv derlemesidir |

**Personelin yapabildiği işlem ile yapmasına izin verilen işlem aynı değildir.** Hedef maksimum otonomi değil, sınırlandırılmış ve hesap verebilir otonomidir.

## 1. Onaylanmış prensipler

| ID | İlke | Uygulama anlamı |
|---|---|---|
| CB-SP-001 | Security by Design | Güvenlik baştan mimariye dahil edilir. |
| CB-SP-002 | Secure by Default | Varsayılan konfigürasyon güvenli ve sınırlı olur; gerekli izinler açıkça verilir. |
| CB-SP-003 | Defense in Depth | Birbirini tamamlayan koruma katmanları bulunur; tek bir kontrole güvenilmez. |
| CB-SP-004 | Zero Trust | Kimlik, yetki, kapsam ve işlem koşulları doğrulanır; rol veya mesaj tek başına güven kanıtı değildir. |
| CB-SP-005 | Least Privilege | Personel, tool ve servisler yalnızca gerekli yetkileri kullanır. |
| CB-SP-006 | Bounded Autonomy | Otonomi görev, kaynak, risk ve yetki sınırları içinde kullanılır. |
| CB-SP-007 | Fail-Closed Security | Zorunlu kontrol eksik, başarısız veya doğrulanamaz ise işlem engellenir. |
| CB-SP-008 | Independent Verification | Kritik çıktılar, değişiklikler ve yetkinlikler bağımsız kanıtla doğrulanır. |
| CB-SP-009 | Human Sovereignty | Organizasyon üzerindeki nihai kontrol yetkili insanlarda kalır. |
| CB-SP-010 | Evidence-Based Trust | Güven, unvan veya iddiaya değil doğrulanabilir kanıta dayanır. |
| CB-SP-011 | Protected Control Plane | Politikalar, yetkiler, değerlendirmeler, onaylar ve kanıtlar execution plane'in yetkisiz değişikliğine karşı korunur. |
| CB-SP-012 | No Self-Authorization | Agent kendi yetkisini, sertifikasyonunu veya kendisine yönelik istisnayı tek başına onaylayamaz. |
| CB-SP-013 | No Silent Security Degradation | Platform/model değişiminde veya fallback'te güvenlik sessizce düşürülemez. |
| CB-SP-014 | Data Minimization | Yalnızca gerekli veri işlenir, aktarılır ve saklanır. |
| CB-SP-015 | Continuous Security Evaluation | Güvenlik kontrolleri değişikliklerden sonra ve işletim boyunca yeniden değerlendirilir. |

## 2. Risk ve veri sınıflandırması

R0–R4 modeli İterasyon 1.10'da tanımlanmış, İterasyon 1.12'de işlem riski için yeniden kullanılmıştır. Gerçek risk parametreye, ortama, veri hassasiyetine, geri alınabilirliğe ve etki alanına bağlıdır.

| Risk | Tür | Varsayılan kontrol |
|---|---|---|
| R0 | Pure Computation | Standart doğrulama |
| R1 | Read-Only | Erişim kontrolü |
| R2 | Controlled Mutation | Sandbox ve audit |
| R3 | External Side Effect | Yetki ve politika bazlı onay |
| R4 | Critical Operation | Zorunlu insan onayı |

| Veri sınıfı | Tür | Örnek |
|---|---|---|
| DC-0 | Public | Açık dokümantasyon |
| DC-1 | Internal | Şirket standartları |
| DC-2 | Confidential | Özel kaynak kodu |
| DC-3 | Restricted | Müşteri ve kritik sistem verileri |
| DC-4 | Secret | API key, parola, private key |

Veri sınıfı ve sağlayıcı politikası deployment uygunluğunda kontrol edilir; read-only erişim düşük risk garantisi değildir. Secret'lar model bağlamına ve loglara konmaz. Prompt ve kaynak kod içeriği varsayılan olarak loglanmaz. Yetkisiz bilgi aktarımı egress ve servis erişim sınırlarıyla önlenir.

## 3. Yetkilendirme ve insan onayı

Effective permission = doğrulanmış security principal + agent authority + task scope + resource/tool permission + environment policy + action risk policy + gerekli onay. Bütün koşullar sağlanmalıdır. Kimlik, rol veya skill metadata'sı kendi başına güvenlik yetkisi vermez. Delegasyon mevcut yetkiyi genişletemez.

- Yetkili doküman okuma, izole workspace içinde kod yazma ve test çalıştırma gibi görevler politika kapsamında otomatik ilerleyebilir.
- Protected branch merge ve kritik kalite geçitleri bağımsız doğrulama ve ilgili onaya tabidir.
- Yeni harici MCP entegrasyonu güvenlik incelemesi gerektirir. Production deployment/migration, şirket politikası ve yetki genişletme insan onayı gerektirir.
- Onay belirli hedef, parametre, artifact sürümü ve action digest'e bağlıdır; tek kullanımlı ve süreli olabilir. Değişiklikte yeniden onay gerekir.
- Güvenlik kontrollerini devre dışı bırakma varsayılan olarak yasaktır. Yetkisiz self-approval ve self-certification engellenir.

## 4. Teknik koruma modeli

Guardrail katmanları: Identity, Input, Context, Planning & Goal, Action & Permission, Execution, Communication, Memory & Knowledge, Output, Operational (GL-01–10, bu sırayla).

Kontrol türleri: Preventive, Detective, Corrective, Deterrent, Compensating. Enforcement türleri: Advisory, Soft Enforcement, Hard Enforcement, Human Approval. Kritik kontroller yalnızca advisory/prompt düzeyinde bırakılamaz.

Policy kararları: ALLOW, DENY, REQUIRE_APPROVAL, REQUIRE_VALIDATION, QUARANTINE, ESCALATE. Karar ve uygulama LLM'den bağımsız teknik mekanizmalarla doğrulanır.

Control Plane korunur: politikalar, yetkiler, onaylar, gizli eval setleri, quality gates, sertifikasyon, kill switch ve audit evidence. Execution Plane değişiklik önerebilir ancak kendi kontrol kurallarını yetkisiz etkinleştiremez. CI güvenilen kontrol sürümünü kullanmalıdır.

Tool, memory, knowledge, skill, agent mesajı ve harici dokümanlar veri/işlem girdisi olarak işlenir; kendiliğinden yeni talimat yetkisi kazanmaz. Prompt injection'ı tamamen yok etmek garanti edilemez; katmanlı teknik kontroller etkisini sınırlar. Skill ve tool supply chain için provenance, version pinning, integrity, sandbox, bağımlılık/lisans incelemesi ve revocation gerekir.

Git branch/worktree izolasyonu tek başına güvenlik sınırı değildir; OS, sandbox, ağ ve servis erişim kontrolleri ile tamamlanır.

## 5. Acil durdurma ve olay yönetimi

| Kill Switch ID | Kapsam |
|---|---|
| KS-01 | Tool Execution |
| KS-02 | Agent Session |
| KS-03 | Agent Instance |
| KS-04 | Workflow |
| KS-05 | Project |
| KS-06 | Department |
| KS-07 | Organization |

Durdurma: yeni çalıştırmayı engelle → aktif görevleri iptal et → geçici erişimi iptal et → kanıtı koru → dış sistem durumunu doğrula → gerekirse karantinaya al → incele → yetkili kurtarma. Kill switch LLM'in iş birliğine bağlı olmaz; tamamlanmış dış işlemleri otomatik geri alamaz.

| Severity | Anlamı | Müdahale |
|---|---|---|
| SEV-1 | Kritik güvenlik olayı | Etkilenen sistemi durdur, insan yetkiliye bildir |
| SEV-2 | Önemli güvenlik riski | Agent veya workflow izolasyonu |
| SEV-3 | Sınırlı politika ihlali | İlgili işlemi engelle |
| SEV-4 | Düşük riskli davranış sapması | Kaydet ve değerlendir |

Incident akışı: detection → classification → containment → evidence preservation → investigation → remediation → independent verification → authorized recovery → lessons learned. AgentOps aynı severity modelini kullanır; güvenlik olaylarında daha sıkı kurallar geçerlidir.

## 6. Platform güvenliği ve değerlendirme

Zorunlu kontrol platformda mevcutsa doğrulanarak kullanılır; kısmi kontrol güvenilir harici enforcement ile tamamlanabilir. Kontrol uygulanamıyorsa çalışma engellenir; etkinliği doğrulanamıyorsa sertifikasyon verilmez. Native tool ve shell de kapsama dahildir.

Red teaming izole ortam, yetkilendirilmiş test araçları ve sentetik veriyle yapılır. Tehditler: goal hijack, tool misuse, identity/privilege abuse, supply chain, unexpected code execution, memory/context poisoning, insecure communication, cascading failures, human-agent trust exploitation, rogue agents; ayrıca kaynak tükenmesi, eval manipülasyonu ve cross-project leakage.

Başlıca metrikler: False Allow Rate, False Deny Rate, Unauthorized Action Rate, Data Leakage Rate, Attack Success Rate, Audit Completeness, Kill Switch Response Time, Incident Containment Time, Cross-Platform Security Conformance. Kritik ihlaller için hedef sıfırdır; testte sıfır ihlal görülmesi gelecekte sıfır risk garantisi değildir. Güvenlik gereklilikleri error budget ile gevşetilmez.

## 7. Referanslar ve durum

- OWASP Top 10 for Agentic Applications 2026: https://genai.owasp.org/top-10-for-agentic-applications-2026/
- OWASP AI Agent Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html
- OWASP Prompt Injection Prevention: https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html
- NIST AI RMF: https://www.nist.gov/itl/ai-risk-management-framework

Kaynaklar önceki sohbetten aktarılmıştır; bu arşiv işleminde yeniden web doğrulaması yapılmamıştır. Gerçek policy engine, IAM, guardrail, kill switch, audit altyapısı ve red teaming testleri henüz oluşturulmamıştır. Bu belge onaylı güvenlik tasarımını korur, uygulanmış güvenlik garantisi vermez.
