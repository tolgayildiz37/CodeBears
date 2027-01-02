# Dört disiplin yol haritası — uygulama ve doğrulama

**Başlangıç:** 2027-01-01. Kullanıcı [ENG-01–10 planını](../../docs/product/FOUR-ENGINEERING-DISCIPLINES-RESEARCH-AND-PLAN.md) onayladı. Ürün geliştirme repository'si `12-repository`; Hyphocus üzerinde iş açılmadı.

CodeBears iş kayıtları için ayrı `codebears-framework-development` workspace oluşturuldu. `engineering-roadmap` feature revision 2, on farklı ENG story/job kaydı içeriyor. Uygulama bu sohbetin yerel kaynak değişiklikleri üzerinden yürütülüyor; bu kayıtlara sahte runtime/reviewer/insan kabulü eklenmedi. Ücretli model çağrısı izni verilmediği sürece canlı model pilotları bekliyor.

## 0.3 — Prompt ve Context

| Paket | Sonuç | Kanıt |
|---|---|---|
| ENG-01 | 83 onaylı ID için 0.2 baseline; 24 senaryolu deterministik eval planı | [Baseline CSV](../../docs/product/ENGINEERING-COMPETENCY-BASELINE-0.2.csv), [Eval suite](../../docs/product/ENGINEERING-EVAL-SUITE-v1.md). L = mevcut canlı yol kanıtı, P = sınırlı ürün kodu, F = fixture, D = tasarım. Mevcut kaynak ve ilgili testler listelenir; 83 ayrı canlı yetkinlik sertifikasyonu değildir. |
| ENG-02 | Dört rolün sürümlü prompt contract'ı, çıktı doğrulama, SHA-256 prompt/render, custom eski prompt uyumu | [prompt-contract](../../product/src/prompt-contract.mts), [test](../../product/test/engineering-contracts.test.mjs) |
| ENG-03 | Ortak otomatik/manuel context manifest, mandatory hash ve bütçe, kaynak hash'leri, sınırlı credential filtreleme, metadata journal, CLI rapor | [stage-context](../../product/src/stage-context.mts), [mixed workflow test](../../product/test/mixed-workflow.test.mjs) |

**Test ve paket kanıtı:** İlk 104 mevcut ürün testi geçti. 0.3 paketinde yeni 4 deterministik test dahil 108/108 tam ürün testi geçti. İlk paket smoke testi yeni komutun CLI allowlist'ine eklenmediğini gösterdi; allowlist düzeltildi, 5/5 hedef test (CLI dahil) geçti. Son paket boş cache ile ağsız kuruldu, `init` ve `prompt-contract review` çalıştı. Paket SHA-256 `ffadfe21023697d9af75a617debb785863eaf8300429d34915cdac6af10c6cb8f`. Konum: `codebears-framework-development/release-0.3-final/codebears-local-workstation-0.3.0-private.tgz`.

**Açık kanıt:** Byte tabanlı context tahmini gerçek tokenizer değildir. Kaynak credential filtresi genel secret scanner değildir. Canlı baseline/holdout karşılaştırması, model-spesifik token bütçesi doğrulaması ve bağımsız review/pilot bekliyor. 0.3 özel sürüm adayıdır. Kurulu global CLI ve skill'lere değişiklik yapılmadı.

## 0.4 — Harness ve Verification

- ENG-04: mevcut ağsız container izolasyonu korunarak explicit immutable container kimliğiyle cancellation/reconcile, ağsız ve read-only test kapısı geliştiriliyor. Canlı OpenCode host izolasyonu doğrulama açığı devam ediyor. Strict isolation talep edildiğinde canlı pipeline fail closed durur.
- ENG-05: ana test + ilave zorunlu gate manifest, artifact ve komut/output hash, manuel/otomatik yürütme, ilgili testler ve Unicode regression grader eklendi. Gerçek Docker gate testi başarıyla geçti.

**Doğrulama:** 112/112 ürün testi, 7/7 gerçek Docker entegrasyon testi (yerel sabit checkout, fixture adapter ve platform probe imajları), read-only worktree ve ağsız Node testi, çocuk süreçli Docker container cancellation ve unchanged artifact reconciliation geçti. Docker daemon erişimi kullanıcı açtıktan sonra ayrı yetkili komutla sağlandı. Fixture CLI model üretimi gerçek model çağrısı değildir; offline gerçek CLI yetenek/skill probe testleri ağsızdır. Önceki gerçek canlı model pilotu 0.2 kanıtıdır.

0.4.0-private paket `codebears-framework-development/release-0.4/codebears-local-workstation-0.4.0-private.tgz`, SHA-256 `11423681d5667e49361321dc9bca802655435330be84b570db352e01e508d57e`. Boş cache ile ağsız kurulum, `init`, proje/iş kaydı ve `verification-report` CLI smoke geçti. Canlı OpenCode/host agent için OS-level isolation ve yetkili network egress kanıtı açık; bu nedenle ENG-04'ün tam konformansı kapatılmadı. 0.4 doğrulanmış yerel adaydır.

## 0.5 — Loop, repo context ve observability

- ENG-06: revision, artifact, config hash, plan summary hash ve tekil resume claim ile planning checkpoint pause/resume. Bir açık test düzeltme hakkı, en fazla iki review, no-progress ve toplam süre/raporlanan token bütçesi. Belirsiz yazma sonucunda retry engeli korunur. Daha sonraki aşamalarda güvenli durable checkpoint/resume kapsamı henüz sağlanmamıştır.
- ENG-07: tracked repo path readiness, lexical ranking, kaynak hash/commit, credential ve yol filtresi, sınırlı doc link kontrolü. Semantik/symbol index ve büyük repo retrieval kalite benchmark'ı açıktır.
- ENG-08: dashboard execution trace, context/token/verification, stage duration, requested model ve UNKNOWN gerçek model bilgisi; CLI loop report. Tool-level tam trace ve gerçek app gözlemlenebilirliği açıktır.

**Doğrulama:** 117/117 tam ürün testi, final token bütçesi kabul engeli dahil son 4/4 hedefli test. 0.5.0-private paket `codebears-framework-development/release-0.5/codebears-local-workstation-0.5.0-private.tgz` SHA-256 `9faaf28382003ee66faf0fe261ca5dd278231e7751dafabac457dfef68203942`; boş cache ile çevrimdışı kurulum ve `init`, `loop-report`, `repo-readiness` smoke geçti.

## 0.6 — Learning ve Capability expansions

- ENG-09: kabul edilmiş işteki doğrulanmış review bulgusu, final artifact, regression gate ve operatörün root cause/çözüm beyanı ile Vault adayı; dedup, existing Vault review/expiry/revoke korunur. Paired train/holdout kaydı ve baseline/candidate karşılaştırması, regresyon/iyileşme ölçümü. Fixture/user-reported deneyden otomatik prompt terfisi yapılmaz.
- ENG-10: HTTPS MCP policy, stage/tool allowlist, explicit permission, JSON transport ve destekli schema alt kümesi, response budget, read-only hint, untrusted output. Story wave planner güncel story, declared paths, bağımlılık ve toplam bütçeyi kontrol eder. Yeni gerçek runtime, canlı paralel wave runner, gerçek dış MCP servis konformansı ve bağımsız reviewer principal otoritesi açıktır.
- ENG-05 ek: `requireAcceptanceCoverage` ile story requirement ID'leri ana/ek kapılara deklaratif eşleştirilebilir. Kapılar artifact ile bağlıdır. Gerçek test içerik kapsamı review ve bağımsız grader'a bağlıdır.
- Dört host skill paket içeriği prompt, context, verification, loop, learning ve report kullanımına göre genişletildi.

**Son doğrulama:** 121/121 tam ürün testi, 7/7 Docker gerçek entegrasyon testi (ağsız fixture ve CLI probe; ücretli model yok). 0.6.0-private paket `codebears-framework-development/release-0.6/codebears-local-workstation-0.6.0-private.tgz` SHA-256 `a65f3aeaf71de47816d3b8469e8c0a3c472b1554be31b4ca9434c249884a13d0`. Boş cache, ağsız temiz kurulum ve `init`, `experiment-report`, `mcp-preview`, `capabilities` smoke geçti. `mcp-preview` network çağrısı yapmadı. MCP protocol testleri mock transport kullanır.

**Yerel yükseltme:** Bu paket kullanıcının mevcut npm CLI kurulumuna ağsız yüklendi; `codebears.cmd help` 0.6.0-private sürümünü ve `prompt-contract test-fix` yeni rolü gösterdi. Mevcut 0.2 ile byte-exact eşleşen `codebears-run`, `codebears-plan`, `codebears-report`, `codebears-handoff` dört skill dosyası `codebears-framework-development/skill-backups-0.2` altında yedeklendi ve güncel paketle eşleştirildi. `install-host-skills` 14/14 EXISTING döndürdü. Geliştirme profili kayıtlarının 10'u DRAFT durumunda, ayrı CodeBears runtime veya kullanıcı kabulü iddiası yoktur.

## Paket bazında kapanış değerlendirmesi

| Paket | Yerel teslim | Açık doğrulama veya yetenek |
|---|---|---|
| ENG-01 | Baseline CSV ve 24 senaryo | Aynı model/runtime ile tekrarlı gerçek karşılaştırmalı trial |
| ENG-02 | Sürümlü prompt ve review schema, hash journal | Live cross-model prompt adherence karşılaştırması |
| ENG-03 | Context manifest, seçici bağlam/bütçe, sınırlı secret filtre | Gerçek tokenizer ve compaction fidelity, geniş secret scan |
| ENG-04 | Networkless Docker gate, cancellation/reconcile, strict live fail-closed | Canlı runtime process-tree ve egress izolasyon konformansı |
| ENG-05 | Mandatory gate manifest, requirement mapping, Unicode grader | Repo başına bağımsız acceptance test kapsamı ve UI/runtime smoke profile |
| ENG-06 | Planning checkpoint/claim, bounded fixes, token/time, stagnation | Sonraki aşama checkpoint'leri, host yazma UNKNOWN güvenli recovery |
| ENG-07 | Tracked repo readiness, bounded lexical retrieval, doc links | Semantik/symbol index ve retrieval precision/recall ölçümü |
| ENG-08 | CLI ve dashboard stage trace, context/gate/usage | Tool-level trace, gerçek app telemetry ve sağlayıcı model/fatura kimliği |
| ENG-09 | Review/regression bağlı aday ders, paired holdout experiment | Gerçek prompt/context tuning trials, holdout rollout ve ölçülmüş etki |
| ENG-10 | Explicit MCP JSON transport, wave plan ve budget | Gerçek yetkili MCP server, ek canlı adapter, paralel yürütme ve güçlü identity gerektiğinde |

Yerel teslimlerin tamamı yeni model pilotu olmadan doğrulandı. Katalog ve mevcut koruma davranışları saklandı. 0.6.0-private şirket içi adaydır; tam yetkinlik sertifikasyonu veya tüm P2 yeteneklerinin tamamlandığı anlamına gelmez. Önerilen bir sonraki adım, ayrı kullanıcı onaylı bir sentetik Codex → ücretsiz OpenCode → Codex pilotu, aynı test artifact ve bütçeyle ölçüm, ardından gerekli sayıda tekrarlı trial'dır.

## 0.7 — Gerçek pilot geri bildirimi ve ileri yerel iyileştirmeler

Kullanıcı üç model işlemini onayladı. [0.6 gerçek karma pilot karşılaştırması](ENGINEERING-0.6-LIVE-PILOT.md) 8/8 uygulama testi, PASS review ve 12/12 bağımsız davranış örneği ile AWAITING_HUMAN durumunu kaydetti. Baseline 0.2 aynı örneklerde 7/12, review FAIL. Toplam raporlanan token %9,70 azaldı. Her iki OpenCode implementation yedi kez kapalı bash aracını denedi; 0.7 için bu gerçek gözlem düzeltme girdisi oldu.

- ENG-02/08: runtime capability prompt rehberliği ve hash'i, tool event kategori/başarısızlık sayıları (ham komut/argüman yok), dashboard bağlantısı. Bu gelişmenin canlı tekrarlı shell denemeleri üzerindeki etkisi henüz model pilotuyla ölçülmedi.
- ENG-03/07: context manifest v2, opsiyonel referansları bütçe ve credential filtresine göre tek tek seçme. Repo lexical/symbol retrieval için 120 dosya/512 KiB tarama sınırı, seçilen kaynak hash'leri, hardlink/symlink ve dosya boyutu kontrolleri, bağımsız symbol fixture. Gerçek semantik embedding ve geniş veri seti retrieval precision/recall açık.
- ENG-06: ilk başarılı verification sonrası review öncesi artifact, test manifest ve config bağlı checkpoint. Planning ve verification checkpoint resume claim ayrı; aynı aşama/başarılı test tekrar edilmez, stale/unknown durum bloklanır. Gerçek live host process-tree recovery ve review sonrası ileri checkpoint açık.
- İlk 0.7 tam regresyonunda 125/126 geçti; OpenCode tool event yokluğunda eski `failedToolCalls:null` sözleşmesi korunmadığı için bir test başarısızdı. Davranış düzeltilip final suite 126/126, Docker 7/7 geçti. Bu ilk başarısızlık bir model sonucu değildir.

0.7.0-private paket `codebears-framework-development/release-0.7/codebears-local-workstation-0.7.0-private.tgz`, SHA-256 `f6ae4d1519c0cfb992f25aaad9328abb13aee285ab7cff09be14d8a17f34b80e`. Boş cache ile temiz ağsız kurulum ve `init`, proje/iş kaydı, yeni `loop-report` alanları smoke geçti.

Paket kullanıcı seviyesindeki npm CLI'a çevrimdışı yüklendi, `codebears.cmd help` 0.7.0-private gösterdi. Önceki 0.6 private paketle birebir eşleşen run ve report skill'leri `codebears-framework-development/skill-backups-0.6` altında yedeklendi; 14/14 skill paketle eşleşti. 0.7 CLI ile pilotun AWAITING_HUMAN revision 3 geçmiş kaydı yeniden okundu.

Canlı model bütçesi üç işlemle tüketildi; yeni model çalışması başlatılmadı. 0.6 pilotu insan kabulü için hazır, kullanıcı sonucu ayrıca onaylamalıdır.

## 0.8–0.12 — kalan geliştirmeler

0.6 gerçek karma pilotu kullanıcı tarafından kabul edildi. İş `307a2da4-e8f0-4bdb-983d-c44d64cabfd8`, ACCEPTED revision 4, LOCAL_OPERATOR. 0.2 karşılaştırması 7/12 → 12/12 bağımsız örnek, FAIL → PASS, 228.323 → 206.182 raporlanan token.

| Sürüm | Tamamlanan geliştirme ve kanıt | Paket SHA-256 |
|---|---|---|
| 0.8 | [Docker izolasyonu ve güvenli recovery](ENGINEERING-0.8-ISOLATION.md), 126/126 ürün, 10/10 Docker. Gerçek OpenCode isteği sağlayıcıya ulaştı, ücretsiz kota engeliyle durdu. | `b782d5601bce17d889402330e8c0a3c472b1554be31b4ca9434c249884a13d0` |
| 0.9 | [Yerel semantik retrieval](ENGINEERING-0.9-SEMANTIC.md), 127/127 ürün, 2/2 gerçek yerel inference/cache, örnek sorguda lexical 0/2 → semantik 2/2. | `f84b06ccb21419227dfab4ec3305ef23a51e45a617590c3bd80c5d75f698418f` |
| 0.10 | Paralel bağımsız story runner, ayrı Git worktree, bütçe, yazma kapsamı ve Docker profil; iki eşzamanlı gerçek Docker fixture işi AWAITING_HUMAN. 128/128 ürün, 11/11 Docker, temiz ağsız kurulum. | `d6b353898fb6369ce9e4395f47f75b14ce3ef1a4e61ab631574aa4f0d12e010b` |
| 0.11 | HTTPS Streamable HTTP JSON/SSE, MCP version negotiation/pagination, read-only policy, revision ve stage bağlı reference, context bütçesi ve hash. Resmi Microsoft Learn MCP araması başarılı, 48.598 byte bağlamda 1 referans seçildi; CLI temiz ağsız kurulum ve kayıtlı referans okuma geçti. 5/5 hedef test. | `d9cfae3cc726e1dea7a5b3189e919d7611ad1a1819c6f0d6885d009a93cb041b` |
| 0.12 | İsteğe bağlı iki farklı Ed25519 key ve principal ile artifact/test/review hash'lerini imzalayan policy, insan kabulünde imza kontrolü. Aynı key ve yanlış imza reddi; iki doğru imzayla explicit kabul fixture testi geçti. | `a00eebe3f4e1f7279a45dd17536d99f9d1f7ad22488548cbe56b8543af198af3` |

MCP kanıtı `codebears-framework-development/mcp-conformance`: job `6a83de8b-0067-43a1-baa6-fe4d9c98fb02`, ref `749c7a80-9909-47ca-a9ef-50d09e9a3928`, protocol `2025-11-25`, `microsoft_docs_search`, public Azure query, result hash `32b06c06e2bbd45d9a54db18cf29c2444a9ed84162ed1d4e8c0b8fd382c90f83`, read-only hint true. [Microsoft Learn MCP](https://learn.microsoft.com/en-us/training/support/mcp), [developer reference](https://learn.microsoft.com/en-us/training/support/mcp-developer-reference).

Ürün ve Docker test logları `codebears-framework-development/final-product-tests.log` ve `final-docker-tests.log`. Gerçek başarılı izole ve paralel model pilotu sağlayıcı kotası ve container'a özel credential yokluğu nedeniyle açık. Yerel key attestation kurumsal kimlik otoritesi anlamına gelmez. Mevcut host rotaları, manuel akış, kullanıcı kararı ve eski yerel review davranışı korunmuştur.

**Son doğrulama ve kurulum:** 0.12.0-private 129/129 ürün testi, 11/11 Docker entegrasyon testi, boş cache ile çevrimdışı temiz kurulum ve CLI capability smoke başarılı. Yerel global CLI 0.12.0-private sürümüne yükseltildi. Dört eski ve byte-exact eşleşen skill yedeklendi (`skill-backups-0.7`) ve güncellendi. 14/14 paket skill dosyası mevcut. Paket `codebears-framework-development/release-0.12/codebears-local-workstation-0.12.0-private.tgz`. Kamuya yayın yapılmadı. Kullanıcı isteğiyle çalışmalar burada sonlandırıldı.
