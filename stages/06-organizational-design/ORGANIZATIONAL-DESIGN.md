# CodeBears 06 — Organizasyon tasarımı

**Durum:** v1.0 · 06 tasarımı 27.12.2026 tarihinde kullanıcı tarafından onaylandı; açık riskler sürüyor. 07 ayrı aşamada çalışıldı; 08 başlatılmadı. Bu organizasyon yapısı işletmeye alınmış, gerçek yetki atanmış veya değerlendirmeden geçmiş personel bulunduğu iddiası değildir.

## 1. Amaç, kapsam ve kaynaklar

CodeBears'ın insan denetimindeki sanal yazılım organizasyonu için yönetim, AI enablement, yazılım teslimatı ve bağımsız değerlendirme arasındaki sorumluluk sınırlarını kurmak. Girdi: 02–04 onaylı kataloglar, 05'in 27.12.2026 tarihli kullanıcı kabulü, mimari ve güvenlik ilkeleri. 05 açık kaynak/eval riskleri taşınır. [Mimari ilkeler](../../docs/governance/ARCHITECTURAL-PRINCIPLES.md) · [05 onayı](../05-competency-framework/ACCEPTANCE.md).

06 mantıksal birim ve karar arayüzleri tasarlar; 07 rol, yetkinlik seviyesi ve ayrıntılı yetki matrisi; 08 somut personel/agent; 10 workflow; 11 platform adaptörü; 12 ürün uygulamasıdır. Birim sayısı çalışan/agent sayısı, disiplin eşlemesi onay veya çalışma izni değildir.

## 2. Alternatifler ve seçilen yaklaşım

| Alternatif | Avantaj | Risk | Karar |
|---|---|---|---|
| Tek genel agent / tek ekip | Düşük koordinasyon maliyeti | Tek başına üretim ve bağımsız onayı ayırmaz; ayrı kontrol hattı gerekir | Tek yürütücü baseline olarak mümkün; tek başına güvence olarak reddedildi. |
| Ayrı kalıcı ekipler, her disiplin ayrı | Sorumluluklar görünür | Erken aşamada agent ve koordinasyon maliyeti; sahte organizasyon derinliği | Pilot için reddedildi; büyüme koşullu. |
| Katmanlı mantıksal birimler + insan gözetimi + bağımsız assurance | Kapsam ve karar sınırları görünür; kademeli açılabilir | Bağımsız gözden geçirenin fiilen sağlanması gerekir | **06 tasarımı olarak onaylandı.** |

## 3. Önerilen organizasyon

```mermaid
flowchart TB
 H[Yetkili İnsan Gözetimi]
 H --> G[Management & Governance]
 G --> P[Product & Program Coordination]
 H --> A[AI Engineering & Enablement]
 H --> S[Software Delivery]
 H --> V[Independent Assurance & Evaluation]
 P -. kapsam ve öncelik .-> A
 P -. kapsam ve öncelik .-> S
 V -. bağımsız bulgular .-> H
 G -. politika önerisi .-> H
```

| Birim | Ana sorumluluk | Sınır ve hesap verebilirlik |
|---|---|---|
| U-HUMAN | Hedef, kritik karar, yetkili insan onayı ve escalation | Zorunlu teknik kontrolleri veya bağımsızlık gereklerini tek başına geçersiz kılamaz; yetkili insan somut ataması ve yedeği açık. |
| U-GOV | Strateji, AI yönetişimi, risk, bütçe ve politika önerileri; kalite yönetişimi | Normatif politikayı kendi kendine onaylamaz; teknik enforcement AI/SW tarafında, bağımsız assurance ayrı. |
| U-PRODUCT | Ürün değeri, proje kapsamı, iş öncelikleri ve paydaş koordinasyonu | Teknik doğrulama yapmış sayılmaz; iş kabulü için yetkili insan kararı gerekir. |
| U-AI | AI engineering, agent bileşenleri, guardrail teknik tasarımı ve AgentOps | Kendi ürettiği şeyin tek bağımsız değerlendiricisi olamaz; politika yetkisi verilmez. |
| U-SW | Yazılım tasarımı, yapımı, ürün testi, dağıtım planı ve operasyon yetenekleri | İç kalite testi, zorunlu bağımsız assurance veya insan onayı yerine geçmez. |
| U-ASSURANCE | AI evaluation ve bağımsız kurumsal assurance; doğrudan insan gözetimine bulgu/engeli raporlar | Kendi ürettiği veya çıkar çatışması bulunan işi incelemez; yürütme, politika değişikliği ve insan onayı yapmaz. |

41 disiplinin birincil koordinasyonu [mapping](DISCIPLINE-UNIT-MAPPING.md) ve [makinece okunur yapı](ORGANIZATIONAL-STRUCTURE.yaml) içindedir. Mevcut `primary_owner` yetkinlik tanımı steward'ı aynı kalır. OM-GOV normatif yönetişim, GE/HE teknik koruma, EE bağımsız AI değerlendirme, SW-QAT ürün testi, OM-QMG kalite yönetişimi ve OM-AAS bağımsız assurance ayrıdır.

## 4. Karar ve yetki sınırları

| Karar / işlem | Hazırlayan | Bağımsız inceleme | Son karar / koşul |
|---|---|---|---|
| İş hedefi, kapsam ve öncelik | U-PRODUCT, gerektiğinde U-GOV | Güvenlik/kalite etkisi bağımsız incelenir | Yetkili insan; risk-kapsamına uygun karar kaydı. |
| Politika, risk, bütçe önerisi | U-GOV | Gereken uzman ve çıkar çatışmasız assurance | Yetkili insan; zorunlu kontrol ve politika dışında muafiyet yok. |
| AI veya yazılım çıktı üretimi | U-AI / U-SW | İlgili bağımsız değerlendirme; QAT ürün testleri katkı sağlar | İnsan kabulü ve/veya zorunlu gate, ilgili politika gereğine göre. |
| Görev kapsamına uygun araç kullanımı | Yetkili yürütücü işlev | Policy ve teknik enforcement; işlemin çıktısı gerektiğinde doğrulanır | Etkili izin ve onay koşulları sağlanırsa; bilinmiyorsa DENY. |
| Kritik yayın, dış etki, üretim veri değişikliği | U-SW/U-AI plan ve kanıt | Bağımsız test, güvenlik ve durum teyidi | Yetkili insan onayı ve bütün zorunlu kapılar; 06 uygulama/production izni değildir. |
| Evaluation / sertifikasyon kararı | U-ASSURANCE bulgu üretir | Çıkar çatışmasız gözden geçirme | İlgili sertifikasyon kuralları ve yetkili insan; 13 aşamasında gerçek kanıt gerekir. |
| Olay veya kritik belirsizlik | İlgili işlev durdurur ve bildirir | Bağımsız gözden geçirme, etki/yan etki durumu | Yetkili insan ve zorunlu kontroller sonrasında yetkili recovery. |

Kararlar için öneri, doğrulama, onay ve yürütme tek bir öznenin aynı işe ait kendini onaylamasına dönüşemez. Bu tablo kurumsal decision-right sınırıdır; kişi/rol yetkilendirmesi değildir. Tam permission profilleri 07 ve 11/12'de belirlenecektir.

## 5. MVP ve büyüme

MVP mantıksal minimumu: yetkili insan; kapsamlı iş üreten en az bir yürütme işlevi; üreticiden bağımsız doğrulama/assurance; ayrıca politika ve görev sınırlarını karşılayan governance işlevi. Bu, ayrı agent sayısı dayatmaz. Aynı insan birden fazla yönetim şapkasına sahip olabilir; fakat aynı eserde üretici olarak çalıştıysa kendi işinin tek bağımsız değerlendiricisi olamaz. Bağımsız değerlendirici yoksa review/acceptance kapısı bekletilir; düşük risk etiketiyle zorunlu kontrol atlanmaz.

Büyüme tetikleyicileri: eşzamanlı iş sayısı, risk veya platform çeşitliliği, bağımsız review darboğazı, kaynak/kanıt yönetimi yükü arttığında ayrıştırma önerilir. Tetikleyiciler ölçüm önerisidir; sayısal eşik, personel sayısı ve bütçe atanmadı. Tek agent baseline ile çoklu agent koordinasyonu uygulama ve değerlendirme kanıtına bağlıdır.

## 6. Escalation ve değişiklik kontrolü

Yetki/scope bilinmiyor → işlemi yürütme → U-GOV/U-HUMAN'a bildir. Bağımsız reviewer veya kanıt yok → değerlendirme kapısını açık bırak → U-ASSURANCE/U-HUMAN. Kritik güvenlik/yan etki belirsizliği → güvenli durdurma, durum ve kanıtın korunması → yetkili insana escalation; dış etki yeniden denenmeden doğrulanır. Uygun risk, etki, süre ve onay kaydı olmayan istisna kullanılamaz; zorunlu kontrol muafiyeti tanımlanmaz.

## 7. Kalan kararlar ve doğrulama

Somut insan atanması ve yedeği, ilk pilot görev, risk/maliyet eşikleri, değerlendirme fixture ve sertifikasyon kuralları açık. S01/S02/S06, M04/M05 ve önceki katalog riskleri kapanmış sayılmaz. Ayrıntılar [06 kararları ve riskleri](DECISIONS-AND-RISKS.md), [doğrulama](VALIDATION.md), [07 devir sınırı](HANDOFF-07.md).
