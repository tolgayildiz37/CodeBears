# Tool sözleşmesi ve karar modeli

Her `tool-contracts/CB-TOOL-NNN.json`, sürüm, isim/açıklama, rol adayları, input/output JSON Schema 2020-12, side effect, contextual risk, kapsam/ön koşul, onay, idempotency, timeout/unknown-outcome ve redakte evidence koşullarını içerir. Registry'deki ID tanımı bir implementation veya provider aliası değildir.

## Input ve output

Her input `scope_id` ile başlar; tool'a özgü zorunlu alanları içerir ve ek alan kabul etmez. Çıktıda `request_id`, `outcome` ve `evidence_ref` zorunludur. `success` yalnız `result`, `blocked` / `failed` / `unknown` yalnız `error` taşır. Hata kodları schema validation, policy/permission, onay, limit, timeout ve unknown outcome'u ayırır. Bu envelope tasarımını kullanan sistem, başarılı HTTP/tool dönüşünü **işlem sonucunun bağımsız teyidi** ile karıştırmamalıdır.

## Risk ve yetkilendirme

Sözleşmedeki R1–R4, başlangıç değerlendirmesidir; veri sınıfı, risk, hedef ve parametreye göre yükseltilebilir. A seviyesi potansiyel çalışma biçimidir, yetki vermez. `DENY`, `REQUIRE_APPROVAL`, `REQUIRE_VALIDATION`, `QUARANTINE`, `ESCALATE` kararları etkili politikada ayrı ele alınır. Geçerli kontrollere ilişkin belirsizlik fail-closed'dur. R4 için insan onayı zorunlu; R3 için yürürlükteki politika karar verir. İstisna ile zorunlu kontrol kaldırılmaz.

## Idempotency, timeout ve evidence

Read işlerinde tekrar, mevcut erişim ve sürüm kontrolüyle sınırlıdır. Mutation işlerinde `idempotency_key` her zaman operasyonun gerçekten tekrarsız olduğunu garanti etmez; broker/target'ın bu sözleşmeyi teknik olarak uyguladığı ve key'in scope/target/params/artifact'a bağlı olduğu doğrulanmalıdır. Unknown outcome'ta önce authoritative state sorgulanır; belirsizlik giderilemezse tekrar yapılmaz. Risk yükselmesi, değişen digest/kapsam veya süresi dolan karar yeniden policy/approval değerlendirmesi gerektirir.

Evidence kaydı protected control plane'e yalnız yetkili, doğrulanmış broker üzerinden eklenebilir; agent promptu veya ürettiği kanıt kendi kendini onaylamaz. Gizli bilgiler, credential, ham hassas veri veya gereksiz promptlar kayda alınmaz. Kayıt yetkisi tanımı kontrol mekanizmasının fiilen var olduğunu göstermez.

## Test sınırı

`validate_library.py` şema örnekleri ve registry iç tutarlılığını test eder. Görev/araç yetkilendirme, sandbox, hedef sistem, idempotency broker, insan onayı veya gerçek etkiyi çalıştırmaz. Runtime implementation ve bağımsız conformance için 11–13 aşamaları gereklidir.
