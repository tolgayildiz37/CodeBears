# 09 — Karar ve risk kaydı

Durum: **D09-01–10 27.12.2026 tarihinde kullanıcı tarafından onaylandı; R09-01–08 açık kalır.** [Kabul kaydı](ACCEPTANCE.md).

| ID | Tasarım kararı | Sınır |
|---|---|---|
| D09-01 | Yedi görev odaklı, Agent Skills biçiminde SKILL.md taslağı | Hosta kurulmuş skill veya çalışma yetkisi değildir. |
| D09-02 | Skill metadata, role/agent/tool adayları ayrı registry'de | Her call aktif role ve yetkisine göre değerlendirilir; rol birleşimi izin vermez. |
| D09-03 | On canonical tool capability sözleşmesi | Çalışan tool, MCP server, gerçek provider veya verilmiş grant değildir. |
| D09-04 | Native first; kontrol gereksinimi doğrulanamazsa custom/adaptör veya deny | Platforma özel yetenekler 11'de; runtime test/implementasyon 12–13'te. |
| D09-05 | Tool başına JSON Schema input/output, hata ve evidence | Örnek şema kontrolü gerçek authorization veya MCP conformance değildir. |
| D09-06 | İşlem, bağlam ve veri sınıfına göre R1–R4 yeniden değerlendirmesi | R4 insan onayı; R3 politika gerektirirse insan onayı; unknown fail-closed. |
| D09-07 | Mutation unknown outcome için önce authoritative state reconciliation | İdempotency key tek başına garanti değildir; etki/izin belirsizliğinde retry yok. |
| D09-08 | Protected evidence yalnız yetkili güvenilir broker üzerinden | Agent kendi kanıtını kendisi bağımsız onaylayamaz; teknik broker henüz yok. |
| D09-09 | Kritik release capability R4 olarak pilot dışında ertelenir | Sözleşme üretim deploy izni, kodu veya çalışma kanıtı değildir. |
| D09-10 | 08 A0–A4 modele bağlı değerlendirme; seviye task-specific | Hiçbir personele seviye veya genişletilmiş yetki atanmadı. |

| Risk | Açık durum / sınır |
|---|---|
| R09-01 Gerçek platform kontrolleri | Host sandbox, egress, identity, audit ve native tool yetkileri test edilmedi; 11/12 doğrulaması olmadan aktivasyon yok. |
| R09-02 Supply chain | Skill/tool provenance, pin, dependency/lisans ve güvenilir kaynaklar için süreç tasarlanacak; teknik uygulama yok. |
| R09-03 Tool granularity | Tool adaylarının maliyet, kapsam ve birlikte kullanılabilirliği gerçek görev olmadan ölçülmedi; 10/11'de gözden geçir. |
| R09-04 Evidence / idempotency | Korumalı broker ve hedef sistem key/state semantics uygulanmadı; unknown outcome güvenli retry kanıtlanmadı. |
| R09-05 Agent Anatomy tarihi | Önceki 16 bileşen ve A0–A4 tam metni görünmüyor; yeni 08 modeli kabul edildi ancak tarihsel eşdeğerlik doğrulanmadı. |
| R09-06 İnsan ve bağımsızlık | Gerçek yetkili insan, bağımsız reviewer, bütçe/limit ve pilot henüz atanmamış; ilgili gate bekler. |
| R09-07 Yetkinlik/eval | 07 role minimum ve 08 personel gereksinimleri gerçek Validated/Certified değil; görev/feature ve mandatory gate ek kapsam doğurur. |
| R09-08 Şema ve standartlar | Yerel denetim JSON Schema'ın kullanılan alt kümesine ve SKILL frontmatter biçimine bakar; bağımsız tam standart veya runtime conformance değildir. |

Kaynaklar: [Agent Skills specification](https://agentskills.io/specification), [MCP tools specification](https://modelcontextprotocol.io/specification/2025-11-25/server/tools), [MCP security best practices](https://modelcontextprotocol.io/docs/2025-11-25/tutorials/security/security_best_practices) ve [CodeBears güvenlik manifestosu](../../docs/governance/SECURITY-MANIFESTO.md).
