# Ayrıntılı sürüm geçmişi

## 0.13.0-private — Token verimliliği

- `token-efficiency-report <job-id> [prices.json]`: aşama bazlı gerçek bildirilen input/output/cache/reasoning, eksik kullanım, prompt byte proxy, tool sonuç boyutu, süre ve kabul edilmiş iş başına bilinen toplam. Opsiyonel fiyatlar sürümlü API fiyat tekliflerinin listesidir; eksik/uyumsuz bilgi null kalır.
- `token-route-recommend <route.json>`: örnek girdi `{"stage":"implementation","risk":"low","candidates":[{"runtime":"codex","model":"example"}]}`. Yerel sonuçlardan en az üç farklı iş, kalite oranı ve medyan token üzerinden öneri üretir. Model kimliği runtime'a istenen modeldir; karar uygulanmaz.
- `run-job` ve canlı pipeline için varsayılan `contextMode:"FOCUSED"`; tüm iş kuralları, ilgili gereksinimler, açık çapraz referanslar, tasarım, iş kapsamı ve kabul kriterleri korunur. `contextMode:"FULL"` önceki tam story aktarımı için kullanılabilir. Default optional context allowance planning/review 8 KiB, implementation 16 KiB; zorunlu veri açık hard byte sınırı içinde tutulur.
- `repoContext:{maxFiles:6,maxBytes:8192,mode:"EXCERPTS"}` mevcut güvenli retrieval'a satır aralığı, tam dosya ve kesit hash'i ekler; 128 KiB'ye kadar izlenen dosyadan 2 KiB'ye kadar kesit, 512 KiB tarama/120 dosya sınırı. `mode:"FULL"` önceki 16 KiB dosya davranışıdır. Kesitler tam dosyanın yerine geçmez; gerektiğinde satır aralığını genişletin.
- `modelContextTokens` + `reservedContextTokens` bağlamın dışında prompt talimatları ve rezervi de hesaba katar. `contextByteBudget` bağımsız byte sınırıdır. UTF-8 byte proxy tokenizer ölçümü değildir; gerçek token tahmini bilinmediğinde null tutulur. `maxReportedTokens` ve opsiyonel `reviewReserveTokens` aşamalar arası kontrol sağlar. Tek bir model işlemi sağlayıcı limiti olmadan sınırı aşabilir; aşama sonu bütçe denetimi kabulü durdurur.
- `stageModels` her aşama için açık model kimliği override'ıdır; `codexModel` ve mevcut `openCodeModel` fallback olarak kalır. `runtimeTuning:{"planning":{"effort":"low","toolOutputTokens":1024,"compactAtTokens":16000},"implementation":{"openCodeKeepTokens":8000}}` yalnız seçili runtime ile uyumlu ayarlarda kullanılabilir: Codex CLI için effort, tool output ve auto compaction limit istekleri; OpenCode için V2 compaction keep ayarı. Profil yalnız istek kanıtı oluşturur, sağlayıcı limitini doğrulamaz. Canlı davranış model/runtime sürümüne bağlıdır.
- `npm run benchmark:tokens` üç yerel boyutta FULL ve FOCUSED paketlerini karşılaştırır; 36 zorunlu bağlam kontrolü ve %20 toplam render-byte azalması hedefi vardır. Gerçek model kalitesi ve fatura tasarrufu için canlı trial gerekir.

## 0.12.0-private — İmzalı review attestation

İsteğe bağlı `review-attestation-enroll <job> <revision> <json>` ile iş başlamadan önce iki farklı principal ve Ed25519 açık anahtarı kaydedilir (`producer` ve `reviewer`, her biri `id` ve `publicKey`). `review-attestation-packet` başarılı test ve review sonrasında iki rolün ayrı imzalanacak UTF-8 payload dizelerini verir. `review-attestation-record` iki base64 Ed25519 imzayı (`producer`, `reviewer`) doğrular. Policy etkinse `job-accept` güncel artifact ve iki imzayı tekrar doğrular. İnsan kabulü ayrı kalır. Yerel operatör key kaydı kurumsal kimlik sağlayıcısı veya ayrı kişilerin kimlik kanıtı değildir.

## 0.11.0-private — Gerçek MCP referansları

`mcp-reference-fetch <job-id> <revision> <json>` açık policy ile HTTPS Streamable HTTP JSON/SSE tool çağrısı yapar. `mcp-reference-report <job-id>` yalnızca kaynak, hash ve revision metadata verir. `run-job` içindeki `mcpReferenceIds` seçilen referansları yalnızca yetkili aşamaya, bağlam bütçesi içinde UNTRUSTED_REFERENCE olarak taşır. Plan/spec revision değişirse eski referans geçersizdir. MCP çıktısı iş kabulü veya komut çalıştırma yetkisi vermez. Tool read-only hint varsayılan olarak zorunludur ve sunucu beyanıdır.

## 0.10.0-private — İzole paralel story yürütmesi

`story-wave-run <json>` önce `story-wave-plan` bağımlılık ve çakışma analizini yapar, yalnız ilk bağımlılık-hazır wave'i gerçekten paralel bağımsız CodeBears CLI subprocess'leriyle çalıştırır. Üst `allowParallel:true`, `maxConcurrency`, toplam `maxOperations`, toplam `maxTokens`, `items` içindeki güncel `jobId`, `revision`, `dependsOn`, `writePaths`, `maxOperations`, `maxTokens` ve ayrı `settings` gerekir. Her iş açık ağ/model/yazma/test yetkisi, kendi raporlanan token bütçesi, tüm aşamalar için izole Docker runtime ve Docker doğrulama kapısı kullanır. Aynı proje ve temel commit'teki ayrı worktree'ler, route snapshot, revision ve bildirilen yazma sınırı kontrol edilir. İzole agent artifact değişikliği izin verilen path kapsamı dışında kalırsa kabul engellenir. Bütçe provider içi token kullanımını önceden sert sınırlayamaz; ayrı aşama/post-run kanıtı ve insan kabulü korunur. `story-wave-report <wave-id>` durable wave üyelerini ve güncel iş durumlarını gösterir. Sonraki bağımlı wave yalnız önceki story kabul edildikten sonra başlatılabilir. Otomatik kabul, merge veya kör retry yoktur.

## 0.9.0-private — Yerel semantik retrieval

Mevcut lexical/symbol retrieval varsayılan olarak korunur. `repo-context <job-id> <embedding-profile.json>` veya `run-job` içindeki `repoContext.semantic` açık yerel semantik profil ile MiniLM sınıfı 384 boyutlu q8 embedding ve lexical/symbol hybrid sıralama etkinleşir. Profil `installRoot`, `modelDir`, `packageVersion`, `modelRevision`, `modelSha256`, `tokenizerSha256` içerir. Paket/model önceden açıkça kurulmuş olmalı; core otomatik indirme veya harici inference yapmaz. Worker local-only CPU çalışır, paket sürümü, model ve tokenizer hash'lerini kontrol eder. Repo kaynakları bütçeli parçalara ayrılır; hassas dosyalar filtrelenir, yalnız seçili içerikler context'e girer. Model identity ve içerik hash'iyle proje kapsamlı embedding cache tekrar inference'ı engeller. Model ve iki farklı dosyanın metrikleri CLI'da görünür. Mevcut lokal modelin semantik performansı İngilizce fixture ile doğrulandı, tüm dil/repo türleri için genel kalite iddiası yoktur.

## 0.8.0-private — İzole canlı runtime ve yazma sonucu uzlaştırması

`run-job` JSON'da `isolatedProfiles:{planning,implementation,review}` aşama başına `imageId`, `brokerImageId`, `allowedHosts` (tam HTTPS hostnames, wildcard yok) ve isteğe bağlı `credentialEnv:"OPENAI_API_KEY"` alır. `requireVerifiedRuntimeIsolation:true` bütün aşamalarda bu profil gerektirir. Docker imajları önceden yerel olarak hazırlanıp tam SHA-256 kimliğiyle seçilmelidir. Agent nonroot, salt okunur rootfs, sınırlı kaynaklar, yalnız iş worktree mount'u ve `--network none` ile yürür. Ayrı trusted Node broker Unix socket üzerinden HTTPS CONNECT hedeflerini allowlist ve public IPv4 DNS sonucuna göre sınırlar. Agent'ın TLS trafiği çözülmez; bu yüzden aynı IP'deki uygulama/TLS SNI ayrımı veya uygulama düzeyi veri sızıntısı kontrolü iddia edilmez. Broker'a credential mount edilmez. Codex credentialEnv yalnız operatörün açıkça seçtiği scope'lu API key mevcutsa kullanılır; mevcut ChatGPT oturum dosyası otomatik taşınmaz.

İzole worktree ignored dosyalarını ve credential benzeri dosya adlarını reddeder. Host Git bilgisi container'a mount edilmez; review için bounded host diff referansı hazırlanır. `isolated-runtime-report <job-id>` immutable Docker kimlikleri, terminal ve cleanup kayıtlarını gösterir. `codex-live-reconcile <run-id>` terminal gözlemi ve artifact ile izole yazma sonucunu uzlaştırır; başarısız değişikliği geri almaz. `cancel-isolated-run <run-id>` yalnız bağlı izole konteyneri açıkça sonlandırır. Eski host UNKNOWN yolu otomatik retry yapmaz. İnsan kabulü ve iki review sınırı korunur.

## 0.7.0-private — Pilot geri bildirimi ve durable verification checkpoint

0.6 gerçek karma pilotunun gözlemiyle OpenCode runtime talimatı izinli read/glob/grep ve edit ile kapalı shell/MCP/subagent araçlarını belirtir; CodeBears testleri ayrı yürütür. Runtime talimat sürümü ve hash'i stage context manifestinde kayıtlıdır. Runtime-reported tool event özetleri ham komut, argüman veya hata içeriği saklamadan toplam ve hata sayısını dashboard'da gösterir. Eski kayıtlar bilinmiyor olarak görünür.

Repo context 120 dosya/512 KiB tarama bütçesi içinde lexical içerik ve deklarasyon sembolü eşleşmesi yapar. Context manifest v2, hassas veya büyük opsiyonel referansları tek tek eler ve seçilenlerin hash'lerini tutar. Zorunlu scope, story ve acceptance kriterleri hiçbir zaman düşürülmez. Bu retrieval semantik embedding veya tam dil parser'ı değildir.

`pauseAfterVerification:true` ilk başarılı zorunlu testler sonrası, review başlamadan güncel artifact ve gate manifestine bağlı checkpoint üretir. `resume:true` aynı ayar/revision/contract ve artifact ile yalnız review aşamasından devam eder; planning, implementation veya test tekrar edilmez. Planning ve verification resume claim'leri bağımsızdır. Değişmiş artifact/config, tamamlanmamış işlem ya da tüketilmiş claim reddedilir. 0.6 checkpoint'inin manifest/runtime sözleşmesi farklı olacağından 0.7 ile otomatik devamı bloklanır; eski kayıtlar okunabilir. Yazmalı host UNKNOWN sonucu hâlâ otomatik retry üretmez.

## 0.6.0-private geliştirme — Öğrenme ve capability genişletmeleri

`learning-record <job-id> <revision> <json>` kabul edilmiş işin FAIL review bulgusunu, son başarılı artifact doğrulamasını ve belirli regression gate'i referanslayan Vault adayını oluşturur. JSON `reviewRunId` (canlı) veya `manualReviewRound:1` (manuel), `fingerprint`, `rootCause`, `resolution`, `regressionGateId` içerir. Kullanıcının beyan ettiği ders `CANDIDATE` kalır, mevcut Vault review/digest/expiry/revoke ile yönetilir. Root cause ve çözüm önerisi otomatik olarak yetkili policy olmaz.

`experiment-record <json>` sabit dataset/grader/model/runtime ve baseline/candidate hash'leriyle eşleşen train/holdout trial'larını karşılaştırır. Her trial `taskId`, `trial`, `split`, `baseline:{passed,tokens}`, `candidate:{passed,tokens}` içerir. Experiment ayrıca `datasetId`, `datasetHash`, `graderVersion`, `runtime`, `model`, `baselineHash`, `candidateHash`, `source` (`FIXTURE` veya `USER_REPORTED`) alanlarını ister. En az üç ayrı holdout görevi, regresyon olmaması ve başarı veya token iyileşmesi aday incelemesi önermek için gerekir. `experiment-report` saklanan değerlendirme özetlerini döndürür. Canlı model doğrulaması veya otomatik prompt rollout yapılmaz.

`mcp-preview <json>` açık MCP server/tool/stage allowlist kontrolünü gösterir. `mcp-call <json>` aynı `policy` + `request` ile açık HTTPS endpoint'e tek yetkili çağrı akışı yapar. Policy `serverId`, `endpoint`, `protocolVersion`, `tools:[{name,stages}]`, `maxResponseBytes`, `timeoutSeconds`, `auth` (`NONE` veya `ENV_BEARER`) içerir. Request `serverId`, `tool`, `stage`, `arguments`, `allowNetwork:true`, `allowTool:true` ister. Bearer mode `CODEBEARS_MCP_TOKEN` kullanır; token kaydedilmez. JSON streamable HTTP, exact version, read-only hint ve destekli JSON Schema alt kümesi, redirect reddi ve response byte sınırı vardır. Remote read-only bildirimi gerçek execution isolation kanıtı değildir. SSE ve desteklenmeyen şemalar bloklanır. Otomatik stage agent'larına MCP yetkisi verilmez.

`story-wave-plan <json>` kayıtlı güncel story job'ları için `items:[{jobId,dependsOn,writePaths,maxOperations,maxTokens}]`, `maxConcurrency`, toplam `maxOperations`, `maxTokens` kullanır. Bağımlılık, path prefix çakışması ve toplam bütçeyi kontrol ederek paralel yürütme planı üretir. Bildirilen yazma kapsamlarının runtime'da zorunlu tutulması ve paralel canlı yürütme gelmeden bu komut iş başlatmaz. Yeni canlı runtime veya bağımsız principal otoritesi henüz doğrulanmamıştır.

`requireAcceptanceCoverage:true` seçeneği ile story requirement ID'lerinin `primaryRequirementIds` ve ek gate `requirementIds` içinde eşlenmesi zorunlu tutulabilir. Bu eşleme testin gerçek içerik kapsamına ilişkin kanıt olarak ayrıca review ister.

## 0.5.0-private geliştirme — Loop, repo context ve trace

`run-job` ayarında `pauseAfterPlanning:true` ile plan üretildikten sonra iş RUNNING/PAUSED olarak döner. Aynı job revision ve ayarlarla `resume:true` bir defa plan checkpoint'ten devam eder. Route, prompt, izin, test ayarı, artifact ve özet hash'i uyuşmalıdır. Daha sonraki aşamada kesinti olduğunda veya yan etki belirsizse eski UNKNOWN sınırı korunur. Resume claim otomatik silinmez. `loop-report` işlem ve checkpoint metadata'sını gösterir.

`allowTestFix:true` açık tercihiyle bir başarısız kesin test sonucu için en fazla bir ek test düzeltme model çağrısı yapılır. `maxOperations` 4–6 aralığında olabilir; review sayısı yine ikiyle sınırlıdır. `enableProgressGuard:true` değişmemiş repair artifact'ini durdurur. `maxRunSeconds` bütün run için sonraki aşamanın süre sınırını daraltır. `maxReportedTokens` rapor edilen input/output toplamı dolduğunda veya bilinmediğinde yeni model aşamasını durdurur. Runtime içindeki model çağrılarını gerçek zamanlı olarak sınırlama garantisi vermez. Eski 3/5 aşamalı yol varsayılan olarak kullanılabilir.

`repo-readiness <project-id>` tracked repo giriş belgeleri, manifest ve test dosyası sayımını, `repo-doc-check <project-id>` sınırlı Markdown relative link kontrolünü gösterir. `repo-context <job-id>` veya `run-job` JSON'da `repoContext:{"maxFiles":6,"maxBytes":32768}` ile belirlenen sayıda ilgili tracked dosyanın source hash/order/commit'ini kullanır. Hassas yol ve bilinen credential filtreleri uygulanır. Yalnız ilgili dosya adına göre lexical ranking uygulanır, genel semantik/symbol index açık kalır. Kaynaklar güvenilmeyen veri olarak context envelope'da taşınır.

Dashboard yürütme geçmişi tablosu runtime, durum/başarısızlık, prompt sürümü, context byte/bütçesi, raporlanan token, test gate durumu ve süre gösterir. İşlem/manifest ilişkisi JSON raporunda gelir; gerçek model kimliği, fiyat ve fatura gözlemlenmediyse bilinmiyor olarak kalır.

## 0.4.0-private geliştirme — Verification harness

`run-job` ve `manual-complete` mevcut `testCommand` ile çalışmayı sürdürür. `verificationGates` dizisi ek zorunlu test/lint/typecheck/security/architecture/smoke kapıları tanımlar. Her kapı `id`, `kind`, `command`, `environment` (`HOST_TRUSTED` veya `DOCKER_NETWORKLESS`), isteğe bağlı `requirementIds` ve Docker için tam `imageId` içerir. `testImageId` varsa ana test de aynı ağsız Docker profiliyle çalışır. Testler birlikte bir süre bütçesini kullanır; herhangi bir başarısız kapı review/kabul akışını durdurur. `verification-report <job-id>` artifact, komut/output hash'i, environment ve çıkış kodunu gösterir. Requirement ID referansı gerçek gereksinim kapsamı iddiası değildir; test içeriği ayrıca incelenmelidir.

Docker kapısı yalnız yerel sabit imaj, ağsız, read-only root/worktree, non-root, düşürülmüş capability ve no-new-privileges kullanır. Son durum ve artifact doğrulanmadan PASS oluşturulmaz. Docker erişilemiyorsa açık Docker kapısı bloklanır. `adapter-offline-cancel <run-id>` kayıtla eşleşen ağsız konteyneri, immutable Docker kimliğine göre sonlandırır ve terminal sonucu uzlaştırır. Yazmalı UNKNOWN otomatik tekrar edilmez. Canlı OpenCode/host subprocess için OS izolasyon konformansı açıktır; `requireVerifiedRuntimeIsolation: true` canlı pipeline'ı başlamadan durdurur. Mevcut açık izinli yerel rotalar korunur.

## 0.3.0-private — Prompt ve context sözleşmeleri

`prompt-contract <planning|implementation|review|fix>` sürümlü rol talimatını, çıktı tipini ve SHA-256 hash'ini gösterir. Normal `run-job` bu dört şablonu kullanır. Manuel paket aynı prompt sözleşmesini ve context manifestini ek alan olarak sunar. Önceki aşama çıktısı görev verisi alanında taşınır. Eski özel prompt akışları korunur ve `CUSTOM` olarak raporlanır.

`stage-context-report <iş-id>` eski işlemlerde boş manifest, yeni işlemlerde prompt ve render hash'i, context kaynak hash'leri, revision, worktree commit, artifact, güven işareti ve byte bütçesi döndürür. Ham context bu yeni tabloya yazılmaz. `contextByteBudget` (1024–131072) isteğe bağlıdır. `modelContextTokens` ve `reservedContextTokens` birlikte verilirse bütçe daha da daraltılır. UTF-8 byte tabanlı kaba tahmin gerçek model tokenizer'ı veya sağlayıcı limit kanıtı değildir. Zorunlu bağlam sığmazsa işlem durur; Vault referansı isteğe bağlı atlanabilir. Yaygın credential desenleri için sınırlı filtre vardır. Gerçek secret scanner ve tool/runtime güvenlik politikaları ayrıca gerekir.

## Uzman skill'leri ve çoklu platform akışı (0.2.0-private)

`codebears install-host-skills` tüm paketlenmiş CodeBears skill'lerini kullanıcı seviyesinde kurar; farklı yerel skill'leri üzerine yazmadan bildirir. PowerShell 5.1'de `codebears.cmd` kullanılabilir.

| Skill | İş |
|---|---|
| `codebears-init`, `codebears-status` | Profil/proje seçimi ve durum |
| `codebears-prd` | PRD ve iş kuralları |
| `codebears-ui-design` | UI/UX, mevcut tasarım sistemi, yerel prototip veya yetkili Figma/Stitch bağlantısı |
| `codebears-arch-design` | Teknik tasarım ve test yaklaşımı |
| `codebears-refine`, `codebears-stories`, `codebears-plan` | Refinement, dikey story ve uygulama planı |
| `codebears-run`, `codebears-handoff` | Canlı yürütme veya manuel platform devri |
| `codebears-review`, `codebears-accept`, `codebears-report` | Review, insan kararı ve raporlama |

Harici tasarım servisleri host'un sağladığı yetkili bağlantılarla kullanılır. Bağlantı yoksa UI skill'i yerel prototip üretebilir; kabul edilen tasarım yolu veya bağlantısı teknik tasarım ve story kriterlerine eklenir.
