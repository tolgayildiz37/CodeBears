# CodeBears — Platform bağımsız AI-driven development framework araştırması ve planı

**Durum:** Kullanıcının yeni ürün yönü ve istekleri kaydedildi. Aşağıdaki mimari, kapsam ve teknik seçimler **araştırmaya dayalı öneridir; onaylanmış uygulama kararı değildir**. 01–11 onaylı tasarımlar korunur. Ürün uygulaması olan 12 başlatılmadı. Önceki Python/tek yerel konsol önerisi yeni gereksinimler açısından yeniden değerlendirmeye alınmıştır.

## 1. Kavramlar ve kapsam

| Beklenti | Literatürdeki karşılığı | CodeBears yorumu |
|---|---|---|
| npm ile kurulabilen ürün | CLI distribution, package manager, developer tooling | Tek npm dağıtımı, sürümlü public API ve CLI; user/workspace veri kapsamları paket kurulumundan ayrı |
| Bağımsız core, platform adaptörleri | Hexagonal architecture / ports and adapters, dependency inversion, plugin architecture | Domain platform SDK, API ve dosya biçimine bağımlı olmaz; ilgili ayrıntı adaptördedir |
| Codex→OpenCode→Codex→Claude | Vendor-neutral orchestration, durable workflow, artifact-based handoff, interoperability | Aşamalar arası sürümlü eser ve kanıt devri; platform state'i ortak bellek sayılmaz |
| İşe özel akış | SDLC, workflow orchestration, finite state machine, quality gates | İhtiyaç türüne göre sürümlü pipeline profili ve durdurma/yeniden başlatma koşulları |
| Spec ile çalışma | Spec-driven development (SDD), contract-driven development, traceability | Spec→plan→tasks→uygulama→kanıt bağları; SDD tek başına uyumluluk/kimlik/güvenlik garantilemez |
| Projeler ürün alanı dışındayken çalışma | Workspace/project registry, external repository orchestration, Git linked worktrees | Projeler kayıt ve açık izinle bağlanır; her iş izole worktree adayı; worktree sandbox değildir |
| Prompt/context/harness/loop | Prompt engineering, context engineering, agent harness engineering, agentic control loop | İstek, bağlam seçimi, ortam/araç ve yineleme/değerlendirme katmanları ayrı test edilir |
| Öğrenen vault | Organizational memory, lessons learned, retrieval-augmented generation (RAG), knowledge management | Kaynaklı ders kaydı→doğrulama→izinli retrieval; modelin ağırlıkları otomatik güncellenmez |
| İş bazlı model seçimi | Agent/model evaluation, task-conditioned routing, online/offline evals | Model+harness+prompt+görev koşulları birlikte ölçülür; yetersizlik iddiası yeterli kanıta dayanır |

Kaynaklar: [hexagonal architecture](https://www.thoughtworks.com/en-us/insights/blog/architecture/hexagonal-architecture-explained-practical-example), [Spec Kit](https://github.github.com/spec-kit/index.html), [agent evals](https://www.anthropic.com/research/demystifying-evals-for-ai-agents), [git worktree](https://git-scm.com/docs/git-worktree).

## 2. Önerilen mimari

```text
 CLI / gelecekte UI veya API
           │
 Application: job, project registry, policy, pipeline, context, eval
           │
 Domain core: task/spec/artifact/evidence, states, gates, roles, model routing
           │ ports
 ┌─────────┼──────────┬───────────┬───────────┐
Platform adapter  Git/worktree  State store  Vault/search  Model/eval
Codex/OpenCode/   CLI/provider  SQLite/etc   FTS/vector    telemetry
Claude/Copilot/Google
```

Domain SDK veya platform oturum biçimini import etmez; adapter etkin platform/sürüm/yetenek ve güvenli sınırları raporlar. Her adapter `discover/capabilities`, `prepare`, `execute/resume`, `capture`, `cancel`, `normalize events`, `health` ve `version` portlarını karşılar. Adapter yüklü olması yürütme izni değildir. Native noninteractive veya API arayüzü yoksa yetenek BLOCKED/manual handoff olarak işaretlenir; yetkisiz UI otomasyonu, hesap veya servis şartlarını aşma önerilmez. 11 matrisindeki her yüzeyin gerçek sürüm/kontrol testleri yenilenir. Codex geliştirme ortamıdır; core'un runtime bağımlılığı değildir.

Her handoff zarfı en az `job_id`, `pipeline_id/version`, `stage`, `schema_version`, `project_id`, repo/base commit/branch/worktree, spec/plan/acceptance hash, ilgili artifact ve evidence referansları, önceki/sonraki sorumluluk, tool/izin/otonomi/bütçe, policy/config snapshot, insan/onay ve reviewer principal referansı, correlation/run ID, belirsizlikler ve sıradaki adımı içerir. Sır ve ham sohbeti taşımama esastır. Hedef adaptör kendi policy ve yetkisini yeniden doğrular; aynı task iki adapterde farklı davranabilir. Senkron ortak hafıza varsayılmaz; state revizyonu/CAS, lease, event/audit kaydı, çakışma/recovery ve bağlantı kesilmesi ele alınır. 10 state-machine ve guardları esas alınır; değiştirme gerekiyorsa etki analizi ve kullanıcı onayı.

Bir spec kaynak, model çıktısı veya notu kendi başına güvenilir talimat veya yetki değildir. MCP araç/veri erişimi için isteğe bağlı adaptör; [A2A](https://a2a-protocol.org/latest/) ajanlar arası iletişim için gelecek opsiyondur. Bunlar genel platform desteğini, güven sınırını veya otomatik entegrasyonu garanti etmez. [Agent Skills](https://agentskills.io/home) taşınabilir skill biçimi olarak değerlendirilir; her yüzeyin desteği ayrıca test edilir.

## 3. Dağıtım, kurulum ve proje yönetimi

Önerilen uygulama dili **TypeScript/Node.js**: npm dağıtımı/CLI ve JS ekosistemine doğal uyum. Önceki Python önerisi geçerliliğini yitirmiş adaydır; core'un platform bağımsızlığı dil/runtime bağımsızlığı ile aynı şey değildir. Başka dil çekirdek ve npm wrapper seçeneği mümkündür; ikinci runtime/packaging maliyeti değerlendirilir. npm `bin` ile komut sağlar; global npm kurulum prefix'i kullanıcı diziniyle aynı olmak zorunda değildir. Paket adı/namespace müsaitliği araştırmada doğrulanmadı, yayın öncesi kontrol edilmelidir. [npm bin](https://docs.npmjs.com/files/package.json/), [npm klasörleri](https://docs.npmjs.com/cli/configuring-npm/folders/).

**Öneri:** `npm install -g @codebears/cli` (temsili, ad rezerve edilmiş değil); `codebears init --scope user` kullanıcının seçtiği uygulama veri kökünü; `codebears init --scope workspace --path <dizin>` herhangi bir çalışma kökünü kurar. npm package, user config ve workspace state ayrı kavramdır. Örnek komutlar taslaktır; uygulanmış değildir. Açık `--home` veya config ile masaüstü yolu seçilebilir; Windows/macOS/Linux konumları ve precedence `CLI > workspace > user > default` önerisiyle kararlaştırılmalı, güvenlik politikaları workspace tarafından gevşetilememeli. Kimlik bilgileri işletim sisteminin credential store'unda, `projects.json` veya vault'ta değil.

Örnek yapı:

```text
CodeBears Workstation/
  config/          # yapılandırma; projects.json proje registry
  projects/<id>/   # analiz, kaynak ve commit hash'li harita (indeks türetilebilir)
  jobs/<id>/       # spec, plan, task, handoff, evidence referansları
  worktrees/<id>/  # izinli worktree; proje ana dizininden ayrı
  vault/           # onaylı ve aday Markdown dersler
  state/           # işlem durumu / indeks; yedekleme ve erişim politikası
  adapters/        # yapılandırma, sürüm/yetenek kayıtları
```

Örnek kayıt `projects.json`: `id`, kanonik repo kökü, `git_common_dir`/uzak kimliği, izinli kök, kullanıcı onayı, veri sınıfı, varsayılan branch, harita sürümü/commit, politika referansı. Sırlar veya erişim tokenları yok. Proje kaydı worktree oluşturma, komut yürütme, ağ veya push yetkisi değildir. İlk analizde read-only; gizli dosyalar, symlink/junction ve dış dizinler kısıtlanır; harita kaynak+commit/index zamanı ile stale işaretlenir, tespit edilen talimatlar data sayılır. Silme/taşıma için doğru worktree ve kirli durum kontrolü; başka işin branch'i/dizini silinmez. Git worktree ortak Git veri deposunu ve konfigürasyonunu paylaşabilir, güvenlik sandbox'ı değildir; bazı branch/submodule/Windows path sorunları ayrıca test edilir. Git olmayan proje için varsayılan BLOCKED veya kullanıcı onayı ile alternatif izolasyon. Çalışma ana repo dosyalarını veya global platform ayarlarını izinsiz değiştirmez. Adaptör platformun projede talimat dosyası zorunluluğunu raporlar; kullanıcı onaylamazsa o özellik BLOCKED/manual olur.

Dağıtım için kilit dosyası, lisans/SBOM, güvenli bağımlılık politikası, paket içeriği, sürümleme, çapraz platform smoke ve upgrade/rollback testleri; yayın ayrıca onay gerektirir. [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/) kısa ömürlü CI kimliği ve destekli ortamlarda provenance sağlar; gerçek yayın henüz yapılmadı.

## 4. İş hattı ve loop engineering

Evrensel tek bir SDLC sırası yoktur; iş tipine göre uyarlanır. [Spec Kit](https://github.github.com/spec-kit/index.html) spec→plan→tasks→implement temelini; hata düzeltme ve fikir değerlendirme için ayrı akışları örnekler. CodeBears için önerilen **feature pipeline**:

`Intake/triage → proje keşfi ve ilgili hafıza → ihtiyaç/spec ve risk → plan/acceptance → görev kırılımı + worktree → implementasyon → otomatik test → bağımsız review → düzeltme/test/review döngüsü → insan kabulü → izinli commit/push/PR → yetkili release/deploy → gözlem ve ders çıkarma`.

Review ve test doğrusal bir kez değildir: değişiklik boyunca test, review sonrasında regresyon yeniden çalışır. Risk ve iş türüne göre sırayı profil belirler; onaylı 10 state-machine güncellenmeden uygulanacak gerçek değişiklik öneri sayılır. Bugfix için reproduce→root cause→regression test→fix→review, araştırma için yan etkisiz discovery→evidence→decision; dokümantasyon için daha hafif profil önerilir. Üretim deploy/release R4 şartları, insan kararı ve ayrıca izin gerektirir; her iş deploy içermez. Commit/push/PR repo ve policy'ye bağlı dış yan etkilerdir; varsayılan kapalı.

Loop başına başarı kriteri, max tur, zaman/token/maliyet bütçesi, gözlemlenebilir ilerleme, tekrarlayan hata/no-progress, timeout/iptal, policy ihlali ve insan escalation sınırları gerekir. En fazla iki review turu uygulanır; model sonsuza kadar düzeltmeye zorlanmaz. Bilinmeyen yan etki sonucunda kör retry yapılmaz; yetkili uzlaştırma gerekir. 10/11 açık gate, bağımsız principal, revision/CAS, scope ve A0–A4 kuralları korunur.

## 5. Prompt, context, harness ve döngü

- **Prompt engineering:** görev amacı, sınırlar, beklenen yapı ve test edilebilir acceptance; sürümlü şablon ve güvenilir sistem talimatı. Modelden gelen serbest metin şema/yetki kontrolünden geçirilir.
- **Context engineering:** task ve repo snapshot'ına bağlı, bütçelenmiş, kaynaklı, en az gerekli context; talep üzerine dosya, güncel analiz, onaylı ders ve spec. Derlenen manifest her parçanın kaynağı/hash, güven düzeyi, kullanım nedeni ve token bütçesini kaydeder; ham döküm yığılmaz. [Anthropic context engineering](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents).
- **Harness engineering:** ortam, araç, izolasyon, yürütme, state, gate, trace, değerlendirme ve geri bildirim; core ve adapter sınırları görünür. [OpenAI harness](https://openai.com/index/harness-engineering/) · [Anthropic uzun işler](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents).
- **Loop engineering:** observe→plan→act→verify→adapt; deterministik guardlar, gerçek test sonucu ve limitler. Bu terim agentic control loop ile örtüşür; tek standart metodoloji adı olduğu iddia edilmez. Hata halinde yalnız aynı prompt'u sınırsız tekrarlama yok.

## 6. Review bulguları ve model değerlendirme

**Finding** alanları: id, iş/kategori, artifact ve diff hash, reviewer gerçek principal ve model/harness sürümü, yer, açıklama, tekrarlanabilir kanıt, severity, confidence, durum (proposed/confirmed/disputed/resolved), kök neden, ilk/son görüldüğü tur ve dedup fingerprint. İş kategorisi örn. backend, frontend, test, security, refactor; dil/framework, zorluk, bağlam büyüklüğü, izin ve maliyet de kaydedilir. Core rubric sürümlüdür; severity kılavuzu: Critical ciddi güvenlik/veri kaybı veya kritik sistem arızası; High önemli işlev/güvenlik etkisi; Medium sınırlı işlev/kalite; Low küçük bakım/dokümantasyon. Bu, genel review rubric'tir; [CVSS](https://www.first.org/cvss/specification-document) sayısal sınıflaması yalnız gerçek güvenlik açığı uygun verilerle değerlendirildiğinde uygulanır, her kod bulgusuna CVSS yakıştırılmaz.

**Güncellenen kullanıcı yönü:** En fazla iki review turu; review yürütmesi platform adaptörleri üzerinden. İş özelinde uyarı için beş farklı doğrulanmış High/Critical başlangıç eşiği kullanıcı tarafından onaylandı; uyarı akışı durdurmaz. [Ölçüm ve routing araştırması](REVIEW-EVAL-AND-ROUTING-DECISIONS.md) geçerlidir. Aynı bulgunun tekrarı ayrı bulgu sayılmaz. Bu gözlem otomatik ve kalıcı genel model yetersizliği değildir.

Evals: temsilî ve ayrı tutulan görev seti, repeat runs, deterministik test+insan/bağımsız review+kalibre edilmiş LLM-as-judge; çözüm oranı, doğrulanmış severity/iş, tekrar oranı, insan müdahalesi, süre/token/maliyet, test failure ve yanlış pozitif oranı. `model/version + harness/adapter/version + prompt/context + araç + ortam + görev kategorisi` birimiyle; sınırlı örnekte güven aralığı/LOW_CONFIDENCE, yeterli örnek ve yönetişim öncesi otomatik kalıcı model dışlama yok. Reviewer da hata yapabilir; itiraz/düzeltme ve kör/bağımsız değerlendirme gerekir. Taslak çıkarım: değerlendirme salt model değil bileşimin tamamını ölçer. [Anthropic agent evals](https://www.anthropic.com/research/demystifying-evals-for-ai-agents). DORA metrikleri ileride ekip/uygulama teslimini ölçer, tek başına model skoru veya bireysel performans metriği değildir: [DORA](https://dora.dev/guides/dora-metrics/).

## 7. Vault, öğrenme ve retrieval

Öneri **local-first, Markdown + yapılandırılmış metadata**; Obsidian isteğe bağlı kullanıcı arayüzü. Obsidian vault zaten yerel Markdown klasörüdür; runtime onun kurulu olmasını gerektirmez. [Obsidian veri modeli](https://obsidian.md/help/data-storage). Scope: global güvenilir genel dersler ve proje özel dersler; yalnız açık izinle paylaşım; tenant/proje veri sınıfı ve ACL filtreleri retrieval öncesi uygulanır.

**Lesson**: benzersiz id, başlık, problem ve semptom, bağlam/iş kategorisi/stack, keyword ve etiketler, uygulanabilir koşullar, kök neden güveni, çözüm ve karşı örnek, ilgili test, kaynak iş/finding/review/commit hash, author/reviewer, proje scope/veri sınıfı, oluşturulma/son doğrulama/geçerlilik/son kullanma, status `candidate → reviewed → approved → superseded/revoked`, ilişkili lesson ve audit. Review edilmiş doğrulanmış Critical/High bulgular için aday lesson otomatik oluşturulabilir; içerik sanitize edilmeden ve insan/policy doğrulamasından geçmeden güvenilir kural haline gelmez. Bulgu kendisi gözlem, kalıcı lesson çıkarımı ayrı şeydir. Silme, geri alma, unlearning ve indeks yeniden oluşturma/backup/saklama kullanıcı politikasıyla yönetilir. Not örneği:

```yaml
id: LESSON-001
status: candidate
scope: project:backend
categories: [backend, concurrency]
keywords: [race-condition, sqlite, revision]
source: finding:EXAMPLE
confidence: unverified
```

İş başlangıcı: yetki/ACL→scope ve metadata filtre→exact match/keyword/BM25→gerekirse semantik arama→rerank→tarih/geçerlilik/güven kontrolü→kaynak referanslı sınırlı context. Index türetilmiş cache'tir, source of truth değildir. İlk fazda [SQLite FTS5/BM25](https://www.sqlite.org/fts5.html) ve metadata filtre; ölçülen ihtiyaç varsa Qdrant veya başka vector adapter. [Qdrant hibrit arama](https://qdrant.tech/documentation/search-tuning/hybrid-search/) dense+sparse, RRF, filtre ve ek maliyeti açıklar. Embedding modeli sürümü, maliyeti, gizlilik, yeniden indeksleme ve yerel/bulut kararı açık. Etiketli query seti ile Recall@k, precision@k/nDCG, yanlış-proje sızıntısı, latency ve context maliyeti karşılaştırılmadan vektör zorunlu yapılmaz. Proje içeriği veya lesson prompt injection taşıyabilir; retrieval sonucu veri, politika değil; [OWASP vector riskleri](https://genai.owasp.org/llm2026/llm092026-vector-and-embedding-weaknesses/) ve [memory poisoning](https://genai.owasp.org/wp-content/uploads/2026/11/OWASP-Top-10-for-Agentic-Applications-2026-12.6-1-1.pdf) risklerine karşı kontrol zorunludur.

## 8. Ek değer önerileri

1. `doctor`: sürüm, platform yetenekleri, tool ve izin eksikleri için okunur tanı; güvenlik sertifikası değil.
2. `explain`: bir kararın izin/ret nedeni, kullanılan spec/lesson/guard/evidence ve kaynak bağlantıları.
3. Replay/simülasyon: aynı test fixture ve sabit artifact üzerinde deterministik policy/retrieval kontrolü; model çıktısının birebir aynı olacağı garantisi yok.
4. Human approval inbox; iş bazlı bütçe ve kill switch; least privilege.
5. Eval/golden dataset, regression suite, capability matrix ve adapter contract tests.
6. Platform portability raporu: otomatik / manuel / engelli yetenekler, sürüm ve kanıt; başarısız handoff'da güvenli duruş.
7. Opt-in OpenTelemetry trace correlation; prompt/secret içerikleri varsayılan kapalı; trace güvenli audit yerine geçmez. [OpenTelemetry GenAI](https://opentelemetry.io/docs/specs/semconv/registry/attributes/gen-ai/).
8. Kaynak provenance, backup/restore, migration/rollback, proje haritası yenileme; tümü izne bağlı.

Hiçbir LLM sistemi kusursuz veya tamamen deterministik vaat etmez. Deterministik guard, test, sürümlü artifact, ölçüm, insan review ve sınırlarla öngörülebilirlik artırılır.

## 9. Önerilen plan — onay bekliyor

**12 öncesi tasarım uzlaştırması (ürün kodu değil):** Yeni gereksinimleri FR/NFR ve acceptance'a bağla; 01–11 çelişki/etki analizi; core/adapter/ports şeması, platform gerçek çalışma yüzey araştırması, güven modeli, `projects.json` ve handoff/lesson/finding sözleşmeleri, npm kapsamları ve konumları, pipeline profilleri, eval kuralları, izin/onay, sürümleme, veri ve backup politikaları. Onaylı 10/11 değiştirilirse yeni sürüm ve kullanıcı kabulü. Pilot seçimi ve gerçek reviewer belirlenmesi.

**12-A temel:** TypeScript/Node CLI npm pack ile yerel kurulum testi, user/workspace init, registry read-only, Git olmayan/dış yol güvenli duruş, versiyonlu spec ve job state, test edilen CAS/guardlar; gerçek product release yok.

**12-B ilk uçtan uca çapraz platform dilimi:** seçilen iki platformun doğrulanmış resmi entegrasyon yüzeyleri; Codex plan→OpenCode implementation veya kullanıcı seçimi→ayrı principal review→insan kararı. Her adapter yalnız kanıtlanmış yeteneklerde çalışır; gerçek izolasyon/egress, commit/push/PR izinleri ve reviewer yoksa ilgili adım BLOCKED. Sahte adapter testleri gerçek destek anlamına gelmez.

**12-C hafıza ve değerlendirme:** bulgu/lesson kayıtları, doğrulama akışı, FTS retrieval ve golden query seti; en fazla iki review turu ve önerilen bulgu bazlı eşik, kategori bazlı gözlemler. Qdrant ölçüm sonucuna göre opsiyonel.

**12-D genişletme ve paketleme:** diğer adaptörler yetenek/konformans kanıtıyla, pipeline profil ve release testleri, sürümlü migration, lisans/SBOM, npm package test; kamuya yayın ayrı açık onay. 13 değerlendirme/sertifikasyon ayrı aşamadır. Faz sırası öneridir; gerçek çalışma 12 açıkça yetkilendirilmeden başlamaz.

## 10. Kullanıcıyla netleşecek kararlar

1. TypeScript/Node.js ana dil ve CLI-first yaklaşımı; ilk sürümde UI gerekir mi?
2. Paket adı/namespace ve kullanıcı/workspace kapsamı ile veri kökü; workspace bu bağlamda CodeBears çalışma alanıdır, hedef proje repo ile aynı olmak zorunda mı?
3. İlk iki gerçek adapter ve yüzeyleri (Codex CLI/App, OpenCode V2 CLI vb.); kurulu sürümler/erişim ve destek kanıtı.
4. Git pilot repo yolu, sentetik görev, izin ve gerçek izolasyon; bağımsız reviewer principal.
5. Gerçek model sağlayıcıları/hesap/veri aktarımı ve sayısal zaman/token/harcama limitleri.
6. 5 doğrulanmış High/Critical başlangıç uyarı eşiğinin kalibrasyonu, insan doğrulama ve devre kesici; severity rubric.
7. Vault kapsamı, sır ve veri saklama, paylaşım/yedekleme; Obsidian opsiyonel mi; Qdrant yalnız ölçüm sonrası mı?
8. 12-MVP tanımı: 12-B'de gerçek iki platformlu el değiştirme şartı, ilk sürümde commit/push/PR yapılacak mı; üretim deploy dışarıda mı?

Bu seçenekler öneridir. Kullanıcının yeni yönü gereksinimdir; tasarım ayrıntılarının tamamı henüz onaylanmamıştır.

## Güncelleme — platform sohbetleri ve review

Kullanıcının review yürütmesinin adaptörlerde olması, en fazla iki review turu, mevcut platform sohbetleri üzerinden kullanım ve Google/Gemini/Antigravity desteği yönü için [ayrıntılı araştırma ve güncelleme](CHAT-ADAPTER-AND-REVIEW-RESEARCH.md) geçerlidir. Önceki üç review turu önerisi geri çekildi. 10/11 onaylı modellerde olası değişiklikler için etki analizi ve kullanıcı kabulü gerekir.

> Güncel onay: Beş doğrulanmış High/Critical bulguda uyarı/devam kullanıcı tarafından kabul edildi. [Son plan](CODEBEARS-IMPLEMENTATION-ROADMAP.md).
