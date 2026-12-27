# CodeBears — Architectural Principles

| Alan | Değer |
|---|---|
| Doküman kimliği | CB-ARCH-PRINCIPLES |
| Baseline | Konsolidasyon öncesi onaylanmış tasarım |
| Tarih | 2026-12-13 |
| Derleme sürümü | 0.1 |
| Durum | Onaylanan prensiplerin arşiv derlemesi; yeni mimari karar değildir |

Bu dosya İterasyon 1.3 öncesinde onaylanan CB-AP-001–009 prensiplerini, ilk genel mühendislik ilkelerini ve sonraki iterasyonlarda bunların nasıl yorumlandığını korur. İlk prensiplerin tam sohbet metni erişilebilir olmadığından açıklamalar mevcut özetlerden yeniden ifade edilmiştir. Kimlikler ve İngilizce adlar korunmuştur. Güvenlik ilkelerinin ayrıntısı `SECURITY-MANIFESTO.md` dosyasındadır. Henüz platform conformance testleri yapılmamıştır.

## 1. Genel mühendislik ilkeleri

| Prensip | Anlamı |
|---|---|
| Competency First | Personel rollerinden önce gerekli yetkinlikler tanımlanır; Discipline → Competency → Role ilişkisi kurulur. Unvan yetkinlik kanıtı değildir. |
| Separation of Concerns | Talimat, bilgi, çalışma altyapısı, döngü, araç, değerlendirme ve koordinasyon sorumlulukları ayrılır. |
| Independent Verification | Üretici kendi çıktısını tek başına onaylamaz; bağımsız kanıt ve yetkili kontrol gerekir. |
| Least Privilege | Yalnızca görev için gerekli erişim ve yetki verilir. |
| Evidence-Based Evaluation | Başarı gözlemlenebilir ve doğrulanabilir kanıtlara dayanır. |
| Continuous Improvement | Deneyim ve ölçümden gelen değişiklikler inceleme ve regression değerlendirmesinden geçer. |
| Human Oversight | Kritik işlemler ve kontrol düzlemi yetkili insan denetiminde kalır. |
| Platform Agnostic | Kurumsal tanımlar belirli bir model veya agent platformuna bağımlı olmamalıdır. |

## 2. Onaylanan platform bağımsızlığı ilkeleri

| ID | İlke | Anlamı / uygulama sınırı |
|---|---|---|
| CB-AP-001 | Model Independence | Agent kimliği, yetkinlik, görev, skill ve politika model sağlayıcısından bağımsız tanımlanır. Model seçimi doğrulanmış kapasite, güvenlik ve veri politikalarına dayanır. |
| CB-AP-002 | Harness Independence | Canonical tanımlar Codex, Claude Code, OpenCode veya GitHub Copilot'a bağlanmaz. Yerleşik harness mekanizmaları kullanılabilir; zorunlu kontroller eksikse güvenilir harici enforcement gerekir. |
| CB-AP-003 | Single Source of Truth | Her bilgi alanı için yetkili kaynak vardır. Platforma özel dağıtım dosyaları canonical kaynaktan türetilir; birbirinden bağımsız çelişen tanımlar oluşturulmaz. Tek fiziksel veritabanı zorunlu değildir. |
| CB-AP-004 | Open Standards First | AGENTS.md, Agent Skills, MCP, JSON Schema, YAML, Markdown, OpenAPI ve OpenTelemetry gibi açık veya yaygın sözleşmelerden uygun olduklarında yararlanılır. Standart kullanımı güvenlik veya davranış eşdeğerliği kanıtı değildir. |
| CB-AP-005 | Adapter-Based Integration | Ports & Adapters yaklaşımıyla platforma özel eşleme, konfigürasyon ve yetenek farkları dış katmanda yönetilir. Yerleşik yetenekler gereksiz yere yeniden geliştirilmez. |
| CB-AP-006 | Portable Agent Definitions | Agent tanımı ile instance, execution session, model ve deployment profile ayrılır. Bağımlılıklar, yetki, bağlam, loop ve değerlendirme referansları taşınabilir sözleşmelerle ifade edilir. |
| CB-AP-007 | Cross-Platform Evaluation | Her model/harness/adapter konfigürasyonu uygun ve karşılaştırılabilir eval'larla doğrulanır; taşınabilirlik eşit performans anlamına gelmez. |
| CB-AP-008 | Capability-Based Compatibility | Platform seçimi marka veya yalnızca sözde destek üzerinden değil doğrulanmış required/optional yetenekler üzerinden yapılır. Zorunlu yetenekler sağlanmadan çalışma başlatılmaz. |
| CB-AP-009 | Fail-Closed Security | Zorunlu güvenlik kontrolü eksikse, uygulanamıyorsa veya doğrulanamıyorsa işlem/deployment engellenir. Sessiz güvenlik düşürme ve onaysız fallback yapılmaz. |

## 3. Referans mimari

```text
Canonical definitions / policies / registries
                    │
          Compiler / resolver / packager
                    │
               Platform adapters
        ┌───────────┼───────────┬───────────┐
      Codex    Claude Code   OpenCode    Copilot
        └───────────┴───────────┴───────────┘
           External state, evidence, controls
```

- Control Plane: politika, yetki, onay, sertifikasyon, guardrail ve denetim kanıtlarının korunması.
- Execution Plane: agent, skill, tool, workflow, task ve workspace'lerin yetkili biçimde çalışması.
- Operations Plane: deployment, telemetry, reliability ve FinOps; Control Plane'i yetkisiz değiştiremez.
- Native Orchestration tek platformda; Federated Orchestration birden fazla platformda koordinasyon için düşünülen modlardır. Her iki modun aynı davranışı sağladığı henüz doğrulanmamıştır.
- Kalıcı kurumsal bilgi, hafıza, görev durumu ve kanıtlar yalnızca platform oturumlarında tutulmaz. Handoff için durum, artifact, erişim ve kanıtların birlikte taşınması gerekir.

## 4. Sonraki iterasyonlarda ortaya çıkan uygulama stratejileri

Bunlar yeni CB-AP kimlikleri değildir; onaylanan disiplinlerde yer alan uygulama tercihleri olup konsolidasyon sırasında örtüşmeleri incelenecektir.

| Strateji | Yorum |
|---|---|
| Composition over Duplication | Ortak talimat, skill, politika ve referanslar merkezi bileşenler olarak kullanılır. |
| File-Based First, Service-Based When Necessary | MVP'de uygun yerlerde Markdown, YAML, JSON ve Git; servisleşme ölçülen ihtiyaç ve güvenlik gerekliliklerine göre. |
| Native First, Custom When Necessary, Portable by Design | Platformun güvenilir yerleşik araçlarını kullan, gerektiğinde ortak adapter/araç geliştir. |
| MCP First, MCP Only değil | MCP araç ve veri entegrasyonu için seçenek; native, CLI ve API mekanizmaları da geçerli. A2A dış agent iletişimi için değerlendirilecek, kesin bağımlılık değil. |
| Open Standard First | Skill paketinde SKILL.md standardı, CodeBears yönetim metadata'sı ayrı sözleşme. |
| Deterministic When Possible, Agentic When Necessary | Deterministik işlem, doğrulama ve enforcement mümkünse geleneksel yazılımla gerçekleştirilir. |
| Evaluation before Deployment | Model, agent, skill, tool ve platform konfigürasyonları ilgili değerlendirmelerden geçer. |
| Bounded Autonomy | Personel otonom çalışabilir fakat yetkisini, bütçesini ve kontrol düzlemini değiştiremez. |
| Availability must not override Security | Fallback yalnızca uygun ve doğrulanmış konfigürasyonlarla mümkündür. |

## 5. Açık kararlar ve sınırlar

- Implementasyon dili (.NET dahil), framework, veri tabanı, policy engine, vector/graph store, deployment altyapısı ve observability backend kesinleşmemiştir.
- Örnek YAML ve C# sözleşmeleri tasarım örnekleridir; henüz çalışan şemalar veya uygulamalar değildir.
- Dört hedef platformun gerçek yetenek matrisi ve conformance sonuçları yoktur. Platform kısıtları, lisans koşulları ve veri işleme politikaları deployment öncesinde doğrulanmalıdır.
- Güvenlik, yetkinlik ve performans iddiaları yalnızca doğrulanmış kanıta dayanmalıdır.

**Kaynak:** CodeBears tasarım sohbeti, İterasyon 1.1–1.13 ve platform bağımsızlığı ara kararı. İlk dokuz prensibin açıklama metni özetlerden derlenmiştir; konsolidasyon veya yeni karar yapılmamıştır.
