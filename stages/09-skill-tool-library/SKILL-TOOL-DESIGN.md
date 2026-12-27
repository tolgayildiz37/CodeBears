# 09 — Skill ve araç kütüphanesi tasarımı

**Durum:** v1.0 · 09 tasarımı kullanıcı tarafından 27.12.2026 tarihinde onaylandı. 10 ayrı aşamada yürütüldü; **11 başlatılmadı.** 08 tasarımı, Agent Anatomy ve A0–A4 modeli kullanıcı tarafından onaylandı; gerçek agent, model, onay veya araç çalıştırma yetkisi verilmedi.

## 1. Kapsam ve seçim

Skill belirli bir uzmanlık prosedürü; tool kontrollü işlem arayüzüdür. Yetkinlik, role, skill, tool ve izin farklı kavramlardır. 09, onaylı tasarım kapsamındaki yedi skill ve on tool sözleşmesini tanımlar; çalışan araç, MCP sunucusu, hosta yüklenmiş skill veya gerçek erişim izni oluşturmaz. Sayılar agent veya servis sayısı değildir.

[Agent Skills specification](https://agentskills.io/specification), skill paketinde YAML frontmatter'lı `SKILL.md`, isim ile klasör eşleşmesi ve `name`/`description` alanlarını tanımlar. CodeBears governance metadata'sı ayrı registry'de tutulur; taslaklar `allowed-tools` veya otomatik izin vermez. [MCP tools specification](https://modelcontextprotocol.io/specification/2025-11-25/server/tools), tool input/output JSON Schema ve tanım metadata'sını tanımlar; metadata tek başına güvenlik kanıtı değildir. Bu paket MCP sunucusu veya MCP conformance iddiası değildir.

**Native First, Custom When Necessary:** var olan yerleşik araç ancak scope, data, izolasyon ve policy kontrolleri gerçek konfigürasyonda doğrulanabiliyorsa seçilir; değilse güvenilir adapter/custom araç değerlendirilir veya işlem kapalıdır. MCP, native, CLI ve API seçeneklerdir; MCP tek zorunlu arayüz değildir. Tool seçim sırası güvenlik/kaynak onaylarını aşmaz.

## 2. Skill envanteri

| ID | Skill | Sorumluluk |
|---|---|---|
| CB-SKILL-001 | scope-requirements | Yetkili kaynaklardan kapsam ve kabul önerisi |
| CB-SKILL-002 | architecture-review | Mimari sınır ve karar incelemesi |
| CB-SKILL-003 | scoped-change-design | Kapsamlı değişiklik ve izole test hazırlığı |
| CB-SKILL-004 | test-evidence-design | Ürün test senaryosu ve kanıt planı |
| CB-SKILL-005 | independent-evidence-review | Producer'dan bağımsız kanıt yeterliliği incelemesi |
| CB-SKILL-006 | guardrail-review | Güvenlik ve olumsuz durum incelemesi |
| CB-SKILL-007 | evidence-handoff | Kanıt ve açık risk içeren devir kaydı |

[Skill registry](SKILL-REGISTRY.yaml) candidate agent/role ve capability bağlantıları; [skills/](skills/) ayrı SKILL.md taslaklarıdır. Birden çok role/agent eşlemesi görev başında yetki birleştirme anlamına gelmez. 10 workflow tasarımı ayrı aşamada ele alındı.

## 3. Tool envanteri

| ID | Tool | Başlangıç riski | Tercih |
|---|---|---|---|
| CB-TOOL-001 | read_scoped_source | R1 | Native first |
| CB-TOOL-002 | search_authorized_knowledge | R1 | Native veya ihtiyaç halinde custom |
| CB-TOOL-003 | read_task_context | R1 | Native first |
| CB-TOOL-004 | apply_scoped_patch | R2 | Native first, izolasyon şart |
| CB-TOOL-005 | run_scoped_tests | R2 | Native first, allowlist ve izolasyon şart |
| CB-TOOL-006 | inspect_scoped_change | R1 | Native first |
| CB-TOOL-007 | append_protected_evidence | R2 | Güvenilir korumalı broker gerekiyorsa custom |
| CB-TOOL-008 | request_human_decision | R3 | Politika ve yetkiye bağlı native/custom |
| CB-TOOL-009 | create_change_request | R3 | Native first, harici etki doğrulaması |
| CB-TOOL-010 | execute_critical_release | R4 | Pilot dışı / deferred; yalnız sözleşme |

[Tool registry](TOOL-REGISTRY.yaml) on sözleşmeye bağlanır. R1–R4 başlangıç sınıflandırmasıdır; gerçek risk hedef, veri, ortam, parametre ve etkiyle yeniden değerlendirilir. Hassas veri okuması güvenli kabul edilmez. CB-TOOL-010 için insan onayı her durumda gereklidir ve bu aşamada herhangi bir araç çalıştırılamaz.

## 4. Ortak yetki, durum ve sonuç kuralları

Effective permission = principal ∩ onaylı görev/rol ∩ kaynak/veri ∩ ortam/tool ∩ policy ∩ geçerli A seviyesi tavanı ∩ limit ∩ gereken insan onayı. Belirsizlik veya zorunlu kontrol eksikliği deny/blocked; yüksek A düzeyi ek izin veya R4 onay muafiyeti değildir. Onay hedef/parametre/artifact/sürüm ve geçerliliğe bağlıdır. İlgili reviewer aynı gerçek producer olamaz.

İşlem yaşam döngüsü: resolve → input validation → authorization/risk → gerekli insan onayı → kontrollü execution → observed outcome/evidence → sonuç. Tool açıklaması, MCP annotation, skill frontmatter veya agent kendi beyanı enforcement değildir. Gizli veriler prompt/log/audit içine yazılmaz; kanıt referans ve digest üzerinden erişim kontrollüdür.

Mutation timeout/unknown outcome: sonucu başarı veya başarısızlık varsayma; hedef sistemde güvenilir state ve idempotency key ile sonucu gözle, gerekiyorsa insana escalate et; ancak önceki etki ve yeni yetki/onay doğrulandıktan sonra yeniden deneme değerlendirilir. İstek gönderilmesi veya onay talebinin açılması insan onayı demek değildir. `success` sonucu gerçek state verification gereksinimini ortadan kaldırmaz.

## 5. Sonraki sınır

Skill/tool sözleşme ve sınırlı örnekler 09 tasarımıdır. 10 task/workflow state machine, routing ve iş birliğini ayrı aşamada tasarladı; 11 adapter ve platform conformance; 12 çalışan implementasyon; 13 gerçek bağımsız evaluation ve certification içindir. [Kararlar ve riskler](DECISIONS-AND-RISKS.md) · [Doğrulama](VALIDATION.md) · [10'a koşullu devir](HANDOFF-10.md).
