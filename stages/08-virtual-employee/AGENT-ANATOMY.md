# Agent Anatomy — CodeBears 08

**Durum:** Yeni 08 tasarımı 27.12.2026 tarihinde kullanıcı tarafından onaylandı; açık riskler sürüyor. Önceki sohbette sözü edilen ancak tam listesi görünmeyen 16 bileşenin birebir geri kazanımı veya geçmiş onayı değildir. Kullanıcının 08 içinde bu eksikliği yeni tasarımla giderme talimatı üzerine hazırlandı.

## 16 mantıksal bileşen

Bileşenler ayrı servis veya dosya zorunluluğu değildir. Bir profil birden fazla alanı aynı bileşen altında tutabilir; kaynakta belirsiz bir değer açıkça `null` veya blokaj durumuyla gösterilir.

| ID | Bileşen | Profilden alan | Ne işe yarar? |
|---|---|---|---|
| AN-01 | Kimlik ve sürüm | `id`, `name`, `version`, `status` | Tanımı ve yaşam döngüsündeki durumunu izler; gerçek principal değildir. |
| AN-02 | Amaç ve görev sözleşmesi | `purpose`, `task_contract` | Hedef, zorunlu girdi/çıktı ve eksik bilgi davranışını tanımlar. |
| AN-03 | Rol bağlama | `role_refs`, `role_assignment_rule` | 07 onaylı rol ve görev içi rol seçimini bağlar; R-HUMAN agente atanmaz. |
| AN-04 | Davranış ilkeleri | `behavioral_expectations` | Gözlenebilir profesyonel davranış hedeflerini ifade eder; kanıt değildir. |
| AN-05 | Yetkinlik ve sertifikasyon | `competency_requirements`, `validated_competencies`, `certifications` | Gerekli, gerçekten doğrulanmış ve sertifikalanmış durumu ayırır. |
| AN-06 | Yetki ve politika | `authority` | Aday işlem, yasak, scope ve onay sınırlarını tanımlar; izin vermez. |
| AN-07 | Otonomi ve limit | `autonomy` | A0–A4 modeli referansı, görev tavanı, limit ve delegasyon sınırını taşır. |
| AN-08 | Bağlam ve veri sınırı | `context` | Yetkili kaynak, güvenilmeyen veri ve veri minimizasyonunu ayırır. |
| AN-09 | Talimat ve politika referansı | `instruction_profile` | Talimat kompozisyonunu ve güvenlik manifestosu referansını tutar; enforcement değildir. |
| AN-10 | Skill ve tool ihtiyaçları | `skills_tools` | İhtiyaçları tarif eder; 09 öncesinde gerçek registry/araç varlığı iddia etmez. |
| AN-11 | Harness ve çalışma ortamı | `harness` | Kimlik, sandbox ve kontrol düzlemi gereklerini belirtir; 11'de doğrulanır. |
| AN-12 | Çalışma döngüsü | `loop` | Planlama, sınırlı işlem, gözlem, durma/escalation ve bütçeyi tanımlar. |
| AN-13 | Memory ve deneyim | `memory` | Kalıcı bellek kullanımını ve koşullarını tanımlar; varsayılan kapalıdır. |
| AN-14 | İş birliği ve devir | `collaboration` | Görev devri, insan escalation ve üretici/reviewer bağımsızlık sınırını tanımlar. |
| AN-15 | Değerlendirme ve kanıt | `evaluation` | Bağımsız değerlendirme gereksinimleri, gerçek sonuç ve sertifika durumunu taşır. |
| AN-16 | Deployment ve yaşam döngüsü | `deployment` | Model/ortam/dağıtım bağlantısı ve aktivasyon durumunu tanımlar; henüz deploy edilmedi. |

[Makinece okunur anatomy](AGENT-ANATOMY.yaml) beş profildeki alanlara bağlanır. [Agent sözleşmesi](AGENT-CONTRACT.md) ve [otonomi modeli](AUTONOMY-MODEL.md) ön koşulları belirler. Gerçek instance, principal, yetki veya sertifika tanımlamak bu belgenin kapsamında değildir.
