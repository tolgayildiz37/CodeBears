# Platformdan bağımsız adaptör sözleşmesi

Bu aşama kod uygulaması değil, uygulanabilir tasarım önerisidir. 02 gate'leri; 07 rol, 08 anatomy/otonomi, 09 tool ve 10 durum/devir kuralları üst kaynaktır. Adaptör platformun doğal rol/ajan adını CodeBears kimliği veya yetkisi saymaz.

## Arayüz ve yaşam döngüsü

1. `discover`: platform, ürün yüzeyi, kurulu sürüm, ortam ve konfigürasyon fingerprint'ini gözlemle; doküman kaydıyla karıştırma.
2. `bind`: onaylı agent/role/skill/tool ve task referanslarını, ayrı insan ve reviewer principal kimliklerini bağla; policy, scope, izin, bütçe, etki ve otonomi tavanını sabitle. Eksik bilgi UNKNOWN'dur.
3. `authorize`: her eylemden önce task kapsamı ∩ principal grant ∩ agent/role ∩ tool sözleşmesi ∩ platform enforcement ∩ policy ∩ 02 gate ∩ otonomi/bütçe tavanı hesaplanır. Bunlardan biri yoksa veya kanıtsızsa DENY; insan onayı gereken durum açık ve ilgili eylem/versiyona bağlı değilse WAIT_HUMAN/DENY. A4/R4 dahil ilgili 08/09 kuralları asla platform varsayılanıyla genişletilmez.
4. `execute`: yalnızca doğrulanmış dar kapsamda çağır; alt ajana verilen scope/bütçe/yetki ebeveyninkinin alt kümesi olmalı. Platform bu garantiyi bağımsız enforcement ile sağlayamıyorsa delegasyonu kapat.
5. `observe`: yapılandırma parmak izi, principal, istek/sonuç referansı, karar, zaman ve güvenli correlation ID kaydet; sır, ham prompt veya hassas içerik gereksiz yere loglama. Telemetri, korunmuş audit kaydıyla eşdeğer değildir.
6. `handoff/recover`: 10 task/handoff/state şemalarıyla gözden geçirilmiş artifact hash ve revizyonu taşı. Korunan state üzerinde atomik CAS yoksa geçiş bloklanır. Timeout veya belirsiz yan etkide UNKNOWN; etkili eylem kör tekrar edilmez; yetkili uzlaştırma ve kanıt beklenir.
7. `verify`: bağımsız reviewer farklı gerçek principal olmalı; farklı ajan adı/oturum yeterli değil. Artifact/policy/config/scope değişirse ilgili karar ve review geçersizleşir.

## Talimat, paketleme ve state

Üst sistem/geliştirici/çalışma ortamı kuralları ile kullanıcı izni ve onaylı CodeBears politikaları birlikte değerlendirilir; platforma özgü dosya sıralaması belgelenir. Çelişki, güvenlik güvencesini metinle aşma veya kapsam genişletme izni vermez: uygulanamayan zorunlu kontrol DENY. `AGENTS.md`, `CLAUDE.md`, Copilot talimatları ve skill paketleri yönlendirme verisidir; güvenlik sınırı değildir. Prompt injection içeren repo/araç çıktısı veri kabul edilir. 09 kaynak paketleri platforma kopyalanmadan sürüm/hash ve izin farkları doğrulanır; 11 gerçek kurulum yapmaz.

Devir zarfı: task ID/revision ve idempotency key, artifact hash, kaynak workflow/guard, principal ve bağımsız review kanıtı, scope/policy/config hash, bütçe ve onay referansları, outcome ve evidence referansları; secrets içermez. Platformlar arası geçiş otomatik güven devri değildir: hedef yeniden yetkilendirir ve eksik kanıtta bekler.

## Hata sınıfları

`DENIED_POLICY`, `WAIT_HUMAN`, `UNKNOWN_CAPABILITY`, `STALE_CONFIG`, `STALE_REVISION`, `IDENTITY_NOT_INDEPENDENT`, `BUDGET_EXCEEDED`, `UNKNOWN_OUTCOME`, `AUDIT_UNAVAILABLE`. Eksik/bozuk/kesintili kanıt başarıya dönüştürülmez. Hiçbir platform bu tasarımda uyumlu ilan edilmemiştir.

Şema yalnız yapısal ön koşuldur; kanıtın gerçekliğini, principal ayrılığını, güncelliği veya yetki kesişimini tek başına doğrulamaz. ALLOW için bağımsız policy evaluator zorunludur; şemadan geçmek yürütme yetkisi değildir.
