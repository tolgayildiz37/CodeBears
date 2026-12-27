# CodeBears — Competency Framework & Matrix
**CB-CF-05 · v1.0-rc.1 · 2026-12-14 · BLOCKED_FOR_FINAL_FREEZE_SOURCE_MISMATCH**

## 1. Amaç ve kapsam
05, Discipline → Competency → Role ilişkisini tasarım düzeyinde normalize eder; role, personel, department, workflow, tool/skill implementasyonu veya runtime platformu seçmez. 06 başlatılmadı. 01–04 onay geçmişi korunur. Kullanıcı ara soru ve ara onay talep etmedi; bu komut hazırlık yetkisidir, nihai onay değildir.

**Kaynak sınırı:** PROJECT-STATUS v0.8 üç v1.0 katalog onayı kaydediyor. Ancak erişilebilir AI dosyası 01 arşivi (347), SW ve OM dosyaları RC metadata'sı taşıyor; v1.0 ZIP'lerin içeriğine erişilemedi. 02 raporundaki iki onaylı alias ve beş rename uygulanarak 345 AI kayıtlı bir çalışma görünümü üretildi; v1.0 tanım/ownership/priority/gate birebir eşitliği doğrulanmadı. SW/OM v1.0 ile RC farkı da doğrulanmadı. Bu yüzden matrisi onaylanmış SSOT yerine kullanma. `SOURCE-AUDIT-AND-DECISIONS.md` blocker ve reconcile planıdır.

## 2. Kavramsal model ve veri otoritesi
- **Discipline:** bir bilgi ve sorumluluk alanı; organizasyon birimi veya insan/agent değil.
- **Competency:** belirli koşullarda gözlemlenebilir sonuç üreten, değerlendirilebilir kabiliyet. Skill (uygulama prosedürü), tool (işlem arayüzü), knowledge (yetkili bilgi), role (sorumluluk), permission (izin) ve autonomy (hareket sınırı) ayrı sözleşmelerdir.
- **Family:** ortak yöntem ve rubric sınıflandırması. Bir kaydın bir primary family ve ek family üyelikleri olabilir. Family yeni competency veya sertifika değildir.
- **Owner:** her canonical ID için bir tanım sahibi; contributor/consumer farklı olabilir. Owner ataması permission, personel, onay veya deployment yetkisi vermez. 06/07 organizasyon ve rol tasarımı bağımsız aşamadır.
- **Specialization:** genel yetkinliğin teknoloji/kapsam profili. Parent/child ayrı evidence gerektirir; parent L3, child L3 anlamına gelmez. .NET aday profildir, seçilmedi.
- **SSOT:** onaylı kaynak kataloglar tanım ve önceki AI kararları için yetkili kalır; onaydan sonra 05 matrix ortak sınıflandırma/priority/owner projection kaynağı, mapping alias/ilişki kaynağı, rubric assessment kontratı, dependencies typed interface kaynağı olur. Bu RC yalnız öneri; kaynaklar değiştirilmedi. CB-AP/SP normatif üstünlüğü devam eder.

## 3. Kayıt modeli
| Alan | Anlamı |
|---|---|
| id / source_ids | Canonical kimlik, kaynak izlenebilirliği. Alias yeni bağımsız competency değildir. |
| domain / kind | AI, SW, OM; general/canonical veya koşullu specialization. |
| primary_owner / owner_status | Definition stewardship; kaynak ve doğrulama durumu. |
| family_refs / primary_family / rubric_ref | Ortak yöntem ve ana rubric seçimi. |
| priority / priority_status | MVP sıralama önerisi veya kaynak değeri eksikse null; seviye ve izin değildir. |
| activation | Uygulanabilir feature, bağımlılık ve zorunlu kontrol koşulu. |
| evidence_candidate | Değerlendirilecek örnek artifact/senaryo, gerçekleşmiş kanıt değil. |
| required_level / validated_level / certified_level | Personel veya role bağlanmamış matriste null; gerçek atamalar ayrı kayıt. |
| parent_competency_id / technology_profile | Yalnız specialization; sertifika mirası yok. |

**Envanter:** 41 disiplin; 649 kaynak ID (347 AI + 183 SW + 119 OM), iki onaylı 02 alias sonrası 647 çalışma canonical ID: 635 genel + 12 koşullu .NET. Bu, 647 birbirinden bağımsız iş, tool veya agent gerektirmez. 30 family (F01–F21 tarihsel AI sınıflandırması + F22–F30 önerilen genişletme). AI üyelikleri erişilen 1.14.2 taslağından aktarılmıştır; canonical v1.0 ile kıyas şarttır.

## 4. Örtüşme ve sahiplik kararı
Eşdeğerlik ölçütü: aynı davranış, aynı kapsam/nesne, aynı zorunlu kontrol, aynı bağımsız kanıt ve değişiklik sahibi. Sadece isim benzerliği veya ortak test tekniği eşdeğerlik değildir. 29 SW + 43 OM hedefli ilişki için retain-both kararı önerildi. Shared method → ortak family/uygulama şablonu; adjacent/distinct → ayrı sorumluluk; conditional interface → yönü ve tetikleyicisi olan kontrat. Yeni merge yapılmadı. M04/M05 kaynak boşluğu nedeniyle tutulur. İncelenen pair set bütün olası çiftlerin semantik analizi değildir; yeni aday ancak kanıt ve değişiklik onayıyla ele alınır.

| Örtüşme | Stewardship sınırı |
|---|---|
| Evaluation | EE agent/bileşen yetkinliği; SW-QAT ürün kalitesi; OM-QMG kabul yönetişimi; OM-AAS bağımsız assurance. |
| Authorization | OM-GOV normatif hak ve onay, GE agent güvenliği, HE teknik enforcement, SW-SEC uygulama authorization; insan nihai yetki. |
| Architecture | SW-ARC ürün/sistem, HE/AE/TE kendi AI bileşen sözleşmeleri; OM-STR değer/strateji. |
| Reliability | SW-REL ürün SLO, AO agent operation, GE security incident, OM-RSK kurumsal continuity. |
| Competency | RES talep/gap, AE required profile, EE independent assessment; gerçek sertifika yetkili insan. |
| Knowledge | KE yetkili bilgi, ME deneyim, CE anlık bağlam; SW-MNT teknik doküman içeriği ve OM-CMP normatif retention. |

## 5. Seviye modeli
| Level | Anlamı | Gözlemlenebilir kapsam |
|---|---|---|
| L1 | Foundation | explain scope, produce minimal artifact with supplied inputs, identify a stop/approval condition |
| L2 | Practitioner | produce reproducible artifact, pass normal and negative cases within explicit scope, record assumptions |
| L3 | Advanced | resolve ambiguity or failure, compare alternatives, demonstrate integration/regression and escalation |
| L4 | Expert | design and review controls across interfaces, test failure/conflict modes, quantify trade-offs, independent review |
| L5 | Principal | define reusable standard and exception process, independently validated across distinct contexts, demonstrate systemic outcome without weakening mandatory controls |

Required: bir role/görev için gereken minimum L ve bağlam (daha sonraki role tasarımında); Validated: gerçek bağımsız değerlendirmede kanıtlanan L ve konfigürasyon; Certified: geçerli independent validation, yetkili insan onayı, scope ve zaman sınırı olan kayıt. Bunlar üç farklı eksen; Required → Validated → Certified otomatik geçiş değildir. `null` bilinmiyor/atanmadı demektir, L0 değildir. Bir agent için uygunluk ancak requested scope'ta required level karşılanıyor, gerekli certification geçerli, kontrol ve izin tüm koşulları sağlanıyorsa kabul edilebilir. Daha yüksek L daha fazla permission vermez.

## 6. P0–P3, feature gate ve dependency
| P | Anlamı |
|---|---|
| P0 | Minimum güvenli temel veya kapsam etkinse zorunlu kontrol. |
| P1 | İlk kullanılabilir pilot için esas kabiliyet. |
| P2 | İleri olgunluk veya pilot sonrası genişletme. |
| P3 | Koşullu teknoloji/opsiyonel kapsam. |

P0–P3, L1–L5, R0–R4 risk, A0–A4 autonomy ve certification birbirinden ayrı. P2/P3 zorunlu kontrol erteleme izni değildir. İlgili özellik açılırsa uygulanabilir kontrol/dependency P0-effective olur; eksik veya belirsizse özellik kapalı kalır. 02 onaylı AI aggregate P0/P1/P2/P3 = 174/129/32/10; tekil 345 priority değeri erişilemediğinden matrix'te `null` ve açık status. Uydurma dağıtım yapılmadı. Yeni SW/OM için 302 priority önerisi mevcut (tablo aşağıda); pilot kapsamı onaylanmadan backlog değildir.

| Domain | P0 | P1 | P2 | P3 | Unresolved |
|---|---:|---:|---:|---:|---:|
| AI | 0 | 0 | 0 | 0 | 345 |
| SW | 84 | 49 | 38 | 12 | 0 |
| OM | 69 | 13 | 37 | 0 | 0 |

Dependency edge yönü consumer → provider; design input, normative input, evidence input, conditional escalation veya specialization basis. 35 öneri edge (12 parent + 23 cross-domain). Bu graph runtime çağrı sırası veya her durumda bütün prerequisite'leri yükleme emri değildir. 02 onaylı AI dependency graph ve GATE-BASE/TOOL/REVIEW/MULTI/MEM/KNOW/SKILL/PORT/RECOVERY ID listeleri bulunamadı; mevcut gate semantiği korunur ve exact list gelmeden ilgili activation/closure onaylanmaz. Circular runtime assumption yapılmaz. `COMPETENCY-DEPENDENCIES.yaml` yalnız doğrulanabilir yönde önerilen ek edge'leri içerir.

## 7. Kanıt ve güvenlik
`COMPETENCY-RUBRIC.yaml` 30 aile için beş seviyeli rubric; her satırda competency-specific sorumluluk ve evidence adayına bağlanır. `COMPETENCY-EVALUATION-RUBRIC.md` assessment/certification protokolü ve örnekleri. Evidence config + scope + rubric + fixture + policy + artifact digest'e bağlanır. Deterministic when possible, independent reviewer, no self-authorization, fail-closed, protected control plane, data minimization; mandatory gate fail veya unknown → işlem engellenir. Sertifika gerçek evidence olmadan verilmez. 13 gerçek evaluation/certification aşaması değildir; 05 tasarım aşamasıdır.

## 8. Karar ve kapanış sınırı
Bu aşama için design package hazırlanmıştır; kaynak reconciliation ve nihai kullanıcı onayı olmadan COMPLETED/v1.0 freeze yapılamaz. 06 NOT_STARTED. 12 Codex implementation ve 13 gerçek değerlendirme başlatılmadı. Yeni kararların tümü öneridir (D05-01–08); kaynaklar ve önceki onaylar sessizce değiştirilmedi.
