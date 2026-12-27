# Canonical sanal personel sözleşmesi — 08

Durum: 08 tasarımı kullanıcı tarafından onaylandı; [16 bileşenli yeni anatomy](AGENT-ANATOMY.md) ve [yeni A0–A4 modeli](AUTONOMY-MODEL.md), geçmişte sözü edilen özgün tanımların birebir rekonstrüksiyonu değildir. Profiller `agents/*.yaml` içinde JSON sözdizimindeki YAML 1.2 nesneleridir.

| Alan | Anlamı ve değişmez |
|---|---|
| id, version, status, purpose | Platformdan bağımsız tanım; ACTIVE veya deploy edilmiş varsayılmaz. |
| role_refs | 07 onaylı rol kimlikleri; R-HUMAN agenta bağlanamaz. Birleşim yetkiyi genişletmez. |
| task_contract, behavior | Görev girdisi/çıktısı ve ölçülebilir davranış hedefleri; bunlar başarı kanıtı değildir. |
| competency_requirements | Role bağlı gerekli düzey, `required_not_validated`; 05 gate/feature bağları göreve göre eklenir. |
| validated_competencies, certifications | Gerçek bağımsız sonuç veya insan onayı olmadığı için boş. |
| authority, autonomy | Yetki kesişimi; yeni A0–A4 modeline referans verilir, hiçbir profile seviye atanmaz. |
| context, instruction_profile | Yetkili kaynak ile güvenilmeyen verinin ayrımı; prompt teknik enforcement yerine geçmez. |
| skills_tools, harness | İhtiyaç açıklaması; 09/11 registry, araç, adaptör veya runtime uygulanmış değildir. |
| loop, memory, collaboration | Sınırlı çalışma; bütçe tanımsızsa aktivasyon kapalı, persistent memory varsayılan kapalı, bağımsızlık özne bazında. |
| evaluation, deployment | Bağımsız eval ve scope bazlı konfigürasyon şartı; sonuç/konfigürasyon yok ve deploy edilmedi. |

## Zorunlu aktivasyon geçidi

Onaylı agent definition + açık görev/kapsam + yetkili gerçek principal + görev ve kaynak izinleri + zorunlu 02 gate/feature kontrolü + süre/maliyet limitleri + doğrulanmış harness ve veri koruması + gerekli bağımsız kanıt + gerekli insan onayı sağlanmadan aktivasyon yapılamaz. Kontrollerden biri bilinmiyorsa veya uygulanamıyorsa iş durur. Bu belge bu kontrollerin zaten uygulandığını söylemez.

## Uyumluluk ve sözleşme değişimi

Definition ID ve sürümü, source role hash ve policy referansları korunur. Model, harness, tool, skill, policy, görev kapsamı veya fixture değişiminde etki analizi, tekrar değerlendirme ve gerektiğinde yeni insan onayı gerekir. Instance/session/konfigürasyon kimliği başka bir yetki kaynağı değildir. 09–11 çıktıları daha sonra bu sözleşmeye aday, sürümlü referanslar ekleyebilir; bugünkü boş referanslar mevcut entegre araç iddiası değildir.
