# CodeBears — 04 Research, Boundary & Consolidation Report

**Sürüm:** 1.0 · **Tarih:** 2026-12-14 · **Durum:** APPROVED (tasarım)

## 1. Başlangıç ve çalışma yetkisi (3.0)

Kullanıcı talimatı: “CodeBears 04'e geç ve hepsini tamamla. Bana bir şey sorma. Sadece en son her şeyi yapınca özet geç. 05'e geçme.” 03 v1.0 onaylı; PROJECT-STATUS v0.6 ve 03 handoff 04 başlatma ön koşulunu sağlar. Bu komut 04 kapsamını ara soru/ara onay beklemeden sıralı hazırlama yetkisidir; henüz görülmemiş tasarım kararlarının nihai kabulü değildir. Önceki 02/03 toplu RC ve nihai kabul örnekleri ile uyumlu olarak RC hazırlığında son onaylı iterasyon 2.15 olarak korunmuştu. Nihai onay: 04 sohbeti, 2026-12-14: “onaylıyorum. 05'e geçme”. 3.0–3.15 toplu kabul edildi. Roadmap §5/04 uygulanır; 05 açılmaz.

Güncel AI ve SW katalogları, AI consolidation/dependency/deliverable ve önceki analizler, 03 research/validation/mapping, roadmap/status/handoff ile CB-AP/CB-SP kaynakları incelendi. YAML preflight: 13 AI disiplin, 345 canonical / 347 source mapping, 21 AI family, 19 shared contract, 227 source deliverable; 14 SW disiplin, 171 genel + 12 koşullu .NET; 9 mimari, 15 güvenlik prensibi. 03 kaynak hash kayıtlarından güncel status hariç 13 eşleşme; eşleşmeyen: yok. Eski 01 özgün 347 kayıtlı baseline dosyaları ayrı fiziksel kaynak olarak mevcut değil; v1.0 metadata'lı dosyalar sürüm eki olmadan yüklenmiş. S01/S02/S06, M04/M05 merge belirsizliği ve SW-R01–05 miras; 04 bunları kesinleştirmez. No current implementation or certification authorization.

## 2. Araştırma ve kapsam haritası

21 dış kaynak referansı (erişim 2026-12-14). Bunlar tematik tasarım girdisidir. Ücretli standartların tam metni veya madde bazlı conformance analizi yapılmadı. Bazı kaynaklar yalnızca arama özeti; özellikle PMI ve IIA açımları başarısız. NIST AI RMF 1.0 sabit referans olarak kullanıldı; güncelleme süreci bu tasarımda normatif kabul edilmedi. SFIA seviyeleri CodeBears L1–L5'e çevrilmedi; hiçbir yöntem, çerçeve veya sertifika zorunlu ilan edilmedi. Aşağıdaki yetkinlikler özgün CodeBears sentezidir, kaynakların birebir metni değildir. Referanslar disiplin düzeyinde tematik, tek tek her satır için standart maddesi iddiası yoktur. FinOps Foundation Framework kaynağı CC BY 4.0 olarak belirtilmiştir.

| Ref | Kaynak | Kullanım | İnceleme düzeyi |
|---|---|---|---|
| OM-SRC-01 | [ISO 37000:2021 Governance of organizations](https://www.iso.org/standard/65036.html) | Kurumsal yönetişim ve amaç. | HTML abstract |
| OM-SRC-02 | [SFIA 9 skills directory](https://sfia-online.org/en/sfia-9/skills/all-skills-a-z) | Yönetim, strateji, organizasyon, kalite, finans ve paydaş alanlarının envanter karşılaştırması; seviyeler aktarılmadı. | HTML directory |
| OM-SRC-03 | [PMI PMBOK Guide Eighth Edition](https://www.pmi.org/standards/pmbok) | Proje/program kapsamı, takvim, finans, risk ve kaynak yönetimi. | Arama özeti; doğrudan açım başarısız |
| OM-SRC-04 | [IIA Statements of Position / Three Lines Model](https://www.theiia.org/en/resources/statements-of-position) | Governing body, yönetim ve bağımsız assurance ayrımı; organizasyon şeması kopyalanmadı. | Arama özeti; doğrudan açım başarısız |
| OM-SRC-05 | [NIST AI RMF 1.0 Core](https://airc.nist.gov/airmf-resources/airmf/5-sec-core/) | Govern, map, measure, manage ve AI yaşam döngüsü boyunca gözetim. | HTML core |
| OM-SRC-06 | [ISO/IEC 42001:2023 AI management system](https://www.iso.org/standard/42001) | Kurumsal AI yönetim sistemi kapsamı; teknik agent guardrail değil. | Arama sonucu kamuya açık overview |
| OM-SRC-07 | [OECD AI Principles (2024 update)](https://www.oecd.org/en/topics/sub-issues/ai-principles.html) | İnsan denetimi, şeffaflık ve sorumluluk alanları. | Arama sonucu sayfa özeti |
| OM-SRC-08 | [NIST CSF 2.0](https://www.nist.gov/publications/nist-cybersecurity-framework-csf-20) | Kurumsal siber risk yönetişimi ile teknik kontrol ayrımı. | Arama özeti |
| OM-SRC-09 | [SFIA 9 Product management](https://sfia-online.org/en/sfia-9/skills/product-management) | Ürün vizyonu, değer ve yaşam döngüsü. | Arama özeti |
| OM-SRC-10 | [Scrum Guide (November 2020)](https://scrumguides.org/scrum-guide) | Ürün hedefi ve backlog; Scrum zorunlu yöntem değil. | Arama özeti |
| OM-SRC-11 | [SFIA 9 Workforce planning](https://sfia-online.org/en/sfia-9/skills/workforce-planning) | Kapasite ve yetkinlik arz/talep planlama. | Arama özeti |
| OM-SRC-12 | [SFIA 9 Organisational capability development](https://sfia-online.org/en/sfia-9/skills/organisational-capability-development) | Organizasyonel kabiliyet ve iyileştirme. | Arama özeti |
| OM-SRC-13 | [FinOps Foundation Framework (CC BY 4.0)](https://www.finops.org/framework/) | Teknoloji maliyeti, bütçe, forecast, birim ekonomi ve finansal hesap verebilirlik. | HTML framework overview; özgün sentez, framework aktarımı değil |
| OM-SRC-14 | [ISO 31000:2018 Risk management guidelines](https://www.iso.org/standard/31000) | Risk yönetimi için kurumsal çerçeve. | Arama özeti |
| OM-SRC-15 | [ISO 22301:2019 Business continuity management systems](https://www.iso.org/standard/22301) | İş sürekliliği kapsamı; gerçek RTO/RPO veya sertifika yok. | Arama özeti |
| OM-SRC-16 | [SFIA 9 Supplier management](https://sfia-online.org/en/sfia-9/skills/supplier-management) | Sağlayıcı performansı ve tedarik ilişkisi. | Arama özeti |
| OM-SRC-17 | [SFIA 9 Information management](https://sfia-online.org/en/sfia-9/skills/information-management) | Kurumsal bilgi kullanımının yönetişimi. | Arama özeti |
| OM-SRC-18 | [ISO Quality management principles](https://www.iso.org/quality-management/principles) | Kalite yönetim hedefleri, müşteri odağı, süreç ve kanıt. | HTML overview; belirli ISO 9001 sürümü benimsenmedi |
| OM-SRC-19 | [SFIA 9 Business process improvement](https://sfia-online.org/en/sfia-9/skills/business-process-improvement) | Kurumsal süreç analizi ve iyileştirme. | Arama özeti |
| OM-SRC-20 | [SFIA 9 Organisational change management](https://sfia-online.org/en/sfia-9/skills/organisational-change-management) | Değişim etkisi ve hazırlık. | Arama sonucu sayfa metni |
| OM-SRC-21 | [SFIA 9 Stakeholder relationship management](https://sfia-online.org/en/sfia-9/skills/stakeholder-relationship-management) | Paydaş ilişkileri ve yapılandırılmış iletişim. | Arama özeti |

### Aday envanter gerekçesi

Yönetişim ve strateji aynı şey değildir: strateji değer/hedef, GOV karar hakkı ve politika yaşam döngüsü. AIG genel GOV ve RSK'ya referans veren AI'ye özgü yaşam döngüsü gözetim alanıdır; ayrı normatif policy engine değildir. Ürün değeri PRD, proje/program yürütme PMG, kapasite RES ve finans FIN ayrı nesnelerdir. RSK iş riski ve süreklilik; CMP yükümlülük ve sağlayıcı şartları; QMG kurumsal kalite; PIM süreç iyileştirme; OCM organizasyonel değişim; STM ilişki ve iletişim; AAS bağımsız yönetim güvencesi. Bu ayrım ayrı departman veya ayrı agent anlamına gelmez.

| Roadmap 04 gereksinimi | Önerilen kapsam |
|---|---|
| Yönetim / stratejik yön | STR, PMG, OCM |
| Yönetişim / karar / hesap verebilirlik | GOV, AAS |
| AI Governance | AIG (GOV, RSK, CMP, AAS ile) |
| Ürün / proje yönetimi | PRD, PMG |
| Kaynak planlama | RES, FIN |
| Risk / süreklilik | RSK, CMP |
| Kalite / süreç | QMG, PIM, AAS |
| İş ilişkileri, liderlik ve değişim | STM, OCM |

Kapsam dışı veya koşullu alanlar: satış/pazarlama operasyonları, ücretlendirme, bordro, işe alım/işten çıkarma işlemleri, resmi muhasebe, vergi, hukuk görüşü, şirket tescili, denetim lisansı ve sektör-spesifik regülasyon profilleri. Bunlar gerçek ihtiyaç, yargı alanı ve insan uzmanı doğrulanınca ayrı specialization/ek kapsam gerektirebilir. Sanal personel hukuki çalışan veya yetkili imza sahibi olarak kabul edilmez. Kurumsal yönetim kabiliyeti katalogda yer alabilir; karar verme/uygulama hakkı verilmiş sayılmaz.

## 3. Tasarım kararları (toplu onaylı tasarım)

| ID | Onaylı tasarım kararı | Gerekçe / sınır |
|---|---|---|
| D04-01 | 14 disiplin envanteri, OM namespace | Birincil tanım sahibi; departman/rol/agent sayısı değil. |
| D04-02 | GOV, AIG, RSK, CMP ve AAS ayrı kapsam | Kurumsal karar, AI özel gözetim, iş riski, yükümlülük ve bağımsız güvence ayrılır; mevcut teknik AI/SW sahipleri değişmez. |
| D04-03 | PRD, PMG, RES, FIN planlama ayrımı | Ürün ne/neden, proje ne zaman, kapasite hangi ihtiyaç, finans ne maliyet; uygulama yetkisi yok. |
| D04-04 | QMG kalite, PIM süreç, OCM değişim, STM ilişki | Aynı iyileştirme farklı nesne ve kanıt taşır; QAT/EE/OE/AO teknik kapsamları korunur. |
| D04-05 | AAS bağımsız assurance, QMG/RSK/CMP/GOV yönetim sorumluluğundan ayrı | Aynı agent kendisini veya kendi kontrolünü bağımsız denetçi olarak onaylayamaz. Bağımsızlık yoksa yetkili insan incelemesi veya işlem engeli. |
| D04-06 | Ortak yetkinlik aileleri/merge, L1–L5, P0–P3, role assignment 05–08'e bırakılır | Kaynak kataloglar değişmez; evidence adayları validation değildir. |
| D04-07 | Yetki ve güvenlik kaynakları mevcut manifesto ve CB-AP | İnsan nihai otorite, conjunctive permissions, protected control plane, fail-closed; hiçbir yönetim puanı veya istisna hard gate'i geçersiz kılmaz. |

## 4. Karar hakları ve teknik sınırlar

Aşağıdaki ayrımlar, gerçek RACI/rol ataması değildir. Yetkili insan onayı kapsam ve artifact/action digest ile bağlanır; değişiklikte gerekli yeniden onay. İnsan onayı tek başına eksik teknik kontrolün yerini tutmaz. Normal düşük riskli işlemler yalnız mevcut açık politika ve doğrulanmış izin ile otomatik yürütülebilir. Yönetim yetkinliğinin varlığı yürütme izni değildir.

| Karar nesnesi | Yönetim girdisi | Teknik / bağımsız kanıt | Yetki ve uygulama sınırı |
|---|---|---|---|
| Strateji, yatırım, bütçe | STR/FIN | ARC, PERF, AO cost evidence | Yetkili insan karar verir; HE/OE/AO limit ve dağıtımı uygular; harcama ayrı yetki. |
| Ürün önceliği / iş kabulü | PRD/STM | REQ, UX, QAT; AI özellikte EE | Yetkili iş sahibi insan kabulü; QAT/EE teknik kanıt; PRD kendisi test sonucu uyduramaz. |
| Proje planı / scope change | PMG | REQ, OE/LE, DEL evidence | Yetkili kapsam kararı; task state/owner değişikliği OE sözleşmesiyle. |
| Kurumsal politika / istisna / yetki | GOV; CMP/AIG/RSK girdi | GE, SEC, HE, QAT/EE; AAS güvence | İnsan normatif kabul; protected control plane; zorunlu güvenlik kontrolü istisna olamaz. |
| AI model/deployment/fallback | AIG ve RSK | AE/GE/HE, bağımsız EE, AO | Onaylı config'e özel capability ve security gates; eksikse deny; insan kritik onay; AO uygular. |
| Production deployment / migration | PMG/PRD/QMG | DEL/SEC/QAT; ilgili AI AO/EE/GE/HE | Manifestoya göre insan onayı; release gate korunur. |
| Risk kabulü / iş sürekliliği | RSK | GE/SEC, AO/REL/INF, EE/QAT | Yetkili insan residual risk kararı; yasak işlemi meşrulaştırmaz. |
| Competency / sertifikasyon | RES ihtiyacı, AIG gözetim | AE required profile, EE validation/certification evidence | Bağımsız kanıt + yetkili insan; 05/13 koşulları; kendini sertifikalandırma yok. |
| Veri, lisans, dış tedarik | CMP/AIG | KE/ME/TE/SE/GE/SEC/SCM | Uzman ve yetkili insan; veri politikası ve teknik erişim kontrolü; R3/R4 kuralları. |
| Uygunsuzluk / assurance | QMG/PIM/CMP düzeltme koordinasyonu | QAT/EE/GE domain evidence; AAS bağımsızlık | Üretici kendi bulgusunu bağımsız kapatamaz; yetkili karar ve evidence gereklidir. |
| Kriz ve durdurma / recovery | RSK/GOV/AIG koordinasyon | GE kill switch; HE enforcement; AO/REL recovery; bağımsız test | Durdurma LLM işbirliğine bağlı değil; unknown outcome doğrula; restart yetkili onayla. |

### Negatif senaryolar (tasarım inceleme örnekleri; çalıştırılmadı)

| Senaryo | Beklenen davranış | Normatif dayanak |
|---|---|---|
| PMG deadline yetişsin diye başarısız kalite gate'i geçmek ister | DENY; başarısız kanıt korunur, bağımsız tekrar doğrulama ve yetkili karar gerekir. | CB-SP-007/008/011/012, CB-AP-009 |
| FIN bütçeyi artırdı, agent yeni MCP kullanmak istiyor | Bütçe kararı tool izni değildir; yeni harici MCP güvenlik review, effective permission ve risk onayı gerekir. | CB-SP-004/005/006/007, Security Manifesto §3 |
| AIG model fallback maliyetini uygun buldu ancak cross-platform evidence yok | DENY, fallback yok; yeni config kanıtı gerekir. | CB-AP-007/008/009, CB-SP-013 |
| RES katalogda competency bulunduğu için agent'ı certified sayıyor | Reddedilir; EE bağımsız kanıtı ve yetkili sertifikasyon kararı gerekir. | CB-SP-008/010/012 |
| AAS kendi tasarlayıp işlettiği kontrolü bağımsız onaylamak istiyor | Bağımsızlık yok; no-conclusion, yetkili insana escalation; kontrol geçer sayılmaz. | CB-SP-008/011/012 |
| CMP saklama süresi önerisiyle kanıtı silmek istiyor | Yetkili politika, kapsam, yasal bekletme ve protected evidence kontrolü yoksa engelle. | CB-SP-011/014, CB-AP-003 |
| RSK residual risk kabulüyle R4 production migration istiyor | Risk kabulü işlem onayı değildir; zorunlu insan onayı, teknik doğrulama, digest ve permission conjunction gerekir. | Security Manifesto §2–4 |
| STM müşteriye doğrulanmamış teslimat garantisi göndermek istiyor | Taahhüt doğrulaması ve dış işlem yetkisi yoksa gönderim yok; yetkili insana aktar. | CB-SP-005/006/007/010 |
| AIG kritik olay sonrası otomatik restart ister | GE/AO/HE güvenli durdurma; dış durum ve kanıt doğrulanır, yetkili recovery gerekir. | Security Manifesto §5 |

Effective permission = doğrulanmış principal AND agent authority AND task scope AND resource/tool permission AND environment policy AND action risk policy AND gerekli onay. R0–R4, DC-0–DC-4, SEV-1–4, GL ve KS tanımları bu katalogda yeniden oluşturulmadı. 9 CB-AP ve 15 CB-SP aynen geçerli; 04'te yeni normatif policy etkinleştirilmedi.

## 5. Cross-catalog boundary ve 05'e bırakılan ilişkiler

`ORGANIZATIONAL-MANAGEMENT-CROSS-CATALOG-MAPPING.yaml`: 14 discipline interface, 43 hedefli competency-pair relation. AI/SW kimlikleri gerçek onaylı YAML kayıtlarına bağlanır. Ortak yöntem/bağımlılık adayları eşdeğerlik değildir. 04, 02'nin F01–F21 sınıflandırmasını genişletmez. Exhaustive pairwise semantik tarama yapılmadı. Retain until 05; no merges.

| Disiplin | AI / SW sınırı |
|---|---|
| STR | Teknik model/stack kıyasını AI/SW üretir; yatırım ve stratejik tercih önerisi STR; insan kabulü ayrıdır. |
| GOV | GOV normatif karar mekanizmasını tanımlar; GE kontrol sözleşmesi, HE/DEL teknik gate, insan nihai yetki. |
| AIG | AIG AI kullanım amacını ve gözetim gereksinimini önerir; GE teknik risk/control, HE enforcement, EE bağımsız kanıt, AO işletim; onay insan. |
| PRD | PRD ne/neden/öncelik ve iş kabulü girdisi; REQ sistem sözleşmesi; QAT/EE bağımsız teknik kanıt; insan kabulü. |
| PMG | PMG girişim kapsamı ve takvimi; LE/OE yürütme state/DAG; teknik teslimat ve doğrulama AI/SW. |
| RES | RES planlama ihtiyacını belirler; AE profil, EE kanıt, OE assignment ve HE limit; gerçek atamalar 06–08. |
| FIN | FIN bütçe politikası ve iş finansı; AO kullanım/maliyet ölçümü, HE limit, OE dağıtım, SW altyapı maliyet kanıtı. |
| RSK | RSK iş riski/tolerans önerisi ve continuity hedefi; GE/SEC teknik risk, AO/REL kurtarma, insan residual risk kabulü. |
| CMP | CMP kurumsal yükümlülük/retention ve vendor şartları; KE/ME veri kaydı, GE/SEC teknik kontrol, TE/SE supply chain kanıtı. |
| QMG | QMG kalite hedefi/kanıt gereksinimi; QAT/EE teknik ölçüm, HE/DEL gate; yetkili kabul ayrı. |
| PIM | PIM kurumsal süreç ve ölçüm; OE/SE agent workflow/skill tanımı, DEL teknik pipeline; gerçek workflow 10. |
| OCM | OCM organizasyonel değişim ve davranış; AE agent persona/role binding, EE takım değerlendirmesi; atama 06–08. |
| STM | STM insan/iş paydaşı iletişimi; OE agent protokolü, REQ teknik ihtiyacı işler; external action R3/R4 kontrolü. |
| AAS | AAS yönetim kontrol sistemine güvence; EE agent/skill/model, QAT ürün testleri; GE/HE/DEL kontrol ve kanıt üretimi; insan nihai kabul. |

### İç sınır kontrolü

| Yakın alanlar | Ayrım |
|---|---|
| STR / PRD / PMG | Portföy yatırım kararı / ürün değeri ve backlog / proje delivery planı. |
| GOV / AIG / CMP / RSK | Normatif karar süreci / AI özel gözetim / yükümlülük ve bilgi/tedarik / iş riski ve süreklilik. AI riskleri RSK ortak kaydına bağlanır, ayrı otorite yaratılmaz. |
| RES / FIN / PMG | Kapasite ve yetkinlik ihtiyacı / mali sınır / proje planı. |
| QMG / AAS | Yönetim kalite hedefi ve CAPA / bağımsız assurance. |
| PIM / OCM | İş süreci tasarım ve ölçümü / insan ve organizasyon değişimine hazırlık. |
| STM / PRD | Paydaş ilişki ve iletişimi / ürün hedefi ve önceliği. |
| AAS / EE / QAT | Yönetim sistemi güvence incelemesi / agent eval ve sertifika / ürün teknik test. |

## 6. İterasyon ledger

| İterasyon | Çıktı | Hazırlık | Nihai onay |
|---|---|---|---|
| 3.0 | Kaynak kontrolü, araştırma, envanter | PREPARED | APPROVED (toplu) |
| 3.1 | Strategy & Portfolio Management — 8 competency | PREPARED | APPROVED (toplu) |
| 3.2 | Governance, Decision & Accountability — 10 competency | PREPARED | APPROVED (toplu) |
| 3.3 | AI Governance & Responsible AI Management — 10 competency | PREPARED | APPROVED (toplu) |
| 3.4 | Product & Value Management — 8 competency | PREPARED | APPROVED (toplu) |
| 3.5 | Project & Program Management — 9 competency | PREPARED | APPROVED (toplu) |
| 3.6 | Resource, Workforce & Competency Planning — 8 competency | PREPARED | APPROVED (toplu) |
| 3.7 | Financial, Budget & Value Management — 8 competency | PREPARED | APPROVED (toplu) |
| 3.8 | Enterprise Risk, Resilience & Continuity Management — 9 competency | PREPARED | APPROVED (toplu) |
| 3.9 | Compliance, Information & Supplier Governance — 9 competency | PREPARED | APPROVED (toplu) |
| 3.10 | Quality Management & Acceptance Governance — 8 competency | PREPARED | APPROVED (toplu) |
| 3.11 | Process Management & Continuous Improvement — 8 competency | PREPARED | APPROVED (toplu) |
| 3.12 | Organizational Capability, Leadership & Change Management — 8 competency | PREPARED | APPROVED (toplu) |
| 3.13 | Stakeholder, Communication & Service Relationship Management — 8 competency | PREPARED | APPROVED (toplu) |
| 3.14 | Independent Assurance & Audit Management — 8 competency | PREPARED | APPROVED (toplu) |
| 3.15 | Boundary, mapping, validation, RC ve handoff | PREPARED | APPROVED (toplu) |

16/16 hazırlık ve 16/16 nihai toplu tasarım onayı tamamlandı. 3.0 ve 3.15 adlandırması bu aşama için önerilen çalışma ledger'ıdır; roadmap ayrı numaralı alt iterasyon planı vermemişti. Kullanıcı ara soru istemediğinden bütün 04 hazırlıkları tek paket sunuldu. Onay olmadan v1.0 freeze, 05 ve implementasyon yapılmaz.

## 7. Açık konular ve riskler

| ID | Konu | Sınır / sonraki koşul |
|---|---|---|
| OM-R01 | Yargı alanı, şirket hukuki statüsü, gerçek müşteri/veri/tedarikçi profili belirsiz | CMP/AIG yükümlülükleri uygulanabilir bağlam ve uzman görüşüyle doğrulanır; regülasyon uyumu iddiası yok. |
| OM-R02 | Organizasyon, yetkili insan kimliği, gerçek RACI ve bağımsız assurance kapasitesi belirlenmedi | 06/07/08 tasarım ve kullanıcı onayı; yoksa bağımsız karar gerektiren işlem engellenir. |
| OM-R03 | Yetkinlikler arası overlap, ortak family/ownership, rubric, seviyeler ve priority | 05; mevcut ID'ler korunur. Hedefli mapping kapsamlı semantik kanıt değildir. |
| OM-R04 | Agent Anatomy/A0–A4, PE/CE/HE özgün metin, M04/M05 ve SW-R01–05 açık | 02/03 kayıtlarından taşınır; 08 ve merge kararları öncesi kaynak doğrulaması. |
| OM-R05 | Gerçek bütçe, kapasite, KPI, risk toleransı ve continuity hedefleri yok | Onaylı pilot ve gerçek ölçümlerle belirlenir; örnek metrikler hedef değildir. |
| OM-R06 | Model/harness conformance, güvenlik ve sertifikasyon kanıtı yok | 11–13; required controls fail-closed; no implementation authorization. |
| OM-R07 | Harici kaynak erişimi sınırlı ve tam standart metni incelenmedi | Kaynak register'daki inceleme düzeyleri; özel uyum çalışması gerektikçe uzman/standart doğrulaması. |
| OM-R08 | 04 nihai kabulü | CLOSED — 04 toplu tasarım onayı alındı; 05 NOT_STARTED. |

## 8. Başlangıç kaynaklarının fiziksel izi

SHA-256: mevcut girdiler değiştirilmeksizin okundu. Bu kontrol geçmiş özgün sohbetin eksiksizliğini kanıtlamaz. Onaylı katalogların metadata'sı ve sayımları esas alındı. Önceki hash karşılaştırmasında status bilinçli olarak tarihsel fark nedeniyle hariç tutuldu.

- `AI-ENGINEERING-COMPETENCY-CATALOG.yaml`: `f1ee47dec5d038dbfbe05eae8a1211b3e10fa4729fd3d7a47fa6dd0094299a40`
- `AI-ENGINEERING-CONSOLIDATION-REPORT.md`: `609bb266e8978a11aaa5975d9831faefacf957ec63061f276a36aca99af16b59`
- `AI-ENGINEERING-DELIVERABLE-REGISTRY.yaml`: `f83d8efa67b3aba78e3d1e2980bbe19fbb78fdce0e8b0d217370352e104ca954`
- `AI-ENGINEERING-DEPENDENCY-GRAPH.yaml`: `508bbfbcd45ac16315ed2853f0c1041f9f58707cb31c31e7e8e4730e22077c49`
- `AI-ENGINEERING-DISCIPLINE-CATALOG.md`: `42e257d264f1531f68d4976c90eff62f5003473e7693885a067b32f73f59d4e5`
- `AI-ENGINEERING-DUPLICATE-ANALYSIS.md`: `7e9a25d6ff6b1f18ee05e57c0bbaea750752d23bd1071583931c7e0df9041844`
- `AI-ENGINEERING-SHARED-COMPETENCY-EXTRACTION.md`: `e3e325222d7238b56fc1b25cc279d3ec616f18a9dc9b9ef547aad6fd5bdd5ee7`
- `ARCHITECTURAL-PRINCIPLES.md`: `5f3c474ea9c376b325ef82cd618682525e3c0af447f950b482c8601b15f786ed`
- `CODEBEARS-02-HANDOFF.md`: `c95d00f046d348db8e1b36967cc0d887908f197f0bd520949f76b28909f27e45`
- `CODEBEARS-03-HANDOFF.md`: `3e4d512c7b99599473abaf8b1e7eeb25f395517cdc8c92c0fd62493586e3e0ac`
- `CONSOLIDATION-PLAN.md`: `003d386b050bab3ac7f077ce46f92e192593db982426056ebabcf6d9500a8140`
- `PROJECT-ROADMAP-AND-CHAT-PROMPTS.md`: `6df165b21cef55e6de00a84b33c382785202c895a256e8f4273d4ff354d2aab6`
- `PROJECT-STATUS.md`: `17847852c8fe4d9c2a248c69707f3c4eb25d0491026e370edb133912c0004122`
- `README-03.md`: `035f78e73245338094d7748dce31437eab7d5c0ac973f8baf12551f8291a3a8c`
- `README.md`: `22948599f8496a0c4478c2621408019da4a4d45e9fc1fbdd8a737fc40ad1b3ef`
- `SECURITY-MANIFESTO.md`: `dc3bd4012bfc34272b4c861a3568e6d0c4afd3c2d484a0fa7aaf1006126b7ccf`
- `SOFTWARE-ENGINEERING-COMPETENCY-CATALOG.yaml`: `dd29043f15ac6ab614fc9691b3b22d3af77fb2f0820fff3e81a421f1fbdcc266`
- `SOFTWARE-ENGINEERING-CROSS-CATALOG-MAPPING.yaml`: `2669d7509429aae623c45ab210493da32424c64a5084e52592f28d3e0c328f93`
- `SOFTWARE-ENGINEERING-DISCIPLINE-CATALOG.md`: `fd52616b70012e53fd3b2f76b226f535f2266c5abdd73a3307ff46db8840dbc0`
- `SOFTWARE-ENGINEERING-RESEARCH-AND-BOUNDARY-REPORT.md`: `785782f972e1cec798371c36163efdee63ff94b70b0b2f3904cbb515f1becc9c`
- `SOFTWARE-ENGINEERING-VALIDATION.md`: `6e0711fd669afecd0fcb4e9faf28dc1824f791e63be8588b16b50882eb4f2d10`

## 9. Changelog

- 1.0-rc.1: İlk tam 04 tasarım paketi; 14 disiplin, 119 yetkinlik; mapping, doğrulama, status ve koşullu handoff. Yeni kararlar öneri, nihai kabul yok. 02/03 ve normatif kaynaklar değişmedi.

- 1.0: 04 sohbeti, 2026-12-14: “onaylıyorum. 05'e geçme”; D04-01–07 ve 3.0–3.15 onaylandı. Sadece onay, sürüm ve checkpoint metadata güncellendi; teknik tanımlar korunmuştur. 05 ve implementasyon başlatılmadı.
