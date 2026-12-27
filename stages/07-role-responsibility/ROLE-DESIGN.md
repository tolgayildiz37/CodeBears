# 07 — Rol ve sorumluluk tasarımı

**Durum:** v1.0 · 07 tasarımı kullanıcı tarafından 27.12.2026 tarihinde onaylandı; açık riskler sürüyor. 08 ayrı çalışıldı; **09 başlatılmadı.** Rol bir görev sözleşmesidir; insan/agent örneği, gerçek erişim izni veya sertifika değildir.

## 1. Tasarım ve kapsam

06'da onaylanan altı organizasyon birimine dayalı 11 mantıksal rol tanımlandı. Bunlar ayrı insan veya agent sayısı anlamına gelmez. Aynı kişi birden çok rolü üstlenebilir; ancak aynı iş için üretici, kendi bağımsız değerlendiricisi veya kendi onaylayıcısı olarak görev yapamaz. Bağımsız reviewer veya gerekli onay yoksa ilgili kapı bekler. Kaynaklar: [05 competency framework](../05-competency-framework/README.md), [06 organizasyon tasarımı](../06-organizational-design/ORGANIZATIONAL-DESIGN.md) ve [06 onayı](../06-organizational-design/ACCEPTANCE.md).

## 2. Rol envanteri

| Rol | Birim | Temel sorumluluk |
|---|---|---|
| R-HUMAN | U-HUMAN | İnsan kararları ve zorunlu onaylar |
| R-GOV | U-GOV | Yönetişim ve risk tasarımı |
| R-PRODUCT | U-PRODUCT | Problem, ürün değeri ve öncelik |
| R-PROGRAM | U-PRODUCT | İş planı ve koordinasyon |
| R-AI | U-AI | AI sistemi, harness ve araç tasarımı |
| R-ARCH | U-SW | Yazılım mimarisi ve sınırlar |
| R-DEV | U-SW | Kapsamlı yazılım değişikliği |
| R-QA | U-SW | Ürün testi ve kanıtı |
| R-SEC | U-AI | Guardrail ve güvenlik tasarımı |
| R-ASSURE | U-ASSURANCE | Bağımsız değerlendirme ve assurance |
| R-OPS | U-SW | Kontrollü teslimat ve operasyon tasarımı |

Her rolün amacı, asgari yetkinlik önerileri, aday işlemleri, yasakları, bağımsızlık sınırı, çıktıları ve escalation yolu [rol profillerinde](ROLE-PROFILES.md); yapılandırılmış sözleşme [ROLE-CATALOG.yaml](ROLE-CATALOG.yaml) içinde. 33 yetkinlik-seviye bağı temel tasarım gereksinimidir; tüm 647 yetkinliğin role atandığı iddiası değildir.

## 3. Yetkinlik, izin ve bağımsızlık

L1–L5 değerleri istenen asgari seviyelerdir; gerçekleşmiş değerlendirme veya sertifikasyon değildir. Required, Validated ve Certified ayrıdır. Rolün yetkinliği, araç izni veya otonomi seviyesi oluşturmaz. Etkin izin; yetkili kimlik, açık görev, rol profili, kaynak/veri erişimi, ortam politikası, zorunlu kontrol ve gerekli insan onayının birlikte doğrulanmasına bağlıdır. Bilinmeyen veya eksik koşul deny/blocked sonuçlanır.

Rollerin birlikte atanabilmesi aynı işte görev ayrımı koşuluna bağlıdır. Özellikle üretici/bağımsız reviewer; politika öneren/nihai onaylayan; kritik işlem yürütücüsü/yetkili insan onayı aynı özneye otomatik olarak birleştirilmez. İnsan karar sahibi de kendi yaptığı çalışmanın tek bağımsız reviewerı değildir. 06 organizasyon definition stewardship ve yetkinlik sahiplikleri değişmedi.

## 4. Görev matrisi ve karar sınırı

[RACI matrisi](ROLE-RESPONSIBILITY-MATRIX.md) iş hedefi, politika, koordinasyon, üretim, kalite, bağımsız değerlendirme, kritik yayın ve olay yönetimi için tek A ve R/C/I işlevleri sunar. R-HUMAN A olması her alt işin insan eliyle yapılması, üretim yetkisi verilmesi veya zorunlu güvenlik kontrollerinden vazgeçilmesi anlamına gelmez. Gerçek kimlik, görev ve uygun onay 08/10/11 ve uygulama aşamalarında somutlaştırılır.

## 5. MVP ve büyüme

MVP'de R-HUMAN, ürün/görev koordinasyonu, ilgili AI/SW üretimi ve R-ASSURE asgari işlevlerdir; güvenlik, kalite ve operasyon işlevleri görev riskine göre etkinleşir. Bu liste çalışan/agent sayısı değildir. Uygun bağımsız reviewer bulunamıyorsa ilgili değerlendirme/serbest bırakma tamamlanmaz. İlk proje, bütçe, sayısal sınırlar, gerçek rol sahibi ve yedekler henüz seçilmedi.

## 6. Kalan çalışmalar

33 rol-yetkinlik bağı onaylı tasarımın başlangıç tabanıdır; seçilecek özellikler, 02 gate/bağımlılıkları ve görev bağlamı ek gereksinim doğurabilir. 08'de onaylı rolleri somut agent tanımlarına bağlamadan önce kaynak eksiklikleri ve role dağıtımına ilişkin açık riskler gözden geçirilmelidir. Role veya unvana bakılarak sertifika verilmez. [Kararlar ve riskler](DECISIONS-AND-RISKS.md) · [Doğrulama](VALIDATION.md) · [08 devir sınırı](HANDOFF-08.md).
