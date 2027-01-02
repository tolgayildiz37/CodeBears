# Ayrıntılı kullanım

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

### Manuel karma platform işi

Seçili profile `set-route planning codex`, `set-route implementation opencode` ve `set-route review codex` uygulayın. Aynı Job için önce geçerli planı ve `manual-record <job> <revision> planning codex <summary-file>` kaydını oluşturun. Worktree hazırlayıp checkout yaptıktan sonra `manual-packet <job> implementation` içeriğiyle OpenCode'u manuel açın. Gerçek uygulama özetini `manual-record ... implementation opencode ...` ile kaydedin. `manual-packet ... review` güncel artifact hash'ini de döndürür. Ayrı reviewer oturumunda inceleyip `manual-record ... review codex ...` ve `manual-review-record <job> <revision> <review.json>` ile gerçek raporu kaydedin. Rapor `producer: "opencode:<session>"`, `reviewer: "codex:<session>"` gibi bildirilen oturum referanslarını, artifact hash'i, tur ve sonucu içermelidir.

`manual-complete <job> <revision> <test.json>` için `{"allowLocalTests":true,"testCommand":["C:/Program Files/nodejs/node.exe","--test"],"timeoutSeconds":180}` örneğinde olduğu gibi açık yerel test izni ve güvenilir gerçek komut gerekir. Güncel PASS review ve başarılı gerçek test varsa AWAITING_HUMAN oluşur. Kullanıcı onayından sonra `job-accept` çağrılır. Manuel review kaynağı USER_REPORTED olarak kalır; artifact ve test doğrudan gözlenir.

### Otomatik karma platform işi

`run-job` seçili aşama route'larını ortak canlı pipeline üzerinden yürütür. Codex için mevcut `executable` alanı korunur; herhangi bir OpenCode route'u için `openCodeExecutable` (mutlak binary yolu) ve `openCodeModel` (açık `provider/model` ID) eklenir. Örneğin `opencode/nemotron-3.5-lightning-free` mevcut katalogda listelenen ücretsiz bir model kimliğidir; erişim ve ücret koşulları her görevden önce doğrulanmalıdır. OpenCode 2.x `run --standalone --format json --model` yolu kullanılır, tool izinleri daraltılır ve shell kapalıdır; testleri CodeBears çalıştırır. OpenCode izinleri işletim sistemi sandbox'ı değildir. Açık ağ, ücret, worktree yazma ve lokal test onayları gereklidir. Başarısız/kota/UNKNOWN durumunda akış durur; başka modele veya sağlayıcıya otomatik geçiş yapılmaz. Yerel runtime/model seçimi, token verileri, test ve reviewer evidence aynı işte kaydedilir.

### Güncel yerel MVP akışı

İlk yapılandırma için bir profil seçin (`--scope workspace --path <profil>` veya `--scope user`), `init` ile başlatın ve Git projesini `add-project` ile kaydedin. İlk canlı Codex yürütümü için `set-route planning codex`, `set-route implementation codex`, `set-route review codex` komutlarını seçili profilde bir kez çalıştırın. Var olan OpenCode veya manuel route'lar kendiliğinden değiştirilmez.

#### PRD, teknik tasarım ve dikey story

Mevcut CodeBears host skill'i veya bir AI sohbeti `feature-packet` çıktısına göre belgeleri hazırlar; iş kuralları ve teknik seçimler kullanıcı tarafından gözden geçirildikten sonra açık kayıt komutuyla sürümlenir.

```powershell
codebears --home ./workspace feature-packet <project-id> favorites prd "Kullanıcı favori ürünlerini yönetebilsin"
codebears --home ./workspace prd-save <project-id> favorites 0 prd.json
codebears --home ./workspace feature-packet <project-id> favorites design
codebears --home ./workspace design-save <project-id> favorites 1 design.json
codebears --home ./workspace feature-packet <project-id> favorites stories
codebears --home ./workspace stories-create <project-id> favorites 2 stories.json
```

PRD formatı `title`, `goal`, `businessRules` ve `requirements` (son ikisi benzersiz `id` ve `text` nesneleri) içerir. Teknik tasarım `summary`, `implementationNotes`, `testStrategy` alanlarını içerir. Story dosyası `id`, `title`, `userValue`, `scope`, `requirementIds` ve `acceptanceCriteria` içeren bir dizidir. `feature-packet` her aşama için örnek çıktı biçimini verir. `feature-show` ve `features` kayıtları, `story <iş-id>` işin dayandığı PRD ve teknik tasarımı gösterir. PRD/tasarım değiştiğinde eski story geçmişte okunabilir; yeni yürütme/kabul için yeni güncel story oluşturulur. Bağımsız eski iş kayıtları çalışmaya devam eder.

#### Bir story'yi yürütme

`prepare-worktree <iş-id>` ardından güvenilir yerel repository için açık `checkout-local <iş-id>` komutu kullanılabilir. Yerel Git checkout sandbox değildir; mevcut Docker checkout komutu ayrıca kullanılabilir. Geliştirme için `run-job <iş-id> <revision> <ayar.json>` ayarlı Codex route'larını ve Planner/Developer/Reviewer prompt'larını kullanır. Ayar dosyasında `executable`, `allowNetwork:true`, `allowPaid:true`, `allowWrite:true`, `allowLocalTests:true`, `maxOperations:5`, `timeoutSeconds:180` ve mutlak executable ile `testCommand` dizisi bulunmalıdır. Gerçek ücret/ağ/yazma/test izni verilmeden bu ayarlar kullanılmaz. Kullanıcı onayladıktan sonra `job-accept` veya `job-reject` ve dönen güncel revision kullanılır. İş `NEEDS_ATTENTION` durumunda durursa worktree ve süreç durumu kullanıcı denetiminde incelenir; otomatik tekrar, merge veya push yapılmaz.

Onaylı kapsam için [PRD bölüm 31](../docs/product/PRD.md) ve [roadmap](../docs/product/CODEBEARS-IMPLEMENTATION-ROADMAP.md) geçerlidir. `codex-live-pipeline <iş-id> <revision> <ayar.json>` yapılandırılmış review sonucunu doğrudan kaydeder. İsteğe bağlı `allowLocalTests: true` ve `testCommand: ["C:/Program Files/nodejs/node.exe", "--test"]` alanları, kullanıcı tarafından seçilen gerçek test komutunu worktree'de yerel işletim sistemi hesabıyla, shell kullanmadan çalıştırır. Test komutu ve proje kodu yerel operatör tarafından güvenilir seçilmelidir; bu çalışma Codex sandbox'ı içinde değildir. Test çıkış kodu ve çıktı güncel artifact ile kaydedilir. Test veya artifact belirsizse akış durur; test komutu verilmezse yalnız review sonucu kaydedilir.

İlk review başarısızlığında `maxOperations: 5` ve `prompts.fix` ile bir düzeltme ve ikinci review çalıştırılabilir. Her development/fix sonrası test tekrar çalışır. Başarılı test ile güncel ayrı oturum review'ı birlikte bulunduğunda iş `AWAITING_HUMAN` olur. `job-accept <iş-id> <yeni-revision>` yerel operatörün açık kabul komutudur; değişmiş artifact, başarısız test/review veya eski revision reddedilir. Kurumsal principal doğrulaması iddia edilmez. Bu komut merge, push veya deploy yapmaz.

Yerel, private npm paket adayı. Node.js 24+ ve Git gerektirir. TypeScript kaynakları `npm run build` ile derlenir ve `node:sqlite` kullanır. Proje kaydı, DRAFT işi ve spec, revision kontrollü değişiklikler, manuel aşama devri, yönlendirme, bağlı worktree checkout, kullanım verisi kaydı ve yerel dashboard sunar. Yönlendirme gerçek agent yetkisi veya çalıştırma sağlamaz. Gerçek bağımsız review, ajan yürütümü, gerçek policy enforcement ve sürekli OpenTelemetry henüz tamamlanmadı.

```powershell
npm test
node dist/cli.mjs --home ./workspace init
node dist/cli.mjs --home ./workspace config
node dist/cli.mjs --home ./workspace set-route implementation opencode
node dist/cli.mjs --home ./workspace add-project C:/Projects/Example
node dist/cli.mjs --home ./workspace dashboard
```

Paket adı yer tutucudur, npm yayını veya global kurulum yapılmadı. TypeScript `strict` denetimi etkindir. 12 tamamlanmış değildir.

### Kullanıcı ve workspace kurulumu

```powershell
codebears init --scope user
codebears init --scope workspace --path "C:\Users\Tolga\Desktop\CodeBears Workstation"
codebears --scope user config
codebears --scope workspace --path "C:\Users\Tolga\Desktop\CodeBears Workstation" set-route implementation opencode
```

User kapsamının veri kökü kullanıcının `.codebears` dizinidir; workspace kapsamının kökü seçilen dizindir. Her kapsam kendi `profile.json`, `config.json` ve SQLite verisini tutar. Workspace ayarları kullanıcı profilinden otomatik miras alınmaz; bu sürümde kapsamlar bağımsızdır. `--scope workspace --path` her komutta açıkça seçilir. Daha önce kullanılan `--home <dizin>` ayrı, geriye uyumlu veri kökü olarak çalışır ve `--scope` ile birlikte kullanılamaz. Tekrar `init` ayarları değiştirmez; başka kapsamın profil dizini veya geçersiz konfigürasyon reddedilir. npm paketinin kurulumu veri profilinden ayrıdır; `init` hedef projelere dosya yerleştirmez.

`capabilities` bu CodeBears sürümünde hangi platformların rotalanabildiğini, manuel devir ve sürüm kontrolünün nerede bulunduğunu gösterir. `contractVersion` bu listenin biçiminin sürümüdür. Liste yerel CLI kurulumunu, hesap erişimini veya gerçek platform uyumluluğunu kontrol etmez; otomatik yürütme ve gerçek bağımsız review henüz kullanılabilir gösterilmez.

`install-host-skill` komutu paketlenmiş CodeBears skill'ini kullanıcıya ait `~/.agents/skills/codebears/SKILL.md` konumuna kurar. Codex ve OpenCode'un belgeli kullanıcı seviyesi skill keşif yoludur; yeni host oturumunda görünmesi ayrıca doğrulanmalıdır. Mevcut farklı skill üzerine yazılmaz. Bu skill mevcut CLI ve manuel devir akışına yol gösterir; başka bir platformu otomatik çalıştırmaz. Kurulum açık komutla yapılır, paket yüklemek tek başına host dosyalarını değiştirmez.

### Yapılandırma sürümü ve geçiş

Güncel `config.json` biçimi sürüm 2'dir. `codebears --home <dizin> migrate-config`, mevcut sürüm 1 dosyasını doğrular, tam içeriğini aynı dizinde `config.v1-<id>.backup.json` dosyasına yedekler ve sürüm 2'ye geçirir. Ayarlar ve bilinmeyen ek alanlar korunur. `config` okuması eski biçimi bellekte güncel biçime dönüştürür fakat dosyayı değiştirmez; `set-route` gibi açık bir güncelleme eski dosyayı yedekleyerek geçirir. Yeni dizinde config dosyası yoksa geçiş dosya oluşturmaz. Bozuk, uyumsuz veya gelecekteki sürümler reddedilir.

CodeBears yazma işlemleri `config.lock` ile birbirini dışlar. İşlem beklenmedik biçimde kesilirse kilit kalabilir; başka CodeBears yapılandırma işlemi çalışmadığı doğrulandıktan sonra kullanıcı bu kilit dosyasını kaldırabilir. Kilit harici editörlerin aynı dosyaya yazmasını engellemez. Yedekleri ayar dosyasıyla aynı hassasiyette koruyun.

İsteğe bağlı usage import biçimi: `{ "id":"benzersiz-olay", "jobId":"iş-id", "provider":"openai", "usage":{"input_tokens":1000,"output_tokens":100,"input_tokens_details":{"cached_tokens":400}} }`. Kullanıcıdan gelen veri doğrulanmış fatura veya sağlayıcı kanıtı değildir. CLI `import-usage dosya.json` ile okur; kayıt kimliği tekrar kullanılamaz.

### 12.5 kullanım kaydı ve OpenTelemetry

`adapter-import-usage <iş-id> <planning|implementation|review> <codex|opencode> <çıktı.jsonl>` kullanıcı tarafından sağlanan terminal süreç çıktısındaki usage alanlarını yerel deftere ve yerel OTel tanısına aktarır. Tek platform oturumu, geçerli terminal olay ve bilinen kullanım alanı gerekir. Aynı dosya içeriğinin SHA-256 kimliği tekrar kaydı engeller; içerik değişirse aynı çağrının yeniden sayılmadığı garanti edilmez. Kaynak `USER_IMPORTED`, model ve sağlayıcı `UNKNOWN` olarak tutulur; dosya işlem kökenini, faturayı, inceleme kimliğini veya kabulü kanıtlamaz. Prompt ve süreç çıktısı usage kaydına yazılmaz. Bu komut model çalıştırmaz.

### Deneysel canlı Codex pilotu

Windows'ta `codex-live-pipeline <iş-id> <revision> <ayar.json>`, kayıtlı ve checkout edilmiş worktree üzerinde Codex'i MXC ile planning, implementation ve review için sırasıyla başlatır. JSON alanları: `executable` (yerel Codex exe'nin mutlak yolu), `allowNetwork:true`, `allowPaid:true`, `allowWrite:true`, `maxOperations:3`, `timeoutSeconds` (10–180) ve `prompts` içinde `planning`, `implementation`, `review`. Bu açık çağrı ağ erişimine ve ücret oluşmasına izin verir; harcama tutarı sınırlanmaz veya doğrulanmaz. İlk çağrıda temiz worktree gerekir. Implementation yazabilir; diğer iki aşama salt okunur sandbox ister. Plan sonraki aşamaya güvenilmeyen veri olarak aktarılır. Süreç belirsizse iş defteri sonraki çağrıları engeller; otomatik tekrar veya belirsizlik kurtarması yoktur.

`codex-live-run <iş-id> <revision> <ayar.json>` tek aşamayı çalıştırır; aynı yetki alanları yanında `stage` ve `prompt` ister. `codex-live-compare` farklı yerel işlemleri, platformun bildirdiği farklı oturumları ve güncel worktree snapshot'ını karşılaştırır. `codex-live-review <iş-id> <revision> <çıktı.jsonl>` review sürecinin aynen kaydedilen hash'i ile eşleşen yapılandırılmış son yanıtı (`{"result":"PASS","findings":[]}`) kaydeder; bulguların her biri `severity` ve `summary` içerir. Kimlik otoritesi yapılandırılmadığından kapı BLOCKED kalır. Sağlanan exe'nin kökeni veya süreç çıktısının kimliği doğrulanmaz; farklı oturumlar bağımsız yetkili principal kanıtı değildir. İş durumu ACCEPTED yapılmaz. `COMPLETED_UNVERIFIED` yalnız terminal süreç çıktısıdır; görev veya test başarısı demek değildir.

Windows'ta `codex-live-executable-audit <mutlak-exe-yolu>` dosyanın Authenticode durumunu, imzalayan sertifika parmak izini ve SHA-256 değerini gözlemler. İsteğe bağlı olarak canlı çağrı JSON'una birlikte `expectedExecutableSha256` ve `expectedSignerThumbprint` verilirse süreç öncesinde ve sonrasında geçerli imza ve aynı değerler aranır, gözlem deftere yazılır. Bu değerler güvenilir bir kaynaktan ayrıca seçilmelidir; yalnız mevcut dosyadan okumak yayıncının yetkilendirildiğini kanıtlamaz. İki dosya gözlemi, aradaki zamanda çalışan süreç görüntüsünün kimliğini, oturum kökenini veya bağımsız agent principal'ını doğrulamaz; imza kontrolü olmayan önceki davranış varsayılan olarak korunur.

`codex-live-reconcile <işlem-id>` yalnız planning/review için ebeveynin başarılı terminal sonucu gözlemleyip yerel makbuzu yazdığı fakat işlem kaydını henüz tamamlamadığı dar kesinti aralığını uzlaştırır. Makbuz, iş revision'ı ve güncel worktree digest'i eşleşmelidir. Tam çıktı saklanmadığından bu komut çıktıyı geri getirmez. Yerel veritabanı güvenilir kabul edilir; bu kayıt aynı kullanıcı veya veritabanını değiştirebilen bir saldırgana karşı korumalı kanıt değildir. Makbuzsuz eski işlemler, yazmalı implementation, süreç ağacı sonlanması kanıtlanamayan timeout ve değişmiş artifact UNKNOWN kalır; otomatik tekrar yoktur. Bu deneysel yol güvenilir kimlik broker'ı, tam kesinti kurtarma, insan kararı veya MVP kabulünün yerini almaz.

`usage-record <dosya.json>` yeni ayrıntılı yerel deftere kullanıcı verisi veya fixture yazar. Örnek: `{"id":"event-1","jobId":"iş-id","granularity":"per_model_call","sessionId":"session-1","turnId":"turn-1","requestId":"request-1","provider":"openai","model":"model-name","stage":"review","source":"FIXTURE","usage":{"input_tokens":1000,"output_tokens":100,"input_tokens_details":{"cached_tokens":400}}}`. `source` yalnız `USER_IMPORTED` veya `FIXTURE` olabilir. Ölçekler `job_total`, `session_total`, `turn_total`, `per_model_call`, `unknown`; oturum/tur/çağrı kimlikleri ilgili ölçekte gereklidir. Aynı kimlikte aynı veri tekrarı kaydedilmez; düzeltme için `expectedRevision` gerekir ve geçmiş korunur.

`usage-report [iş-id]` aynı hiyerarşide iş toplamını oturumlara, oturum toplamını turlara, tur toplamını çağrılara tercih eder; üst ve alt toplam birlikte toplanmaz. Üst toplamın tüm çocukları kapsadığı kullanıcı verisinin varsayımıdır ve bağımsız doğrulanmaz. Eksik ölçüm `null`, kapsam ve bilinen kısmi toplam ayrıca gösterilir; `unknown` granularity toplamdan çıkarılır.

`dashboard` yeni kullanım defterini ve açıkça fixture olarak etiketlenen değerlendirme kayıtlarını yerel raporda gösterir. Proje, iş, sağlayıcı, model, aşama, kaynak ve UTC kayıt tarihleri filtrelenebilir; günlük/aşama grafikleri, cache kapsamı, fixture değerlendirmesi, tablo, hareket azaltma ve filtreli JSON/token CSV indirmesi bulunur. Aşama/model/sağlayıcı/kaynak filtresi, çağrı düzeyine ayrıştırılamayan üst toplamları hariç tutar ve sayısını bildirir. Fiyat, süre ve gerçek model sonucu bilinmiyorsa rapor bunu tahmin etmez. Eski `import-usage` defteri yeni dashboard toplamına dahil değildir; önceki `/api/usage` endpoint'i mevcut kalır.

`otel-sample <id>` gerçek OpenTelemetry SDK ile yalnız bellekte job → stage → usage span'leri ve model çağrısı seviyesinde `gen_ai.client.token.usage` histogramı üretir. `usage-record` CLI yeni veya güncellenen kayıt için bu tanı örneğini SQLite'a kaydetmeyi dener; hata olursa usage kaydı korunur ve `telemetry.status=UNAVAILABLE` döner. `otel-capture <id>` aynı örneği revision başına bir kez tekrar denenebilir şekilde saklar; `otel-history <id>` geçmiş örnekleri okur. Bu açıkça çağrılan tanıdır; otomatik sürekli telemetri, canlı adapter enstrümantasyonu veya harici OTLP gönderimi değildir. Prompt, yanıt ve tool içeriği eklenmez. `usage-price <id> <fiyat.json>` yalnız kullanıcı tarafından verilen eşleşen model/provider, geçerlilik aralığı, para birimi ve tam input/cache/output ayrımı ile API token maliyet tahmini üretir; fatura veya abonelik ücreti değildir. Eksik değerler UNKNOWN kalır.

Taslak spec JSON örneği: `{"scope":"Sentetik projede yalnız toplama işlevi", "acceptanceCriteria":["Tüm ilgili testler geçer"]}`. Bir iş için `set-spec <iş-id> <revision> <dosya.json>` kullanılır. Spec yazmak işi READY veya yürütülebilir yapmaz.

`map-project <proje-id>` kayıtlı Git kökü ve ortak metadata kimliğini kontrol eder; dosya adları, HEAD, branch, dirty durumu ve durum/harita hash'lerini salt okunur döndürür. Dosya içeriklerini okumaz, `.env`, anahtar dosyaları, ignored dosyalar ve proje dışına çıkan yolları atlar. Hash'ler dosya içerik hash'i değildir; aynı dosyadaki farklı içerik değişiklikleri aynı Git durumuna sahip olabilir. Harita tam kod analizi veya güvenlik izolasyonu değildir.

`handoff <iş-id>` kapsamı ve kabul kriterleri kaydedilmiş bir DRAFT iş için proje haritasını, rotaları ve içerik hash'ini üretir. Çıktı veri aktarımıdır; platformu başlatmaz ve yetki sağlamaz.

`set-plan <iş-id> <revision> <plan.json>` taslak spec için `{"steps":["Uygula","Test et"]}` biçiminde plan kaydeder; `plan <iş-id>` planı ve `job-history <iş-id>` revizyon olayları ile kayıtlı spec/plan anlık görüntülerini gösterir. Eski revision reddedilir; spec güncellenince mevcut plan geçersizleşir ama geçmiş korunur. Geçmiş özelliğinden önce kaydedilen ve artık mevcut olmayan eski sürümler geri oluşturulamaz. `transition-check <iş-id> <revision> <hedef>` onaylı durum makinesindeki guard'ları gösterir; revision ve tanımlı spec kapsamını kontrol eder; güvenilir otorite bağlanmadığından bilinmeyen guard'lar BLOCKED kalır ve durum değişmez.

`fixture-workflow-start <iş-id> <iş-revision>` test için ayrı bir durum makinesi oluşturur. `fixture-workflow-step <json>` örnek biçimi: `{"id":"fixture-id","revision":0,"to":"READY","guards":{"scope_defined":true,"risk_classified":true,"policy_version_bound":true,"budget_and_limits_set":true,"mandatory_capabilities_planned":true}}`. Revision kontrolü içeride yapılır. `fixture-workflow-observe <json>` örnek biçimi: `{"id":"fixture-id","revision":3,"observation":{"result":"ABSENT","terminal":true,"consistent":true,"evidence":"fixture:observation"}}`. Örnek gözlem yalnız test defteridir; gerçek dış sistemin durumu değildir. `fixture-workflow <id>` geçmişi, `fixture-workflow-cancel <id> <revision>` test iptalini gösterir. Gerçek iş değişmez ve gerçek kabul verilmez. Gerçek OUTCOME_UNKNOWN sonucu bu komutlarla uzlaştırılmış veya tekrar denenebilir sayılmaz.

### Fixture review ve model değerlendirmesi

`fixture-eval-start <json>` bir iş için test değerlendirmesi açar. Girdi alanları: `jobId`, `revision`, 64 karakterlik `initialArtifactHash` ve `policyHash`, `category`, `model`, `modelVersion`, `provider`, `runtime`, `rubricVersion`, `harnessVersion`, `producer`, `reviewer`. Bilinmeyen model/provider sürümü için `UNKNOWN` kullanılır; producer ve reviewer farklı referanslar olmalıdır. Bunlar gerçek kimlik kanıtı değildir.

`fixture-eval-round <json>` girdisi `id`, `artifactHash`, `policyHash`, `result` (`PASS`/`FAIL`) ve `findings` içerir. Her bulguda `fingerprint`, `severity` (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`), `adjudication` (`confirmed`, `disputed`, `false_positive`, `unverified`) ve `lifecycle` (`OPEN`, `RESOLVED`) gerekir. En fazla iki tur kaydedilir. Son bilinen değerlendirmede doğrulanmış farklı High/Critical bulgular sayılır; beş bulgudaki uyarı akışı tek başına durdurmaz. Fingerprint'ler dışarıdan sağlanır; gerçek bulgu doğrulaması yapılmaz.

`fixture-eval-finish <json>` `id`, `outcome`, `artifactHash`, `policyHash`, `checksPassed`, `humanApproved` alanlarını alır. Testte PASS için son review PASS, güncel artifact/policy ve iki fixture gate gerekir; ikinci review sonrası artifact değişmişse sonuç BLOCKED olur. `fixture-eval-report` kategori, model/sürüm, provider, runtime, rubric ve harness gruplarını gösterir; başarı oranı `PASS/(PASS+FAIL)` olarak hesaplanır. BLOCKED, CANCELLED, NOT_EVALUATED, süren ve değişmiş iş revizyonları paydadan ayrıdır. Bu kayıtlar fixture verisidir; gerçek bağımsız review, insan kararı, model puanı veya görev kabulü değildir.

### Platformlar arasında manuel çalışma

İşi `jobs [proje-id]` ile bulun ve `spec` ile kapsamını kontrol edin. Örnek sıra:

```powershell
codebears --home ./workspace manual-packet <iş-id> planning
# Çıktıyı inceleyip planlama sohbetine aktarın; sonucu plan.txt dosyasına yazın.
codebears --home ./workspace manual-record <iş-id> <revision> planning codex plan.txt
codebears --home ./workspace manual-packet <iş-id> implementation
# Geliştirme özetini implementation.txt dosyasına yazın.
codebears --home ./workspace manual-record <iş-id> <revision> implementation opencode implementation.txt
codebears --home ./workspace manual-packet <iş-id> review
codebears --home ./workspace manual-record <iş-id> <revision> review codex review.txt
```

Paket, ayarlı platformu, işi, kapsamı, önceki kullanıcı özetlerini ve varsa worktree durumunu gösterir. Bir sonraki aşama için öncekinin kaydedilmesi gerekir; spec değişince eski revision kayıtları yeni akışta kullanılmaz. `worktreeReady: false` ise checkout tamamlanmamıştır. Özet ve platform adı kullanıcı beyanıdır; otomatik agent yürütümü, bağımsız review kanıtı veya iş kabulü değildir. Paylaşmadan önce dosya yollarını ve metindeki hassas bilgileri kontrol edin.

### Vault ve bilgi erişimi

`vault-add <proje-id> <ders.json>` kaynaklı ders adayını seçilen profilin SQLite veritabanına kaydeder. Örnek: `{"title":"Checkout hatası","body":"Worktree yolunu kontrol et","keywords":["git","worktree"],"source":"review kaydı 123"}`. `vault-search <proje-id> <kelimeler>` proje kapsamlı FTS5 araması yapar; `vault-show <proje-id> <ders-id>` içerik ve digest gösterir, `vault-reindex` indeksi asıl SQLite kayıtlarından yeniden kurar.

`vault-review <proje-id> <ders-id> <json>` bir yerel kullanıcı beyanı kaydeder: `{"digest":"<vault-show çıktısındaki digest>","decision":"REVIEWED","reviewer":"isim","evidence":"inceleme kaynağı","validUntil":"2099-01-01T00:00:00Z"}`. `REVOKED` geri alır. İçerik değişirse kayıt STALE, süre dolarsa EXPIRED olur. Bu kayıt insan kimliğini doğrulamaz; `humanIdentityVerified` ve `trustedPolicy` false kalır. `vault-suggest <iş-id>` ve manuel handoff paketi yalnız güncel yerel incelemeli eşleşmeleri açıkça **güvenilmeyen referans** olarak sunar. İçerikler kötü niyetli talimatlar içerebilir; bu etiket tek başına prompt injection koruması veya güvenilir politika değildir.

`vault-export <proje-id> <ders-id>` profilin `vault/<proje-id>/` dizinine Markdown anlık görüntüsü yazar; değiştirilmiş dosyanın üzerine yazmaz. Asıl veri SQLite'tır; Markdown değişiklikleri içeri alınmaz. Fixture review'da confirmed High/Critical bulgular birer kaynaklı, tekrar etmeyen ve incelenmemiş test adayı üretir; `vault-from-fixture <evaluation-id> <tur> <fingerprint>` mevcut adayı alır veya eksikse üretir. Bu bulgular gerçek review kanıtı değildir. Gerçek review entegrasyonu, doğrulanabilir inceleyen otoritesi ve Markdown çift yönlü eşitleme henüz yoktur; Qdrant benchmark sonrasında değerlendirilecektir.

`prepare-worktree <iş-id>` kullanıcı tarafından açıkça çağrıldığında commit'i olan kayıtlı Git projesi için çalışma alanında ayrılmış bir Git worktree kaydı oluşturur. Kaynak branch ve dirty gözlemi kaydedilir; yalnız commit temel alınır, commit edilmemiş değişiklikler taşınmaz. **Bu adım checkout yapmaz** (`PREPARED_NO_CHECKOUT`); kaynak dosyaları içermez ve güvenlik sandbox'ı değildir. Git işlemi belirsiz kalırsa kayıt UNKNOWN olur ve otomatik tekrar edilmez. `worktree-status <iş-id>` salt okunur gözlem sunar; bu gözlem unknown sonucu otomatik uzlaştırmaz. Her iş için tek worktree kaydı tutulur; cleanup ve güvenilir reconciliation henüz uygulanmadı.

`checkout-linked <iş-id> <image-sha256>` hazırlanan bağlı worktree'yi ağsız, kısıtlı Docker konteynerinde checkout eder. Git nesneleri salt okunur, yalnız ilgili worktree metadata ve dosyaları yazılabilir bağlanır. Symlink/submodule içeren commit'ler, boş olmayan worktree'ler veya doğrulanamayan Git metadata yolları reddedilir. İmajın güvenilirliğini kullanıcı/dağıtım politikası sağlamalıdır. Bu checkout agent izolasyonunun tamamlandığını veya bir işlem yetkisi verildiğini göstermez; hata durumunda otomatik tekrar yoktur.

Codex/OpenCode komut planları ve iki turlu review defteri fixture düzeyindedir; CLI'ları başlatmaz veya gerçek bağımsız review kanıtı üretmez. Model/API çağrısı için ücret, izin, izolasyon ve gerçek principal kontrolleri uygulanana kadar çalıştırma kapalıdır.

`checkout-snapshot <iş-id> <image-sha256>` önceden hazırlanmış worktree yanında Docker içinde **ayrı bir Git klonu** checkout eder. Kullanıcı tarafından seçilen yerel ve güvenilir imajın tam ID'si gerekir. Konteyner ağsız, root dosya sistemi salt okunur, ayrıcalıkları azaltılmış ve kaynak Git dizini salt okunur bağlıdır. Bu snapshot orijinal linked worktree değildir; Docker kullanımı tek başına agent güvenliği veya güvenilir imaj kanıtı değildir. Hata/timeout UNKNOWN kaydedilir, otomatik yeniden denenmez.

`adapter-fixture <iş-id> <codex|opencode> <image-sha256>` yalnız `io.codebears.fixture-only=true` etiketli imajdaki sentetik süreçleri ağsız çalıştırır. Etiket imajın güvenilirliğini veya gerçek platform uyumluluğunu kanıtlamaz. `Dockerfile.fixtures` ile sağlanan script'ler gerçek Codex/OpenCode değildir. Canlı model görevi, yetkili bağımsız kimlik sağlayıcısı ve ACCEPTED geçişi uygulanmadı; ağsız süreç komutu aşağıdadır. Bağımsız review guard'ı yapılandırılmış güvenilir kimlik otoritesi yoksa reddeder; fixture otoritesi üretim kanıtı sayılmaz.

Güncel doğrulama komutu `npm run verify:local` tüm Docker Bake hedeflerini önbellekli olarak hazırlar, ardından ürün ve ağsız entegrasyon testlerini çalıştırır. GitHub CI aynı hedefleri ve testleri kullanır.

Manuel Docker entegrasyon testi için önce `Dockerfile` ve `Dockerfile.fixtures` imajları oluşturulur; `CODEBEARS_CHECKOUT_IMAGE` ve `CODEBEARS_FIXTURE_IMAGE` ortam değişkenlerine bu yerel imajların `sha256:` kimlikleri atanır ve `npm run test:docker` çalıştırılır. Bu test sentetik repo ve CLI çıktıları kullanır; gerçek model çağırmaz.

`Dockerfile.platform-probe` Linux x64 için sabit Codex/OpenCode CLI paketlerinden test imajı oluşturur. `adapter-probe <codex|opencode> <image-id>` ağsız ortamda yalnız `--version` çağırır; paket veya imajın özgünlüğü, hesap yetkisi ve görev konformansı doğrulanmış sayılmaz. `CODEBEARS_PLATFORM_IMAGE` ayarlanırsa Docker entegrasyon testi bu sürüm kontrollerini de çalıştırır.

`CliRuntimeAdapter` Codex/OpenCode CLI argüman biçimlerini ve JSONL çıktısı kontrolünü içerir. Görev ve context, ağsız fixture süreçlerine aktarılır; OpenCode için kısmi `step_finish` tek başına başarı sayılmaz. Varsayılan yetki otoritesi tüm istekleri reddeder; CLI üzerinden canlı görev çalıştırma bağlanmadı. `NetworklessDockerRunner` yalnız ağsız çalışır ve bu nedenle uzaktaki model servislerine erişemez. Fixture test otoritesi ve fixture CLI'larla geçen test, gerçek hesap yetkisi, model çalışması veya bağımsız review kanıtı değildir.

`fixture-flow-start`, `fixture-flow-finish` ve `fixture-flow-decision` JSON girdileriyle review ve insan kararının **yalnız fixture** yaşam döngüsünü saklar. İki tur üst sınırı, farklı üretici/reviewer referansları, güncel iş revizyonu, artifact ve policy hash'i kontrol edilir. Bu komutların her sonucu `FIXTURE` olarak etiketlenir ve gerçek task kabul etmez. Gerçek review/insan kararı için güvenilir identity ve imzalı/korunmuş kanıt otoritesi henüz yapılandırılmamıştır; varsayılan yetki ve kimlik otoriteleri fail-closed davranır.

`github-review-evidence <policy.json>` isteğe bağlı ve salt okunur GitHub PR kanıt adaptörüdür. `CODEBEARS_GITHUB_TOKEN` ortam değişkeni ve policy'de `owner`, `repo`, `pullNumber`, `repositoryId`, `expectedHead`, `producerId`, `reviewerBotId`, `humanId` gerekir; token policy dosyasına, loga veya Git'e yazılmamalıdır. Sadece GitHub API HTTPS'ye istek yapar; review veya PR oluşturmaz. PR head, farklı GitHub hesapları, bot/user türü, güncel onaylar ve repository yetkileri kontrol edilir; eksik yetki veya bilgi BLOCKED. Bot hesabı tek başına agent işinin kökenini, `User` hesap tipi de fiziksel insan varlığını kanıtlamaz. Sonuç yalnız o andaki GitHub kanıtıdır: `agentExecutionBound`, `humanPresenceVerified`, `reviewerAgentVerified` ve `acceptanceGranted` daima false; kullanımdan önce tekrar doğrulama gerekir. Gerçek principal broker ve 10. aşama güvenlik gate'leri ayrıca gereklidir.

### 12.8 — çevrimdışı paket hazırlığı

Kaynak ağacında `npm run build` sonrası boş ve mevcut bir dizin oluşturup `npm run release:prepare -- <dizin>` çalıştırın. Komut npm'i offline ve script'ler kapalı kullanarak private tarball, lockfile tabanlı CycloneDX SBOM, bağımlılık lisansı envanteri ve SHA-256 içeren `release-report.json` üretir. Mevcut veya symlink hedefi üzerine yazılmaz. Çıktı imzalı provenance değildir; derlemenin güncelliği ayrıca doğrulanmalıdır. Ürün lisansı seçilmediği ve bağımlılık lisansları incelenmediği için public release BLOCKED kalır; komut yayın yapmaz.

Fixture pilot testi manuel devir, fixture review, Vault, usage ve fixture belirsiz işlem uzlaştırmasını birleştirir. Bu gerçek platform işlemi, insan kararı veya kabul değildir. Paket ağsız kurulum testi mevcut yerel bağımlılıkların kopyasına dayanır; boş npm cache ile tüm bağımlılıkların indirilebildiği anlamına gelmez.

Dashboard eski `import-usage` kayıtlarını ayrı tabloda ve JSON çıktısında gösterir; yeni defterle örtüşmesi ve kayıt ölçeği bilinmediği için toplam ve grafiklere eklemez. Model/aşama filtresinde bu kayıtlar hariç tutulur; token CSV yalnız yeni defterdir.

### 12.2 — gerçek durum ve worktree uzlaştırması

`job-transition <iş-id> <revision> BLOCKED`, yalnız gerçek iş `OUTCOME_UNKNOWN` durumundayken CAS ile güvenli engelleme geçişini uygular; belirsiz etkiyi çözülmüş saymaz. Diğer geçişlerin gerekli guard kanıtları yoksa işlem reddedilir. `cancel-job <iş-id> <revision>` herhangi bir sonlanmamış işi iptal eder; worktree ve belirsiz etkiler korunur. İptal daha önce başlamış harici sürecin gerçekten durduğunu kanıtlamaz; yeni bir yetki veya rollback vermez. `cancel-draft` eski komut adı olarak korunur.

Yeni worktree hazırlığında Git başarılı olarak döndüğünde terminal başarı kaydı oluşturulur. `worktree-reconcile <iş-id>` yalnız `CREATING`/`UNKNOWN` kaydını bu kayıt, beklenen commit, kayıtlı Git common-dir, detached worktree, hedef sınırı, index yokluğu ve boş dizin uyuşuyorsa `PREPARED_NO_CHECKOUT` durumuna getirir. Bu salt Git worktree hazırlığıdır; checkout veya tekrar çalıştırma yapmaz. Terminal kaydı olmayan eski işlemler, başarısız/çelişkili gözlemler ve checkout belirsizlikleri UNKNOWN kalır. Yerel SQLite yazma yetkisi olan kullanıcı kayıtları değiştirebilir; bu dış kimlik doğrulaması değildir.

### Kullanıcı denetimli planlama ve agent review

Spec kaydından sonra `job-plan-ready <iş-id> <revision> <limits.json>` komutu `{"risk":"R2","maxMinutes":30,"maxOperations":5}` gibi yerel operatör beyanını kaydeder. Yerleşik LOCAL_MANUAL_PLANNING_V1 kapsamı manuel planlama, sıfır ücretli çağrı ve yürütme yetkisi olmamasıdır. `job-transition <iş-id> <revision> READY` gerçek iş durumunu değiştirir; `manual-packet <iş-id> planning` seçili hosta aktarım paketini üretir. Spec veya plan değişikliği işi DRAFT durumuna alır ve önceki readiness geçersizleşir. Bu kayıt riskin bağımsız doğrulandığı veya model çalıştırma yetkisi verildiği anlamına gelmez.

`manual-review-record <iş-id> <revision> <review.json>` dış platformda yapılmış review'u kullanıcı beyanı olarak saklar; örnek: `{"round":1,"artifactHash":"<64-hex>","producer":"codex-session-1","reviewer":"opencode-session-2","result":"FAIL","findings":[{"fingerprint":"issue-1","severity":"HIGH","adjudication":"confirmed","summary":"bulgu"}]}`. `manual-review-report <iş-id>` en fazla iki turu ve farklı High/Critical fingerprint sayısını gösterir; beş bulguda yalnız uyarır. Kaynak, agent kimliği ve artifact hash'i kullanıcı beyanıdır, otomatik doğrulanmış bağımsızlık veya kabul değildir. Beyan edilmiş High/Critical bulgular Vault'a incelenmemiş aday olarak eklenir; sonraki turda ihtilaflı/yanlış veya düşük seviye olursa önceki ders incelemesi geçersizleşir.

### Ağsız platform süreci ve review

`adapter-offline-run <iş-id> <revision> <planning|implementation|review> <image-id> <context-yolu> <prompt-dosyası>` seçili stage route'una göre Codex veya OpenCode CLI sürecini, kullanıcının seçtiği tam yerel image ID ile Docker'da ağsız başlatır. Planning ve review aşamalarında worktree salt okunur; implementation için yalnız worktree yazılabilir. Güncel READY, sınırları geçerli planlama, bağlı checkout ve worktree içi context gerekir; planning temiz worktree ister. Implementation için önce `adapter-offline-authorize-write <iş-id> <revision> <json>` ile `{"allowWrite":true}` beyanı gerekir. Yetki belirli worktree ve mevcut içerik özetine bağlıdır; değişiklikten sonra yeniden beyan gerekir. Yalnız worktree yazılabilir, `.git` dosyası ayrıca salt okunur bağlanır. Host credentials bağlanmaz ve ücretli çağrı için ağ açılmaz. İmajın güvenilirliği ayrıca sağlanmalıdır; Docker tek başına sandbox güvenliği kanıtı değildir.

Her işlem kimliği SQLite'ta tutulur; `adapter-offline-status <id>` sonucu, `RUNNING` veya `UNKNOWN` ise tekrar engelini gösterir. `adapter-offline-reconcile <id>`, bu işleme ait tutulmuş Docker konteynerini, aşamaya uygun worktree ve ağsız sınırını, terminal çıkışı, CLI çıktısını ve güncel commit/revision durumunu kontrol ederek tamamlanmış sonucu uzlaştırır. Konteyner yoksa, çalışıyorsa veya kanıt eksikse UNKNOWN sürer; hiçbir işlem otomatik tekrarlanmaz. Süreç yanıtı yalnız komut çıktısında döner; veritabanına yanıt metni değil hash'i yazılır. `adapter-offline-compare <üretici-id> <review-id>` aynı iş, revision ve worktree içerik özeti için üretici ve review süreçlerini eşler; modelin gerçekte çalıştığını veya iki bağımsız agent kimliğini ispatlamaz.

Review prompt'u `{"result":"FAIL","findings":[{"fingerprint":"issue-1","severity":"HIGH","adjudication":"confirmed","summary":"bulgu"}]}` biçiminde salt JSON istemelidir. Review komutunun JSON çıktısındaki `output` dizgesini baytlarını değiştirmeden bir JSONL dosyasına kaydedin; `adapter-offline-review <üretici-id> <review-id> <çıktı.jsonl>` onu kayıtlı süreç çıktı hash'iyle eşleştirip iki turlu review defterine ve Vault adaylarına bağlar. Aynı süreç ikinci kez kullanılamaz. Artifact özeti commit, Git index/durum ve izlenen/izlenmeyen dosya içeriklerine bağlı SHA-256 değeridir; imzalı provenance veya bağımsız review onayı değildir. İhmal edilmiş dosya, symlink, hardlink veya belirlenen dosya/boyut sınırlarının aşılması durumunda işlem reddedilir ya da UNKNOWN kalır.

Codex terminal ve OpenCode step olaylarında desteklenen input/output/cache alanları varsa `RUNTIME_REPORTED` olarak turn ölçeğinde kaydedilir, OTel tanı örneği alınır; sağlayıcı/model UNKNOWN kalır ve gerçek fatura, model çağrısı veya kaynak doğrulaması iddia edilmez. Desteklenmeyen veya olmayan veri UNKNOWN'dur; `adapter-offline-usage <id>` kayıt başarısız olursa aynı bilgiyi tekrar içeri alır. Fixture süreçleri de çıktı üretebilir. Harici platformdaki gerçek model görevi, gerçek agent kimliği ve yetkili review hâlâ doğrulanmadı.

### Ağsız sıralı pipeline

`adapter-offline-pipeline <iş-id> <revision> <pipeline.json>` seçili route'larla planning → implementation → review sırasını çalıştırır. Örnek JSON biçimi: `{"imageId":"sha256:<64-hex>","contextFile":"task-context.md","allowWrite":true,"prompts":{"planning":"Planla","implementation":"Uygula","review":"Review sonucunu belirtilen JSON şemasında döndür"}}`. İş READY, bağlı checkout ve en az üç işlem limiti gerekir. `allowWrite:true` yalnız bu worktree için açık yerel beyandır; süreçler ağsızdır. Plan çıktısı geliştirmeye güvenilmeyen referans verisi olarak verilir. Her aşama durumu işlem defterine yazılır; UNKNOWN veya hata varsa sonraki aşama başlamaz. Review başarıyla ayrıştırılırsa `REVIEW_RECORDED_UNVERIFIED` döner; bağımsız agent kimliği, testlerin geçmesi, deployment veya işin kabulü anlamına gelmez. Gerçek model çağrısı ve ücretli erişim bu ağsız senaryoda yapılmaz.

### Sağlayıcı limiti ve platform oturumları

`adapter-inspect-output <codex|opencode> <dosya.jsonl>` kullanıcı sağladığı süreç çıktısından yalnız tanınan hata kodu, sağlayıcı bekleme süresi, bildirilen oturum ID'si ve bilinen kullanım alanlarını gösterir; ham hata mesajını döndürmez. Bu dosya kullanıcı kaynağıdır ve model çalışmasının ispatı değildir. Ağsız adaptör işlem kaydı da OpenCode'un `sessionID` veya Codex'in `thread_id` bilgisini yalnız süreç beyanı olarak saklar. Aynı platform oturumu üretici ve reviewer olarak eşleştirilemez; farklı bildirilen ID'ler tek başına bağımsız agent kimliği veya review onayı değildir.

`FREE_USAGE_LIMIT` bir sağlayıcı yanıtıdır; işlem UNKNOWN kalır, token kullanımı yoksa UNKNOWN gösterilir ve otomatik tekrar yapılmaz. `retryAfterMs` sağlayıcının bildirdiği bekleme süresidir; kotanın kesin açılacağına dair garanti değildir.

Ağsız adaptör terminal süreç hatasını ve değişmemiş worktree snapshotını doğrularsa `FAILED_NO_WORKTREE_CHANGE` kaydeder. Bu sonuç yeni bir açık çalıştırmayı engellemez; otomatik tekrar yoktur ve işlem limitleri geçerlidir. Terminal süreç veya worktree değişikliği belirsizse `UNKNOWN` engeli korunur.

İsteğe bağlı düzeltme döngüsü için pipeline JSON’una `"fixOnReviewFailure":true` ve `prompts.fix` eklenir. İlk review FAIL ise bulgular güvenilmeyen veri olarak düzeltme promptuna aktarılır, bağlı worktree için izin yeniden doğrulanır ve en fazla ikinci review yapılır. Beş çalıştırma limiti gerekir; aşama hatası veya UNKNOWN sonraki aşamayı durdurur. Bu ağsız süreç çıktısıdır; gerçek model veya bağımsız reviewer doğrulaması değildir.
