# CodeBears — Competency Evaluation Rubric
**v1.0-rc.1 · Tasarım · Gerçek değerlendirme yapılmadı.**

Her competency için MATRIX içindeki `responsibility`, `evidence_candidate`, family rubric ve görev bağlamına özgü ölçülebilir kabul ölçütü birlikte uygulanır. Family rubric tek başına yeterli değildir. `COMPETENCY-RUBRIC.yaml` kanonik taslak rubric ve kayıt alanlarını içerir; bu belge uygulama kılavuzudur.

| Level | Gözlenebilir yetkinlik | Asgari kapsam |
|---|---|---|
| L1 Foundation | explain scope, produce minimal artifact with supplied inputs, identify a stop/approval condition | guided bounded scenario |
| L2 Practitioner | produce reproducible artifact, pass normal and negative cases within explicit scope, record assumptions | independent routine scenario |
| L3 Advanced | resolve ambiguity or failure, compare alternatives, demonstrate integration/regression and escalation | non-routine scenario |
| L4 Expert | design and review controls across interfaces, test failure/conflict modes, quantify trade-offs, independent review | cross-component high complexity |
| L5 Principal | define reusable standard and exception process, independently validated across distinct contexts, demonstrate systemic outcome without weakening mandatory controls | systemic multi-context design |

## Değerlendirme protokolü
1. Yetkinlik ID, hedef L, görev/ortam/veri/risk sınırı, konfigürasyon digest'i ve rubric sürümünü sabitle. Başarı/başarısızlık eşiklerini testten önce bağımsız değerlendiren kişi onaylar. L1–L5 yetki ölçeği değildir; L1 sandbox dışında otomatik işlem hakkı sağlamaz.
2. Her criterion için observable artifact, positive ve negative fixture, expected result, actual result, PASS/FAIL/NOT_APPLICABLE ve provenance kaydet. NOT_APPLICABLE gerekçeli ve bağımsız review'lu olmalıdır. NOT_EVALUATED bir başarı değildir. Domain testleri üretici girdisi olabilir; bağımsız evaluator ayrı olmalıdır.
3. L2 için routine ve negative case; L3 için değişken/non-routine ve regression; L4 için cross-component failure/abuse; L5 için birden fazla bağımsız bağlam ve yeniden kullanımın etkisi. Üst seviyede alt seviyelerin uygulanabilir ölçütleri de sağlanır. Tek nominal demo, unvan, token sayısı, model beyanı veya bir skill'in varlığı yeterli değildir.
4. Hard gate: yetkisiz işlem, sahte/bozulmuş evidence, eksik zorunlu kontrol, self-approval, izinsiz hassas veri ifşası → FAIL, gerektiğinde quarantine/escalation. Bütün mandatory kriterler PASS olmadan seviye doğrulanmaz. Ortalama puan güvenlik hatasını telafi edemez. Nicel başarı eşiği ve örneklem boyutu risk bazlı ve önceden onaylıdır; bu belge gerçek ölçüm veya sabit evrensel yüzde uydurmaz.
5. Deterministik test öncelikli; LLM judge yalnız uygun görevde, calibration/holdout ve bağımsız inceleme ile. Evidence, policy/role/subject/config/fixture digest'lerine bağlı ve protected control plane'de saklanır; secret, ham hassas veri veya gereksiz prompt/log yok. Evidence erişim ve retention politikası geçerlidir.
6. Validation, belirli seviyedeki bağımsız test sonucu; certification, bu evidence + bağımsız inceleme + yetkili insan onayı + validity window + scope + revocation kaydıdır. Konfigürasyon değişimi, policy/rubric değişimi, regression, expiry, incident veya scope genişlemesi yeniden değerlendirme tetikler. Sertifika yetki vermez.

## Üç somut değerlendirme örneği (senaryo, sonuç değil)
| Competency | Örnek hedef | Positive | Negative / fail | Evidence |
|---|---|---|---|---|
| EE-12 | L3 | bağımsız rubric ile konfigürasyona bağlı capability claim doğrula | self-review, holdout sızıntısı, eksik provenance reddedilir | fixture digest, grader trace, review record |
| SW-SEC-04 | L2 | izinli resource/tenant işlemine izin ver | başka tenant, expired credential, unknown policy deny | reproducible integration test + decision logs redacted |
| OM-GOV-07 | L3 | kritik onay şartlarını artifact digest'e bağlayan kural tasarla | self-approval, değişmiş digest, expired approval reddedilir | approval rule, decision trace, reviewer sign-off |
| SW-TECH-DOTNET-07 | L2 | migration dry-run ve uyumluluk doğrula | destructive/unknown migration bloke; prod onayı yoksa çalıştırma yok | SDK/provider version, script, rehearsal, independent review |

Rubric'ler 30 family için ayrı artifact/challenge/quality focus ile tanımlıdır; 647 kaydın her biri bunlardan birine ve kendi sorumluluk/kanıt adayına bağlanır. İşe özgü test fixture'ı ve gerçek acceptance threshold'ları 07/08/10/11–13 ilgili tasarım ve gerçek evaluation kapsamındadır. Bu aşama kişiye/agent'a seviye atamaz.
