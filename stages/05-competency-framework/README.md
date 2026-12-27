# 05 — Competency Framework & Matrix

Durum: **05 tasarımı kullanıcı tarafından onaylandı; açık riskler sürüyor.** 01–04 onaylı kaynaklar kullanılarak 05 çalışma taslağı uzlaştırıldı. 06 organizasyon tasarımı ayrı aşamada yürütüldü.

## İçerik

- [Çerçeve](COMPETENCY-FRAMEWORK.md) ve [647 satırlı matris](COMPETENCY-MATRIX.yaml)
- [Kaynak eşlemesi](COMPETENCY-MAPPING.yaml), [koşullu tasarım dependency ilişkileri](COMPETENCY-DEPENDENCIES.yaml), [rubric](COMPETENCY-RUBRIC.yaml) ve [değerlendirme protokolü](COMPETENCY-EVALUATION-RUBRIC.md)
- [Kullanıcı kabulü](ACCEPTANCE.md), [karar ve risk kaydı](DECISIONS-AND-RISKS.md), [doğrulama](VALIDATION.md), [kapı closure analizi](GATE-CLOSURE.md), [kaynak farkları](SOURCE-DIFF.csv)
- [06'ya devir ve inceleme kapısı](HANDOFF-06.md)

02'nin 345 AI önceliği aktarıldı; 03/04 tanımları doğrulandı. AI approved family/gate/contract referansları matriste `approved_02_*` alanlarıyla; orijinal 02 grafiği ve deliverable kaydı `APPROVED-02-*` dosyalarında tutulur. `family_refs`, 05 primary-family atamaları, SW/OM öncelikleri ve 35 yetkinlik dependency kenarı 05 kapsamında kabul edilmiş tasarım seçimleridir; gerçek yetki veya doğrulama değildir. Bağımsız durum: hiçbir yetkinlik seviyesi veya sertifikası verilmedi.

## Tekrar doğrulama

Bu bilgisayarda Java ve SnakeYAML ile:

```powershell
$java = 'C:\Program Files\Android\Android Studio\jbr\bin\java.exe'
$yamlJar = 'C:\Program Files\Android\Android Studio\lib\intellij.libraries.snakeyaml.jar'
& $java --class-path $yamlJar 'stages\05-competency-framework\YamlCheck.java' 'stages\05-competency-framework'
& $java --class-path $yamlJar 'stages\05-competency-framework\GateClosure.java' 'catalogs\approved\02-ai-engineering\AI-ENGINEERING-COMPETENCY-CATALOG-v1.0.yaml' 'stages\05-competency-framework\COMPETENCY-DEPENDENCIES.yaml'
```

Komutları proje kökünden çalıştırın. Diğer makinelerde Java ve SnakeYAML yollarını yerel kuruluma göre ayarlayın. Yapısal kontroller gerçek platform güvenliği, uzman kararı veya sertifikasyon değildir.
