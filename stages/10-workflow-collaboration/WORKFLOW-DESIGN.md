# 10 — İş akışı ve iş birliği tasarımı

**Durum:** v1.0 · 10 tasarımı kullanıcı tarafından onaylandı; açık riskler sürüyor. **11 tasarımı kullanıcı tarafından onaylandı.** Bu belge ve makinece okunur kayıtlar çalışan orchestration, runtime kontrolü veya yetki ataması değildir.

## 1. Amaç ve sınır

Onaylı 05 yetkinlikleri, 06 organizasyonu, 07 rolleri, 08 personel/anatomy/otonomi modeli ve 09 skill/tool sözleşmelerini görev, devir, bağımsız doğrulama, insan kararı ve kurtarma sınırlarıyla birleştirmek. Bir workflow, role, agent veya skill kendi başına işlem yetkisi vermez. 11'de platformların gerçek özellikleri ve güvenli adaptörler incelenir; çalışan implementation 12, gerçek evaluation/certification 13 aşamasındadır.

## 2. İş akışı kataloğu

| ID | Tasarım | Amaç | Sınır |
|---|---|---|---|
| CB-WF-001 | İnsan gözetimli yazılım değişikliği pilotu | Kapsam → izole değişiklik/test → bağımsız review → insan kararı | İlk repository/görev henüz seçilmedi; production, otomatik merge ve onaysız dış etki kapsam dışı. |
| CB-WF-002 | Bağımsız değerlendirme | Artifact ve konfigürasyonu producer'dan ayrı gerçek reviewer ile değerlendirir. | Ayrı agent tanımı/session tek başına bağımsızlık kanıtı değildir. |
| CB-WF-003 | Belirsiz dış etkiyi uzlaştırma | Timeout/unknown outcome sonrası hedef durumunu teyit ve gerektiğinde escalation. | Bilinmeyen sonuçta kör retry, otomatik rollback veya sahte başarı yok. |

[Makinece okunur katalog](WORKFLOW-CATALOG.yaml) her adımın 07 rolünü, 08 agent adayını ve 09 skill/tool adaylarını referanslar. Bunlar gerçek principal, kurulu araç veya runtime izin değildir.

## 3. Pilot senaryo ve kabul kriterleri

1. **Kapsam:** Yetkili insan görev, kaynak/repository, veri kapsamı ve beklenen sonucu belirler; VE-001 / R-PRODUCT gereksinim taslağı hazırlar. Bilinmeyen bütçe, risk veya kontrol varsa READY'ye geçilmez.
2. **İzole değişiklik:** VE-003 / R-DEV yalnız gerçek izin, task-specific A seviyesi, sandbox, zorunlu gate ve limitler doğrulanırsa kapsamlı değişiklik ve izinli test adımı hazırlayabilir. `CB-TOOL-004/005` onaylı tasarım sözleşmeleridir; çalışır araç olduğu varsayılmaz.
3. **Kalite:** VE-004 / R-QA gerçek yürütüldüyse test kanıtını, yürütülmediyse NOT_RUN durumunu kaydeder. Test yapılmamışsa gerekli kalite kapısı PASS değildir.
4. **Bağımsız review:** VE-005 / R-ASSURE, üreticiden farklı gerçek principal ve dondurulmuş artifact/config digest ile inceleme yapar. Aynı principal veya eksik kanıt varsa süreç bloklanır.
5. **İnsan kararı:** R-HUMAN yetkili insan, güncel artifact/scope/policy ve bağımsız review kanıtına bağlı kabul veya ret verir. İnsan rolü agent değildir. Görev ancak [durum makinesindeki](TASK-STATE-MACHINE.yaml) `TR-09` koşulları sağlandığında ACCEPTED olabilir.

**Tasarım kabul kriterleri:** 09 referansları ve roller çözümlenir; tek yazarlı baseline kurulabilir; zorunlu güvenlik/onay/kanıt kapıları atlanamaz; belirsiz dış etki retry edilmez; tüm açık koşullar insan tarafından görülebilir. Bu aşamada pilot gerçek repo üzerinde çalıştırılmadı.

## 4. Görev yaşam döngüsü

`DRAFT → READY → RUNNING → REVIEW_READY → REVIEWING → AWAITING_HUMAN → ACCEPTED` normal öneri yoludur. `BLOCKED`, `OUTCOME_UNKNOWN`, `REJECTED` ve `CANCELLED` yan durumları ilk sınıftır. Bu basit akış her tool call için 09 yetkilendirme ve policy değerlendirmesinin yerini almaz.

- `READY` için görev kapsamı, risk, policy sürümü, budget/limit ve uygulanabilir kontroller belirli olmalı.
- `RUNNING` için gerçek principal/role, resource scope, task autonomy, ortam ve gate doğrulanmalı; onay gerekiyorsa geçerli olmalı.
- Review'a geçişte artifact ve evidence sürüme bağlanır; reviewer gerçek principal olarak producer'dan farklı olmalı.
- `ACCEPTED` yalnız `AWAITING_HUMAN` durumundan; güncel bağımsız review, mandatory gates, effect reconciliation, evidence ve kapsam/digest/policy'ye bağlı geçerli insan kararıyla mümkündür.
- Scope, policy, artifact veya ilgili config değişirse etkilenen review ve onaylar geçersizleşir; eski değerlendirmeyle devam edilmez.

[Ayrıntılı transition ve guardlar](TASK-STATE-MACHINE.yaml), [task/handoff/state sözleşmeleri](CONTRACTS.md).

## 5. Belirsizlik, hata ve recovery

Dış işlem sonucu bilinmiyorsa `OUTCOME_UNKNOWN`: hedef sistemin yetkili ve güvenilir durumundan işlem kimliği, idempotency ve sonuç gözlenir. Etki tamamlandığı doğrulanırsa ve kanıt/gate koşulları sağlanırsa review'a, **önceki işlemin tamamlandığının ve etkisiz kaldığının güvenilir, kararlı biçimde doğrulanması** ve yeni retry yetkisi/onayı varsa READY'ye, hâlâ belirsizse BLOCKED'a geçilir. Bir key'in bulunması tek başına exactly-once garantisi değildir. Human escalation ve budget kontrolü devrededir.

İptal yeni eylemleri durdurur ve kanıtı korur; daha önce tamamlanmış dış etkiyi geri alındı saymaz. Recovery ve tekrar denemede scope, version, izin, onay ve yan etki durumu yeniden doğrulanır. Kontrol eksik veya UNKNOWN ise ilerlenmez.

## 6. Tek agent ve iş birliği

Pilot minimumunda üretim için tek yetkili agent düşünülebilir; bu, aynı principal'ın kendi işini bağımsız değerlendirebileceği anlamına gelmez. Bağımsız reviewer ve insan kararı ayrıca gerekir. Paralellik yalnız ayrışan scope/branch/artifact ve açık yetki varsa açılır; ek ekip/agent sayısı burada zorunlu kılınmaz. [İş birliği protokolü](COLLABORATION-PROTOCOL.md) devir, scope daraltma ve çakışma kurallarını içerir.

## 7. Açık sınırlamalar

Gerçek principal/reviewer, pilot repo, A seviyesi ataması, sayısal bütçe, backend/lock mekanizması, platform enforcement ve gerçek evidence henüz yoktur. Önceki R08/R09 tarihsel kaynak, supply chain ve idempotency riskleri sürer. 10 kapsamında platform adaptörü, ürün uygulaması veya sertifikasyon yapılmadı. [Karar ve riskler](DECISIONS-AND-RISKS.md) · [Doğrulama](VALIDATION.md).
