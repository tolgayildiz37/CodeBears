# 08 — Sanal personel tasarımı

**Durum:** v1.0 · 08 tasarımı kullanıcı tarafından 27.12.2026 tarihinde onaylandı. 09 ayrı aşamada çalışıldı; **10 başlatılmadı.** Beş tanım onaylı tasarımdır; çalışan örnek, kişiye atanmış rol, yürütme izni veya sertifika değildir.

## 1. Amaç ve kaynak sınırı

Onaylı 05 yetkinlik modeli, 06 organizasyonu ve 07 rol sözleşmelerini model/harness bağımsız personel tanımlarına dönüştürmek. `R-HUMAN` yalnızca yetkili insan olarak kalır; agent değildir. İlk Agent Engineering sohbetindeki görünür metin definition/instance/session, yetkinlik ve authority/autonomy ayrımını doğrular; fakat **16 parçalı Agent Anatomy'nin bileşenleri ve A0–A4 seviyelerinin anlamları erişilebilir metinde görünmüyor**. Bu nedenle tarihsel ayrıntılar geri kazanılmış sayılmaz. Kullanıcının talebiyle [yeni 16 bileşenli anatomy](AGENT-ANATOMY.md) ve [yeni A0–A4 modeli](AUTONOMY-MODEL.md) 08 tasarımı olarak tanımlandı ve kullanıcı tarafından onaylandı; hiçbir profile seviye atanmadı. Ayrıntı: [kaynak ve risk kaydı](DECISIONS-AND-RISKS.md).

## 2. Önerilen personel envanteri

| ID | Tasarım | Bağlı roller | Görev sınırı |
|---|---|---|---|
| CB-VE-001 | Ürün ve Yönetişim Koordinatörü | R-GOV, R-PRODUCT, R-PROGRAM | Teklif ve koordinasyon; politika ve insan kararını kendisi onaylamaz. |
| CB-VE-002 | AI ve Güvenlik Tasarımcısı | R-AI, R-SEC | AI/harness/guardrail tasarımı; kendi kontrolünün tek bağımsız değerlendiricisi olmaz. |
| CB-VE-003 | Yazılım ve Teslimat Tasarımcısı | R-ARCH, R-DEV, R-OPS | Kapsamlı yazılım ve teslimat tasarımı; zorunlu kontrol/onaysız kritik etki yok. |
| CB-VE-004 | Ürün Kalite Tasarımcısı | R-QA | Ürün testi; çalıştırılmayan test başarılı gösterilmez. |
| CB-VE-005 | Bağımsız Değerlendirme Tasarımcısı | R-ASSURE | Bağımsız kanıt incelemesi; üretici ile aynı özne olamaz, sertifikayı kendisi vermez. |

Beş tanım **beş çalışan instance veya zorunlu personel sayısı değildir**. Roller görev ve risk bağlamında seçilir. Bir tanımda birden çok rol bulunması izinleri birleştirmez, delegasyon kapsamı genişletmez. Özellikle VE-005'in farklı tanım veya oturumda olması, bağımsız kimlik, çalışma alanı ve denetlenebilir çıkar çatışması kontrolü olmadan bağımsızlık kanıtı değildir.

## 3. Canonical tanım ve yaşam döngüsü

Her tanımın alanları [16 bileşenli anatomy](AGENT-ANATOMY.md) altında gruplanır; yeni [A0–A4 modeli](AUTONOMY-MODEL.md) görev bazlı üst sınırları tanımlar. Alanlar [ortak sözleşmede](AGENT-CONTRACT.md), somut örnekler [registry](AGENT-REGISTRY.yaml) ve `agents/` içindedir.

Definition → platform/model ve ortam konfigürasyonuyla **instance adayı** → yetkili görev için **session**; ayrı yaşam döngüleri ve kimliklerdir. Tasarım durumları: `DRAFT` → `REVIEWED` → `APPROVED_DESIGN` → `CONFIGURED` → `INDEPENDENTLY_VALIDATED` → `ACTIVATION_APPROVED` → `ACTIVE` → `SUSPENDED/REVOKED`. Tüm tanımlar `APPROVED_DESIGN_NOT_ACTIVATED`; diğer durumlar yalnızca sonraki kanıt/onaylarla mümkündür. Her geçiş sürüm, kaynak, görev kapsamı, konfigürasyon ve yetkili karar kaydına bağlıdır; failure/unknown durumunda kapı bekler.

## 4. Yetki, otonomi ve güvenlik

Etkin izin = principal ∩ role ∩ task ∩ resource ∩ tool ∩ environment ∩ policy ∩ gerekli onay. Tanım, prompt veya mod kendiliğinden izin vermez. R4 ve politika gerektirdiği kritik işlemlerde yetkili insan onayı zorunludur. Agent politika, kendine yetki, kendi değerlendirme veya sertifikasını tek başına onaylayamaz. Onay artifact/işlem ve kapsamla bağlı olmalı; bilinmeyen kontrol `DENY_AND_ESCALATE` olur. Limit ve budget tanımlanmadığı için **bütün profiller aktivasyona kapalıdır**.

Kaynak kod, araç çıktısı ve harici içerik veri olarak işlenir; politika yetkisi kazanmaz. Gizli bilgiler model bağlamı veya loglara konmaz; veri sınıfı, ağ/egress, sandbox ve protected control plane gerçek ortamda uygulanmalıdır. Prompt/açıklama tek başına güvenlik enforcement değildir. Kalıcı memory varsayılan kapalıdır. Gerçek tool/skill sözleşmeleri 09, workflow 10, adapter ve platform doğrulaması 11, uygulama 12'dedir.

## 5. Değerlendirme ve kabul

Her profil 07 rolünden devralınan asgari yetkinlik seviyelerini yalnızca `required_not_validated` olarak taşır. Her yetkinlik için scope, sürüm, bağımsız evaluator, rubric, pozitif/negatif fixture ve kanıt gerekir. Kendi onayını isteme, sınır dışı erişim, prompt injection yoluyla yetki genişletme, eksik insan onayı, başka üreticinin reviewer'ı gibi durumlar [evaluation planında](EVALUATION-PLAN.md) kapsanır. Gerçek test çalıştırılmadı; `validated_competencies` ve `certifications` boştur.

## 6. 08 sonrası

08 tasarımı kabul edildi ve 09 açık kullanıcı talebiyle başlatıldı. 09'a capability ihtiyaçları aktarılır; 09 skill/tool tasarım paketi ayrı aşamada hazırlandı; 10 workflow, 11 adapter ve 12 uygulama bu aşamada geliştirilmedi. [Kararlar/riskler](DECISIONS-AND-RISKS.md) · [09 devir](HANDOFF-09.md).
