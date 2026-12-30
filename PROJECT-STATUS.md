# CodeBears — Güncel proje durumu

| Aşama | Durum | Kaynak |
|---|---|---|
| 01 AI Engineering Discipline Catalog | Tamamlandı; başlangıç baseline | [01 aşama](stages/01-ai-engineering/README.md) |
| 02 AI Engineering Consolidation | Onaylı v1.0 | [02 aşama](stages/02-ai-engineering-consolidation/README.md) |
| 03 Software Engineering Catalog | Onaylı v1.0 | [03 aşama](stages/03-software-engineering/README.md) |
| 04 Organizational & Management Catalog | Onaylı v1.0 | [04 aşama](stages/04-organizational-management/README.md) |
| 05 Competency Framework & Matrix | Kullanıcı onaylı tasarım; açık riskler sürüyor | [05 kabul](stages/05-competency-framework/ACCEPTANCE.md) |
| 06 Organizational Design | Kullanıcı onaylı tasarım; açık riskler sürüyor | [06 kabul](stages/06-organizational-design/ACCEPTANCE.md) |
| 07 Role & Responsibility Design | Kullanıcı onaylı tasarım; açık riskler sürüyor | [07 kabul](stages/07-role-responsibility/ACCEPTANCE.md) |
| 08 Virtual Employee Design | Kullanıcı onaylı tasarım; anatomy ve A0–A4 dahil | [08 kabul](stages/08-virtual-employee/ACCEPTANCE.md) |
| 09 Skill & Tool Library | **Kullanıcı onaylı tasarım; skill/tool kurulmuş veya çalıştırılmış değil** | [09 kabul](stages/09-skill-tool-library/ACCEPTANCE.md) |
| 10 Workflow & Collaboration Design | **Kullanıcı onaylı tasarım; açık riskler sürüyor** | [10 kabul](stages/10-workflow-collaboration/ACCEPTANCE.md) |
| 11 Platform Adapter Design | **Kullanıcı onaylı tasarım; açık riskler sürüyor** | [11 kabul](stages/11-platform-adapters/ACCEPTANCE.md) |
| 12 MVP Implementation | **12.1 temel kapsamı tamamlandı; 12.2 devam ediyor, MVP tamamlanmadı** | [12 checkpoint](stages/12-mvp-implementation/README.md) |
| 13 Evaluation & Certification | Başlatılmadı | [Özgün yol haritası](docs/governance/PROJECT-ROADMAP-AND-CHAT-PROMPTS.md) |

Kullanıcı 11 platform adaptörü tasarımını onayladı; 12'ye geçmeden önce açık kararların önerilerle sunulmasını istedi. 10'da insan gözetimli pilot, bağımsız review ve unknown-outcome recovery olmak üzere üç tasarım akışı; 11 durum/14 transition, delegation, CAS, budget ve approval sınırları belirlendi. Bunlar gerçek workflow, agent/tool execution, insan onayı, güvenlik veya sertifikasyon kanıtı değildir. Önceki kaynak, bağımsız reviewer, platform ve runtime riskleri sürer.

11 dört platform için belgeye dayalı matris ve uygulama devri hazırladı; gerçek platform testi yapılmadı. Codex ile çalışan MVP geliştirmesi 11 tasarım kabulü ve 11→12 devri sonrasında; MVP kapsamı, pilot, stack ve kabul kriterleri onaylanınca **12. aşamada** başlar. [Sade proje yol haritası](docs/product/PROJE-YOL-HARITASI-REHBERI.md).

Kullanıcı yeni yönü npm ile kurulabilen, platform bağımsız ve adaptörlerle çok platformlu çalışan bir AI-driven development framework olarak açıkladı. [Araştırma ve plan](docs/product/AI-DRIVEN-FRAMEWORK-RESEARCH-AND-PLAN.md) öneridir; önceki dar MVP önerisi yeniden değerlendiriliyor. O tarihte 12 başlatılmamıştı.

Kullanıcı review yürütmesinin adaptörler üzerinden yapılmasını, en fazla iki review turunu, mevcut platform sohbetlerinden GSD benzeri kullanım ve Google/Gemini/Antigravity kapsamını istedi. [Chat/adaptör ve review araştırması](docs/product/CHAT-ADAPTER-AND-REVIEW-RESEARCH.md); O tarihte 12 başlatılmamıştı.

Kullanıcı son önerilerin açıkça soru sorulan konular dışındakilerini kabul etti; iki turlu review, bulguda uyarı/devam ve tek işe göre modelin kalıcı yetersiz sayılmaması dahil. [Değerlendirme ve routing kararı](docs/product/REVIEW-EVAL-AND-ROUTING-DECISIONS.md): 5 bulgu eşiği kullanıcı tarafından onaylanmış, ileride kalibre edilecek başlangıç kararıdır; O tarihte 12 başlatılmamıştı.

Kullanıcı 5 farklı doğrulanmış High/Critical bulguda uyarı/devam önerisini onayladı; OTel token/cache ölçümü ve animasyonlu filtrelenebilir raporlar istedi. [10–11 uzlaştırması ve açık kararlar](docs/product/10-11-RECONCILIATION-AND-OPEN-DECISIONS.md) · [Token raporlama PRD](docs/product/TOKEN-OBSERVABILITY-AND-REPORTING-PRD.md) · [12 öncesi son plan ve roadmap](docs/product/CODEBEARS-IMPLEMENTATION-ROADMAP.md). O tarihte 12 başlamamıştı.

Kullanıcı son planı onaylayıp 12 uygulamasını başlattı; ücretsiz/fixture ile ilerlenmesini ve ücretli çağrı öncesinde sorulmasını istedi. Bağımsız reviewer kimliği açık. İlk yerel kaynak ve doğrulamalar [12 checkpoint](stages/12-mvp-implementation/README.md) altındadır; MVP ve 13 tamamlanmadı.

Sentetik pilot D:\Projects\CodeBears-Pilot oluşturuldu; baseline Node testi geçti ve ürün CLI kaydı doğrulandı. Pilotta yerel baseline commit ve checkout yapılmamış worktree vardır; uzak repo, gerçek agent yürütümü ve bağımsız review yoktur.

12 kapsamında TypeScript strict derleme, npm lockfile, Docker test ortamı, kalıcı aşama rotaları, bloklu adapter portu ve revision kontrollü taslak spec eklendi. Bunlar gerçek agent yürütme veya bağımsız review sağlamaz. Ayrıntı [12 checkpoint](stages/12-mvp-implementation/DECISIONS-AND-CHECKPOINT.md).

12 için checkout yapılmamış Git worktree hazırlığı ve iki turlu fixture review defteri eklendi; gerçek izolasyon, model çağrısı ve bağımsız review henüz yok. GitHub push Windows OpenSSH ile gerçekleştirildi; ayrıntı [12 checkpoint](stages/12-mvp-implementation/DECISIONS-AND-CHECKPOINT.md).

Sentetik pilot için ağsız kısıtlı Docker içinde ayrı snapshot checkout, güvenilir kimlik otoritesi yoksa reddeden review guard ve iki CLI için süreç fixture'ları test edildi. Gerçek agent sandbox konformansı, gerçek platform adaptör çalıştırması ve bağımsız review henüz tamamlanmadı.

01–04 aşama girişleri onaylı katalogları kopyalamadan kaynak bağlantıları ve SHA-256 manifestleriyle eklendi. Bağlı Git worktree'nin Docker içinde checkout edilmesi sentetik fixture ile test edildi; gerçek agent sandbox uygunluğu henüz doğrulanmadı.

Kullanıcı reviewer rolünü seçilen agent'ın yürütmesini istedi. Review ve insan kararı için artifact/policy/revision bağlı fixture yaşam döngüsü ve yetkili evidence guard'ları eklendi; gerçek ayrı principal broker, gerçek review ve ACCEPTED halen BLOCKED. Ayrıntı [12 checkpoint](stages/12-mvp-implementation/DECISIONS-AND-CHECKPOINT.md).

GitHub PR için isteğe bağlı salt okunur hesap/onay kanıt adaptörü ve fixture testleri eklendi. Kullanıcı ayrı bot hesabı olmadığını belirtti; gerçek agent yürütme bağı, insan varlığı ve nihai kabul doğrulanmadı.

12.3 için kullanıcı denetiminde manuel devir eklendi: planning → implementation → review paketleri, route seçimi, önceki aşama özeti ve spec revision kontrolü. `jobs` komutu işleri listeler. Aşama özetleri kullanıcı beyanıdır; canlı platform entegrasyonu, bağımsız review veya iş kabulü değildir. Diğer 12 işleri ve gerçek pilot açık kalır.

12.7 yerel/fixture ilerlemesi için aşağıdaki güncel kayda bakın.

12.1 kapsamında `capabilities` komutuyla sürümlü platform yetenek listesi eklendi. Bu liste kurulum veya platform uygunluğunu doğrulamaz; gerçek platform doğrulaması 12.3 kapsamındadır.

12.1 yapılandırma geçişi: v1 → v2 dönüşümü, açık `migrate-config` komutu, tam v1 yedeği, yazma kilidi ve geçersiz/bilinmeyen sürümlerin reddi eklendi.

12.1 kullanıcı/workspace profil seçimi, ayrı veri kökleri, versioned adapter portu ve çevrimdışı npm pack/install testi tamamlandı. Profiller birbirinden bağımsızdır; otomatik user → workspace ayar mirası yoktur. Gerçek platform yetenek/uyumluluk doğrulaması 12.3'e aittir. Sırada 12.2 proje ve iş yaşam döngüsünün kalan kabul koşulları vardır.

12.2'de proje kimliği/branch/dirty gözlemi, plan revision ve geçmişi, commit bağlı worktree kaynak kaydı ve salt okunur worktree gözlemi eklendi. 10'un 14 geçişi için guard önizlemesi vardır ancak gerçek otorite olmadan gerçek geçiş yoktur. Güvenilir unknown reconciliation ve canlı tek görevli pilot açık; 12.2 tamamlanmadı.

12.2 için 14 geçişi, CAS revision, guard reddi ve terminal/tutarlı fixture gözlemiyle unknown reconciliation uygulayan ayrı fixture defteri eklendi. Gerçek iş state'i değişmez; gerçek authority ve gerçek dış etki uzlaştırma henüz yoktur. Fixture kapsamından sonra sıradaki ürün geliştirme 12.3 adaptörleridir; 12.2'nin gerçek otorite/pilot koşulları açık kalır.

12.3 kapsamında Codex/OpenCode ağsız fixture yürütücüsüne prompt ve context aktarımı, terminal olay doğrulaması ve açık komutla kurulabilen host skill eklendi. Gerçek sohbet kullanımı ve iki platformda gerçek yetkili görev/approval/usage conformance doğrulanmadı. 12.3 tamamlanmadı.

12.3 ücretsiz gerçek platform kontrolünde yerel Codex CLI 0.180.0 ve OpenCode CLI 2.6.7 sürümleri görüldü; Codex ChatGPT oturumu açık. İzole OpenCode 2.6.7 sunucusu ağsız API üzerinden paketli CodeBears skill'ini keşfetti. Her iki CLI'nın yardım çıktısında gerekli komut seçenekleri test edildi. Gerçek model görevi, hesap maliyet sınırları, iki platformun gerçek approval/usage/conformance sonuçları doğrulanmadı. OpenCode hesabında ücretsiz sağlayıcıya erişim bu kontrolde doğrulanamadı.

12.4 için ayrı fixture review/evaluation defterinde iki tur, doğrulanmış fingerprint dedup, beş bulgu uyarısı, güncel artifact/policy kontrolü ve kategori/model/provider/runtime/rubric/harness bazlı sonuç sayımı test edildi. PASS/(PASS+FAIL) dışındaki outcome ve stale iş ayrı raporlanır. Gerçek reviewer/insan otoritesi, gerçek adapter review ve canlı outcome kanıtı yok; 12.2/12.3 açıkları sürer. Sıradaki geliştirilebilir kapsam 12.5'tir; 12.4 gerçek pilot koşulları kapanmış değildir.

12.5'te yerel sürümlü usage defteri, granularity bazlı parent/child toplama koruması, UNKNOWN/coverage, kullanıcı fiyatıyla sınırlı maliyet tahmini ve OTel SDK ile yerel bellek içi span/histogram örneği eklendi. Gerçek adapter usage enstrümantasyonu ve sürekli/kalıcı OTel açık; 12.5 tamamlanmadı. 12.2–12.4 gerçek yetki ve canlı platform açıkları sürer.

12.6'da yeni deftere bağlı yerel dashboard, filtreler, grafikler, cache/coverage, fixture kalite tablosu ve JSON/token CSV indirmesi eklendi. Tarayıcıda örnek veri, aşama filtresi ve hareket azaltma kontrol edildi. Eski import defteri, gerçek fiyat/latency/adapter verisi ve tüm erişilebilirlik/cihaz testleri açık; 12.6 tamamen tamamlanmadı.

12.7'de proje sınırlı FTS5, digest/süre/iptal kontrollü yerel inceleme beyanı, güvenilmeyen referans olarak manuel handoff retrieval, Markdown anlık görüntüsü ve fixture High/Critical bulgusundan aday üretimi eklendi. SQLite asıl kaynaktır; Markdown çift yönlü senkronize edilmez. İnsan kimliği doğrulanmış değildir; gerçek review kaynakları, doğrulanabilir otorite ve uçtan uca pilot açık kalır. 12.2–12.6 canlı ortam açıkları devam eder; sıradaki planlı aşama 12.8 pilot ve paket hazırlığıdır.

12.8'de fixture pilot manuel devir, simüle recovery, fixture review/Vault ve usage ile birleştirildi. Özel npm tarball, CycloneDX SBOM, bağımlılık lisans envanteri ve yerel SHA-256 raporu için çevrimdışı hazırlık eklendi; paket mevcut bağımlılık kopyasıyla kuruldu. Gerçek pilot, gerçek yetki/review, lisans seçimi ve incelemesi, imzalı provenance ve public yayın açık. Önceki 12.2–12.7 gerçek kullanım açıkları devam eder; 12 tamamlanmadı ve 13 değerlendirmeye geçilmedi.

12 açıkları için ek çalışma: gerçek geçiş önizlemesi revision yanında spec kapsamını kontrol eder, diğer güvenilir guard'lar olmadan geçiş yapmaz. OpenTelemetry tanı örnekleri explicit komutla observation revision başına SQLite'ta saklanır; otomatik/canlı telemetri değildir. Eski kullanım defteri dashboard ve JSON'da ayrı gösterilir; yeni defterle olası örtüşme bilinmediği için toplamlara eklenmez. 12.2 gerçek geçiş/uzlaştırma, 12.3 canlı adapter, 12.4 gerçek review, 12.5 canlı/sürekli telemetri, 12.6 fiyat/latency ve kapsamlı erişilebilirlik, 12.7 doğrulanmış review kaynakları ve 12.8 gerçek pilot/yayın açık. 13 başlamadı.

12.2 ek çalışması: gerçek işte CAS ile OUTCOME_UNKNOWN → BLOCKED ve tüm nonterminal durumlardan iptal uygulanır; dış etki korunur, otomatik retry yoktur. Yeni Git worktree-add terminal başarı kaydı ve Git metadata doğrulanırsa CREATING/UNKNOWN kaydı PREPARED_NO_CHECKOUT olarak uzlaştırılır. Kanıtsız eski işlemler, belirsiz checkout, diğer state geçişlerinin güvenilir guard otoritesi ve gerçek uçtan uca pilot açık; 12.2 bütünüyle tamamlanmadı.

12.1–12.8 toplu gözden geçirme: [açık iş envanteri](stages/12-mvp-implementation/REMAINING-WORK-AUDIT.md). Yerel operatörün risk ve limits beyanıyla gerçek iş DRAFT → READY geçebilir ve seçili platforma manuel planlama devri hazırlanabilir; yürütme yetkisi verilmez. Gerçek işler için kullanıcı beyanlı agent review defteri, iki tur/fingerprint/5-bulgu uyarısı ve kaynaklı Vault adayları eklendi. Kimlik ve artifact kanıtı doğrulanmaz. Açık uygulama ve canlı test ihtiyaçları envanterde ayrı gösterilir; 12 ve 13 tamamlanmadı.

12.2–12.5 ağsız adapter çalışması: seçili Codex/OpenCode route ile salt okunur planning/review süreci için kalıcı işlem/oturum kaydı, belirsizlikte tekrar engeli ve temiz commit gözlemi eklendi. İki yerel sürecin review JSON'u tam çıktı hash'ine bağlanabilir; bu gerçek agent kimliği veya kabul ispatı değildir. Codex terminal usage alanları süreç beyanı olarak kaydedilip OTel'e bağlanır; model/sağlayıcı UNKNOWN. Gerçek CLI ağsız denemesi UNKNOWN, sentetik süreçler çalıştı. Yazmalı implementation, gerçek agent review/kimlik, canlı token kaynakları ve gerçek pilot açık.

Ağsız adapter işlem kimliği Docker konteyner etiketiyle bağlanır; işlem kaydı ile süreç sonucu arasında kesinti olursa retained konteyner terminal durumu, sabit image, ağsız/salt okunur sınırlar, output ve güncel worktree doğrulanarak uzlaştırılabilir. Eksik konteyner/kanıt veya başarısız süreç UNKNOWN kalır. Başarılı terminal konteyner yalnız kayıt yazıldıktan sonra kaldırılır; otomatik tekrar yoktur.

Araştırma sonrası 12 geliştirmesi: açık ve artifact bağlı yerel izinle Codex/OpenCode implementation süreçleri yalnız ayrılmış worktree'ye ağsız yazabilir; Git metadata ayrıca salt okunurdur. Tracked/untracked içerik ve index snapshot'ı review sürecine bağlanır, değişiklikte eski bağ reddedilir. OpenCode step olaylarından süreç-beyanlı token/cache/reasoning toplanır; eksik, yinelenen veya tutarsız veri UNKNOWN kalır. Fixture implementasyon, review ve kurtarma Docker'da test edildi. Gerçek model görevi, gerçek agent bağımsızlığı ve canlı telemetri henüz doğrulanmadı; 12 tamamlanmadı.

Ağsız route bazlı sıralı planning → implementation → review pipeline eklendi. Kullanıcının açık worktree yazma beyanıyla çalışır, plan çıktısını geliştirmeye referans olarak taşır ve hata/UNKNOWN durumunda durur. Review yapılandırılmış çıktı ve worktree snapshot'ına bağlıdır; fixture testi gerçek agent bağımsızlığı, test/deploy veya kabul değildir. Canlı model görevi ve provider verileri hâlâ doğrulanmadı.

2026-12-30 UTC gerçek ücretsiz pilotu: kullanıcı OpenCode'a giriş yaptı; katalogda DeepSeek V4.1 Flash Free, Big Pickle ve MiMo V2.6 Flash Free bulundu. Araç kullanımı engellenmiş sentetik görev bu üç açıkça ücretsiz modelde denendi; her biri `provider.free-limit` / HTTP 429 döndürdü. Hiçbir deneme terminal model yanıtı veya token usage üretmedi; agent review ve canlı usage doğrulanmadı. CodeBears gerçek hata şekli için FREE_USAGE_LIMIT/retryAfterMs ve bildirilen platform oturumu tanısı, aynı oturumun reviewer olarak reddi ve yerel JSONL inceleme komutu sağlar. Ücretli çağrı yapılmadı.

2026-12-30: Ağsız adaptörde kimliği ve terminal çıkışı doğrulanmış başarısız süreç, güncel iş revizyonunda worktree snapshot değişmemişse FAILED_NO_WORKTREE_CHANGE olur ve yeni, açık işlem denenebilir. Belirsiz veya değişiklik içeren hata UNKNOWN kalır; otomatik tekrar yapılmaz. Bu, canlı adaptör veya gerçek model doğrulaması değildir.

12.3–12.4: Ağsız pipeline açık fixOnReviewFailure seçeneğiyle ilk FAIL review sonrası worktree bağlı düzeltme ve en fazla bir ikinci review çalıştırır; düzeltme ve review sonuçları aynı güncel artifact ile bağlanır, limit ve belirsizlikler akışı durdurur. Fixture doğrulamasıdır; canlı model ve bağımsız kimlik doğrulaması açık kalır.
