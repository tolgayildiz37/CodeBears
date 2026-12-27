# CodeBears — Discipline Consolidation & Rationalization Plan

| Alan | Değer |
|---|---|
| Doküman kimliği | CB-PLAN-AI-CONSOLIDATION |
| İterasyon | 1.14 |
| Tarih | 2026-12-13 |
| Baseline | 13 onaylı disiplin, 347 kaynak yetkinlik |
| Durum | Plan derlemesi; konsolidasyon başlamadı |
| Hedef | AI Engineering Discipline Catalog v1.0 (ayrıca onaylanacak) |

## 1. Amaç ve kapsam

Konsolidasyon, katalog refactoring işlemidir: örtüşen yetkinlikleri ve deliverable'ları incelemek, ortak sorumlulukları tanımlamak, birincil sahiplik ve bağımlılıkları netleştirmek ve gereksiz karmaşıklığı azaltmak. Amaç sayısal küçülme değildir; gerekli olan 347 yetkinlik de korunabilir. Disiplinleri birleştirmek, onaylı tasarımları geçersiz kılmak veya implementasyona başlamak bu aşamanın otomatik sonucu değildir.

Kapsam yalnızca mevcut AI Engineering kataloğudur. Software Engineering ve Organizational & Management katalogları, nihai rol ataması, fiziksel agent/tool/skill üretimi, platform seçimi, runtime geliştirme ve gerçek sertifikasyon sonraki aşamalardır.

## 2. Başlangıç kaynakları ve doğrulama

| Dosya | Kullanım |
|---|---|
| `AI-ENGINEERING-DISCIPLINE-CATALOG.md` | 13 disiplinin tasarım baseline'ı, ilkeler, yöntemler, deliverable'lar, metrikler ve anti-pattern'ler |
| `AI-ENGINEERING-COMPETENCY-CATALOG.yaml` | 347 orijinal yetkinliğin kimliği, adı ve sorumluluğu |
| `ARCHITECTURAL-PRINCIPLES.md` | Genel ilkeler, CB-AP-001–009 ve uygulama stratejileri |
| `SECURITY-MANIFESTO.md` | CB-SP-001–015 ve güvenlik modelleri |
| `CONSOLIDATION-PLAN.md` | Bu çalışma planı |

Kaynak otoritesi: onaylanmış sohbet kararları; dosyalar bunların arşiv derlemesidir. İlk üç disiplinin tam özgün sohbet metni mevcut derlemede erişilebilir değildi; isim/ID listesi özetlerden, açıklamalar yeniden ifade edilerek oluşturuldu. Gerekli ayrıntı veya çelişki tespit edilirse özgün kaynaktan doğrula veya kullanıcıya bildir. Bu boşlukları onaylanmış yeni tasarım gibi doldurma. Sonraki on disiplinin açıklamaları da birebir transkript değil, yapılandırılmış derlemedir. Dosyaların projeye eklenmesi kullanıcı tarafından yapılacaktır; tek başına indirme proje kaynaklarına yükleme değildir.

**Başlangıç kontrolü:** 13 disiplin, 347 farklı kimlik, özgün sürümler (PE/CE v0.2, diğerleri v0.1), 9 mimari ve 15 güvenlik prensibi; Markdown/YAML ID uyumu; zorunlu kaynakların bulunabilirliği. Bu kontrollerden sonra açık kaynak boşlukları için karar al. İlgili adımı etkileyen eksiklik çözülmeden kesin karar verme.

## 3. Değişmez çalışma kuralları

- Orijinal baseline dosyalarını yerinde değiştirme. Yeni sürüm ve değişiklik günlüğü üret.
- Orijinal ID ve kaynak iterasyonlarını koru; yeni tanımlarla arasındaki mapping'i oluştur.
- Ad benzerliği tek başına birleştirme nedeni değildir. Hedef, uygulama, kanıt, yetki, kapsam ve uzmanlık farklarını incele.
- Ortak prensipleri merkezi tanımlarken disipline özgü uygulamaları koru. İlgili disiplinin sorumluluğunu tamamen silme.
- Değerlendirme bağımsızlığı, least privilege, fail-closed, protected control plane ve human sovereignty kuralları zayıflatılamaz.
- Yetkinlik, skill, tool, role, workflow, deliverable ve politika birbirine karıştırılmaz.
- Kararları gerekçeli ve geri izlenebilir sun. Her alt iterasyonda kullanıcı onayı alınmadan sonraki aşamaya geçme.
- Sayı azaltma hedefi, performans eşikleri, personel sayısı ve implementasyon teknolojisi uydurma. Örnek değerleri gerçek ölçüm sayma.

## 4. Alt iterasyon planı

| İterasyon | Çalışma | Beklenen çıktı ve geçiş kriteri |
|---|---|---|
| 1.14.1 | Duplicate Competency Analysis | 347 ID'nin tamamını kapsayan benzerlik/örtüşme analizi; potansiyel gruplar, farklılıklar, kaynak belirsizlikleri. Henüz merge yok. Kullanıcı onayı. |
| 1.14.2 | Shared Competency Extraction | Ortak yetkinlik aileleri, specialization ilişkileri, birleştirme/koruma önerileri ve gerekçeleri. Kullanıcı onayı. |
| 1.14.3 | Discipline Boundary Refinement | 13 disiplinin amaç, kapsam, sorumluluk ve hariç tutulan alanlarının netleştirilmesi. Çatışmaların raporu. Kullanıcı onayı. |
| 1.14.4 | Competency Ownership Matrix | Her önerilen yetkinlik için birincil sahibi ve katkı veren disiplinler; bağımsız değerlendirme ve uygulama sınırları. Kullanıcı onayı. |
| 1.14.5 | Discipline Dependency Graph | Tipli bağımlılıklar; gerekli/opsiyonel, tasarım/runtime, döngü ve bootstrap analizi. Kullanıcı onayı. |
| 1.14.6 | Deliverable Consolidation | Ortak sözleşme/policy/registry/test envanteri, specialization ve source mapping. Kullanıcı onayı. |
| 1.14.7 | Architectural Principle Consolidation | Genel, mimari, güvenlik ve uygulama prensipleri arasında çapraz referans ve çelişki kontrolü. Güvenlik zayıflatılmaz. Kullanıcı onayı. |
| 1.14.8 | MVP Scope & Priority Classification | P0–P3 öncelik önerileri, gerekçeler, bağımlılıklar ve minimum güvenli kapsam. Kullanıcı onayı. |
| 1.14.9 | Final AI Engineering Discipline Catalog v1.0 | Yeni katalog, orijinal → yeni mapping, changelog, ownership, dependency, deliverables, prensipler ve MVP kapsamı. Nihai kullanıcı onayı. |

Yukarıdaki çıktı isimleri ve geçiş ölçütleri planı somutlaştırmak için derleme sırasında eklenmiş önerilerdir; konsolidasyon kararları değildir.

## 5. Öncelik sınıflandırması (önerilen)

| Seviye | Anlamı |
|---|---|
| P0 — Foundation | Sistemin çalışabilmesi için zorunlu |
| P1 — Essential | İlk kullanılabilir sürüm için gerekli |
| P2 — Advanced | Operasyonel olgunluk için gerekli |
| P3 — Optional | İhtiyaç ortaya çıktığında geliştirilecek |

P0/P1 içinde riskle uyumlu zorunlu güvenlik kontrolleri bulunmalıdır. Bu sınıflandırma yetkinlik L1–L5 seviyesinden, sertifikasyon durumundan ve otonomi seviyesinden farklıdır. Şu anda hiçbir kaynak yetkinliğe P0–P3 atanmamıştır.

## 6. İncelenecek örtüşme alanları (adaylar, karar değil)

| Aday aile | Örnek disiplinler / kaynak ID'ler | İnceleme sorusu |
|---|---|---|
| Portability | PE-16, CE-18, HE-02, LE-02, AE-09, OE-02, EE-15, ME-02, KE-02, TE-02, SE-02, GE-02, AO-02 | Ortak ilke ve disipline özgü uyarlama/eval ayrımı nedir? |
| Evaluation | PE-14, CE-15, HE-20, LE-21, AE-06, OE-27, EE-12, ME-27, KE-29, TE-28, SE-25, GE-28, AO-21 | Evaluation Engineering metodolojisi ile domain uzmanlığı nasıl ayrılır? |
| Security / authorization | HE-09, HE-10, AE-11, TE-18, GE-12, GE-13, ME-22, SE-21, KE-27 | Politika, yetki, teknik enforcement ve test sahipliği nasıl ayrılır? |
| Lifecycle / versioning | PE-12, AE-18/19, ME-28, KE-22/30, TE-30/32, SE-24/28, AO-04 | Ortak lifecycle standardı ve bileşene özgü süreçler nasıl yönetilir? |
| Observability | HE-17, TE-26, EE-27, AO-12–16 | Telemetry üretimi, standardizasyon, toplama ve analiz sınırı nerede? |
| Resource management | HE-16, LE-17, OE-23, TE-25, AO-24/27 | Bütçe politikası, dağıtım ve çalışma zamanı enforcement nasıl ayrılır? |
| Human approval | HE-18, LE-20, OE-25, GE-18 | Onay gereksinimi, workflow ve teknik uygulama sahipliği nedir? |
| Recovery | HE-15, LE-18, ME-24, OE-24, AO-29/31 | Task, workflow, storage ve platform kurtarma farkları nedir? |
| Task decomposition | LE-10, OE-05 | Tek görev içi adımlar ile agent'lar arası iş dağıtımı ayrımı nedir? |
| Competency validation | AE-06, EE-12 | Agent profili ile bağımsız doğrulama sahipliği nasıl ayrılır? |
| Retrieval | CE-07, ME-11, KE-15/16/17 | Kaynak arama, deneyim getirme ve context seçimi farkı nedir? |

Tablo yalnızca potansiyel inceleme alanlarını örneklendirir. Eksiksiz duplicate analizi değildir; 1.14.1 gerçekleştirilmemiştir.

## 7. İzlenebilirlik için önerilen çalışma şablonu

```yaml
source_ids: [AE-06, EE-12]
source_versions: ["0.1", "0.1"]
proposed_relation: overlapping_scope
proposed_action: pending_analysis
new_competency_ids: []
primary_owner: null
contributing_disciplines: []
rationale: null
source_gaps: []
review_status: pending
```

Önerilen ilişki türleri: exact duplicate, overlapping scope, shared foundation, specialization, dependency, distinct, conflict, unclear. Önerilen kararlar: retain, merge, split, rename, move, reference, deprecate (yerine geçen tanım ve gerekçe ile). Bunlar 1.14.1/1.14.2 sırasında onaya sunulacak çalışma kavramlarıdır.

Mapping kontrolleri: her orijinal ID en az bir yeni karşılığa veya gerekçeli kaldırma kararına bağlanmalı; her yeni ID kaynaklarını göstermeli; belirsizlikler açıkça belirtilmeli; kritik kontroller korunmalı; sayımlar güncellenmeli. Her birleştirmenin onay kaydı bulunmalı.

## 8. Yeni sohbet başlangıç prompt'u

```text
CodeBears projesi kapsamında İterasyon 1.14 — Discipline Consolidation & Rationalization çalışmasını başlatacağız.

Proje kaynaklarındaki AI-ENGINEERING-DISCIPLINE-CATALOG.md, AI-ENGINEERING-COMPETENCY-CATALOG.yaml, ARCHITECTURAL-PRINCIPLES.md, SECURITY-MANIFESTO.md ve CONSOLIDATION-PLAN.md dosyalarını oku. Önceki tasarım aşamasında onaylanan 13 AI Engineering disiplinini, 347 yetkinliği, mimari prensipleri ve Security Manifesto'yu referans al.

Kaynakların eksiksizliğini ve aralarındaki uyumu doğrula. Dosyalardaki kaynak sınırlamalarını dikkate al; eksik veya çelişkili bilgileri açıkça bildir. Eksik ayrıntıları onaylı gerçek gibi uydurma. Orijinal baseline dosyalarını değiştirme.

Daha önce onaylanmış tasarım kararlarını koru. Gerçek tekrarları tespit et, ortak yetkinlikleri belirle, disiplin sınırlarını netleştir ve birincil sorumlulukları tanımla. Konsolidasyonu sırf yetkinlik sayısını azaltmak amacıyla gerçekleştirme. Önceki ID'lerle yeni tanımlar arasındaki izlenebilirliği koru.

Türkçe, uzman yazılım mimarı yaklaşımıyla ve iteratif olarak çalış. Her alt iterasyonu değerlendirmeme sun; sorularımı cevapla ve onayım olmadan sonraki alt iterasyona geçme. Yeni mimari kararları ve varsayımları açıkça işaretle.

Yalnızca İterasyon 1.14.1 — Duplicate Competency Analysis ile başla. Henüz nihai birleştirme yapma.
```

## 9. Genel yol haritası (önceki sohbetten)

1. AI Engineering Discipline Catalog — tasarım onaylandı.
2. Discipline Consolidation — başlamadı.
3. Software Engineering Discipline Catalog.
4. Organizational & Management Catalog.
5. Competency Framework & Matrix.
6. Organizational Design.
7. Role & Responsibility Design.
8. Virtual Employee Design.
9. Skill & Tool Library.
10. Workflow & Collaboration Design.
11. Platform Adapter Design.
12. CodeBears MVP Implementation.
13. Evaluation & Certification.

**Durum:** Henüz hiçbir yetkinlik birleştirilmemiş, yeni ID atanmamış, nihai sahiplik veya MVP öncelikleri belirlenmemiştir. Bu planın yeni detayları birer öneridir ve sonraki sohbette kullanıcı onayına tabidir.
