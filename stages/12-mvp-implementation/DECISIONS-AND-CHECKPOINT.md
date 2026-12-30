# 12 — Başlangıç kararları ve checkpoint

Kullanıcı son planı onayladı ve 12'yi başlatmayı istedi. Pilot: ayrı sentetik Git reposu `D:\Projects\CodeBears-Pilot`; örnek küçük fonksiyon ve test. Sentetik Git reposu oluşturuldu; temel Node testi PASS ve yerel baseline commit var. Uzak repo yok, gerçek agent pilotu çalıştırılmadı. Codex host + Codex/OpenCode adaptörleri adaydır; komutlar sistemde bulundu, erişim/hesap/gerçek güvenlik çalışması doğrulanmadı. Onay olmadan gerçek hesap veya ağ kullanılmaz.

Kullanıcı açıkça ücretsiz/fixture ile başlamayı ve ücretli çağrı öncesi sorulmasını istedi. Ücretli model/API çağrıları kapalı. Kullanıcı independent reviewer sorusuna açıklama istedi; ayrı gerçek principal ataması henüz yok ve nihai pilot ACCEPTED bloklu. Proje sahibi nihai kullanıcıdır.

İlk teslim: özel npm paket adayı, Node `node:sqlite` ile yerel kayıt ve revision koruması, Git kökü kaydı, DRAFT işi oluşturma/iptal, fixture kullanım hesaplama, beş bulgu uyarısı saf hesaplama, kullanıcı tarafından import edilmiş OpenAI/Anthropic usage verisinden sağlayıcı filtreli ilk yerel dashboard. `npm test`: 4 test geçti; npm pack ve offline local install + CLI init geçti. Bunlar gerçek adapter konformansı veya runtime güvenlik kanıtı değildir.

Bilinen sapma: Başlangıç kodu JavaScript ES modules, TypeScript ve derleyici henüz kurulmadı. Paket adı geçici/private, npm yayınlanmadı. Yol haritasında tasarlanan worktree, iki gerçek adapter, model çağrısı, gerçek kimlik/yetki, iki turlu kalıcı review motoru, host skill/MCP, OpenTelemetry, ileri rapor ve vault henüz uygulanmadı. Beş bulgu saf fonksiyonu bağımsız review/acceptance sistemi değildir.

Sonraki adım: seçilen pilot ve sandbox sınırını test edin; TypeScript projesi kurun; versiyonlu job/scope/acceptance ve guard modelini tasarlayıp test edin; agent adaptörlerini yalnız koşullu offline contract ile ekleyin; gerçek çağrılar ve bağımsız review için kullanıcı yetkisini bekleyin. `ACCEPTED` gibi güvenlik hassas geçişler henüz ürün CLI'ında yoktur.

Pilot repo ilk CLI dilimindeki `add-project` ile ayrı test çalışma alanına başarıyla kaydedildi. Sonraki adımda sentetik baseline commit ve checkout yapılmamış worktree oluşturuldu; gerçek izolasyon henüz doğrulanmadı.

## TypeScript ve roadmap devamı

Kullanıcı aynı sohbette 12'ye devam, TypeScript yapılandırması, Docker testleri ve belirtilen GitHub deposuna commit/push istedi. Ücretli API çağrısı öncesi sorma koşulu sürüyor. Kaynaklar TypeScript `.mts` biçimine geçirildi; strict derleme ve sabit TypeScript/Node tip bağımlılıkları, npm lockfile ve Docker test tanımı eklendi. Konfigürasyonda planning/implementation/review route tercihleri yerel kaydedilir; ücretli çağrı ve agent execution kapalıdır. Adapter arayüzü ve `DisabledAdapter` yalnız bloklu iskelet; gerçek adapter değildir. DRAFT task için scope ve acceptance kriterleri revision kontrollü saklanır; READY/ACCEPTED aktive edilmedi. OpenTelemetry veya gerçek review hâlâ yok.

Proje haritalamanın ilk dilimi, Git'in listelenen dosya isimlerini salt okunur sunar; `.env`, anahtar uzantıları, ignored dosyalar ve symlink'ler dışlanır. Dosya içerikleri analiz edilmez ve bu harita tam bir proje anlayışı veya sandbox değildir. User/workspace konfigürasyonu çalışma alanı kökü başına ayrı tutulur; policy ve gerçek izin enforcement henüz uygulanmadı.

Spec içeren DRAFT işleri için sürümlü ve hash'li taslak handoff üretimi eklendi. Bu yalnızca aynı verinin taşınabilir görünümüdür; gerçek platformların bağlantısı, insan onayı, secret redaksiyonu veya yetkilendirme kanıtı değildir. Handoff çıktısındaki kullanıcı verilerinin paylaşımı kullanıcı kapsamıyla sınırlıdır.

TypeScript paketi `npm pack` ile oluşturulup ayrı bir test dizinine çevrimdışı kuruldu ve kurulu CLI ile `init` çalıştırıldı. GitHub HTTPS deposuna push denemesi kayıtlı kimlik bilgisi bulunmadığından başarısız oldu; yerel commit'ler korunuyor. Model API çağrısı yapılmadı.

## SSH, worktree ve fixture review güncellemesi

Windows OpenSSH ve ssh-agent yetkili oturumda GitHub kimlik doğrulamasını sağladı; Git'e Windows OpenSSH açıkça seçilerek `main` dalına commit'ler push edildi. Önceki hata, farklı SSH istemcisi ve kısıtlı oturumun agent erişiminden kaynaklandı; kullanıcının anahtarı eksik değildi.

`prepare-worktree` komutu DRAFT iş ve HEAD commit'i olan Git deposu için CodeBears workspace altında `--no-checkout` worktree oluşturur; çağrı öncesi SQLite kaydı CREATING olur, belirsiz sonuç UNKNOWN kabul edilir ve iş başına ikinci kayıt reddedilir. Bu checkout yapılmamış worktree'dir; kaynak içermez, sandbox değildir ve ajan çalıştırmaz. Silme, cleanup, güvenli checkout, yetkilendirilmiş otomasyon ve recovery henüz uygulanmadı. Sentetik pilot için yerel `4fc1c8c` başlangıç commit'i oluşturuldu; ayrı workspace'te bu commit'e bağlı checkout yapılmamış gerçek worktree hazırlığı agent/model çalıştırmadan doğrulandı.

Codex/OpenCode argüman önizlemesi belgelenen CLI komutlarının çalıştırılmayan temsili kaydıdır. Kurulu Codex CLI 0.180.0 ve OpenCode 2.6.7 sürümleri kontrol edildi; gerçek agent çağrısı ve conformance yapılmadı. SQLite fixture review defteri iki turu ve beş tekil High/Critical uyarısını test eder; gerçek reviewer kimliği, gerçek review, insan onayı veya acceptance kanıtı değildir. Ücretli çağrı kapalı kalır.

## Ağsız checkout ve bağımsız review guard

`checkout-snapshot` kayıtlı Git common dir'i salt okunur bağlayıp kullanıcı tarafından seçilen sabit yerel imajda ayrı bir Git klonu checkout eder. `--network none`, salt okunur kök, non-root, `cap-drop ALL`, no-new-privileges, PID/bellek/CPU sınırları ve sınırlı mount kullanılır. Sentetik pilot commit'i için gerçek Docker checkout'u doğrulandı; başka bir izole koşuda ağ arayüzü, Docker soketi ve root yazma kısıtı test edildi. Bu, linked worktree checkout'u, imajın güvenilirliği veya gerçek agent güvenlik konformansı kanıtı değildir. Başarısız/timeout checkout UNKNOWN ve otomatik retry kapalıdır.

Review guard farklı producer/reviewer, yetkili kimlik otoritesi, güncel artifact/policy, PASS ve en fazla iki turu kontrol eder. Kimlik otoritesi varsayılan olarak reddeder; yalnız testte fixture otoritesi kullanıldı. Guard ACCEPTED kararı vermez. Gerçek yetkili kimlik broker, reviewer ataması ve insan onayı yoktur.

Codex/OpenCode CLI biçimini taklit eden iki fixture script'i etiketli, ağsız Docker imajında ayrı süreç olarak çalıştırıldı ve sentetik terminal event'leri doğrulandı. Bu script'ler gerçek CLI veya model değildir; imaj etiketi güvenilirlik kanıtı değildir. Gerçek platform adaptörü çalıştırması, izolasyon conformance ve kullanıcı hesabı/ücretsiz maliyet kanıtı hâlâ açık; ücretli çağrı yapılmadı.

Güncel doğrulama: `npm test` 6 test PASS; Docker içerisinde derleme/unit testleri PASS; `npm run test:docker` sentetik repo için checkout ve her iki fixture sürecini PASS olarak çalıştırdı. Ayrı konteyner kontrolünde `network none`, Docker socket yokluğu ve salt okunur kök kontrol edildi. Testler gerçek CLI conformance veya gerçek reviewer doğrulaması değildir.

Linux x64 probe imajında resmî npm paketleri `@openai/codex@0.180.0` ve `@opencode/cli@2.6.7` kuruldu; `adapter-probe` ağsız Docker'da yalnız `--version` çağrısıyla iki ikiliden sürüm çıktısı aldı. OpenCode paketindeki kurulum betikleri çalıştırılmadığı için paketlenmiş Linux x64 baseline ikilisi açıkça seçildi. İmaj/ikili özgünlüğü, hesap erişimi, gerçek görev çalıştırma veya güvenlik uygunluğu doğrulanmadı. Bu gözlem gerçek platform adapter görev yürütmesinin tamamlandığı anlamına gelmez.

## Bağlı worktree checkout ve 01–04 kaynakları

Kullanıcı bağlı worktree, gerçek adapter ve bağımsız review kapsamını sürdürmemizi ve 01–04'ü stages altında göstermemizi istedi. `checkout-linked`, yalnız boş hazırlanmış linked worktree ve onaylı nesne modları için Git common dir'i salt okunur ve yalnız ilgili worktree metadata/dizinini yazılabilir bağlayarak Docker'da `read-tree` çalıştırır. Ağ kapalı, non-root, root salt okunur ve yetkiler kısıtlıdır. Test fixture'da dosya mevcut, bağlı Git worktree durumu temiz; symlink/submodule reddi tasarlanmıştır. Kullanıcı imajının güvenilirliği, adversarial izolasyon testi, gerçek agent authorization ve recovery hâlâ açık. 01–04 girişleri kataloglara bağlantı ve SHA-256 içerir; kullanıcı onaylı kaynak kopyaları değiştirilmedi.

Bağlı worktree checkout ve symlink içeren commit'in reddi Docker entegrasyon testinde PASS. Gerçek Codex/OpenCode komut biçimleri ve ağsız Docker runner için platform adapter sınıfı eklendi; varsayılan yetki otoritesi reddeder, testte yetki/çıktı fixture'dır. Gerçek CLI sürüm probe'u dışında canlı model, ödeme, gerçek principal veya gerçek review çalıştırılmadı. OpenCode terminal event yorumlaması ve gerçek platform conformance ayrıca doğrulanmalıdır. 01–04 için 32 kaynak hash kontrolü PASS. `ACCEPTED` ve gerçek yetkilendirme hâlâ etkin değildir.

`D:\Projects\CodeBears-Pilot` üzerindeki sentetik baseline commit'inden ayrı bir bağlı worktree hazırlandı ve Docker ile checkout edildi; worktree'de `math.mjs` bulundu, Git durumu temizdi ve `node --test math.test.mjs` PASS oldu. Bu sonuç gerçek agent çalıştırma, image provenance veya adversarial sandbox konformansı değildir.

## Review agent ve insan kararı fixture

Kullanıcı review'leri seçilen agent'ın yapmasını istedi. Ayrı agent isimleri gerçek principal bağımsızlığı kanıtı değildir; güvenilir üretici/reviewer ve insan kimliği, review/karar evidence sağlayıcısı seçilip uygulanmadı. Varsayılan otoriteler reddeder; gerçek agent review ve ACCEPTED halen BLOCKED. Ücretli/model API çağrısı yapılmadı.

İki tur sınırıyla fixture review başlatma/bitirme ve fixture insan karar komutları kalıcı kayıt üretir; agent referansları eşitse, artifact/policy veya iş revision'ı değişmişse reddeder. Fixture kararı hiçbir zaman gerçek ACCEPTED üretmez. `evaluateIndependentReview` identity yanı sıra review evidence otoritesini; `evaluateHumanApproval` insan kimliği ve karar kanıtını denetler. Bu fonksiyonlar gerçek yetki otoritesi veya 10 durum makinesi CAS geçişi yerine geçmez.

Ağsız Docker'da gerçek Codex/OpenCode CLI görev denemelerinde kullanıcı hesabı/model erişimi bulunmadığından UNKNOWN sonucu beklenip doğrulandı; otomatik retry yapılmaz. Kaynak testlerinin ve Docker fixture testlerinin sonucu gerçek platform üretim konformansı veya bağımsız kimlik kanıtı değildir.

## GitHub PR kanıt adaptörü

Kullanıcı ayrı GitHub bot reviewer hesabının henüz olmadığını ve fixture ile devam edilmesini istedi. Kullanıcının deposunda public salt okunur aramada açık PR sayısı 0 görüldü; PR veya review oluşturulmadı. `github-review-evidence` için GitHub HTTPS read-only adaptörü eklendi: PR repo/head/producer, ayrı bot ve user ID, en güncel onaylar, GitHub izinleri ve ikinci head okuması kontrol edilir; yetki/bağlantı/eksik kanıtta BLOCKED. Token yalnız işlem ortamından alınır, dosyaya yazılmaz.

Bu veri yalnız anlık GitHub hesap/PR kanıtıdır. `Bot` tipi gerçek agent çalıştırma bağını veya `User` tipi insan varlığını kanıtlamaz; `agentExecutionBound`, `reviewerAgentVerified`, `humanPresenceVerified`, `acceptanceGranted` false, yeniden doğrulama şartıdır. Fixture testleri gerçek GitHub hesabı veya kimlik kanıtı olarak sunulmaz. Agent yürütme kanıtı, güvenilir reviewer/human principal broker, 10 gate'lerine atomik bağlantı, gerçek kayıt ve API erişimi hâlâ açık; 12 tamamlanmadı. [GitHub PR reviews](https://docs.github.com/en/rest/pulls/reviews) · [collaborator permissions](https://docs.github.com/en/rest/collaborators/collaborators).

## Manuel platform devri

`jobs`, `manual-packet` ve `manual-record` komutları eklendi. Kullanıcı planning, implementation ve review aşamalarını sırayla seçilen platformlarda elle çalıştırabilir; her özet sonraki pakete taşınır. Kayıtlar spec revision'ına bağlıdır; spec değişirse önceki aşamalar yeni revision için tekrar kaydedilir. Kayıt kullanıcı beyanıdır, agent çalıştırma/bağımsız review/insan onayı doğrulaması değildir ve ACCEPTED vermez. Gerçek platform otomasyonu, OTel, gelişmiş raporlar ve vault açık kalır.

`vault-add` ve `vault-search` ile kaynaklı, proje bazında ayrılmış ders adaylarının SQLite kaydı ve basit kelime araması eklendi. Adaylar otomatik olarak güvenilir policy veya prompt yapılmaz. Markdown saklama, onay yaşam döngüsü, tam metin indeksleme, golden retrieval testleri ve context entegrasyonu açık kalır.

## 12.1 yetenek listesi

Yol haritası sırasına dönülerek `capabilities` komutu ve 1.0.0 sürümlü yerel yetenek sözleşmesi eklendi. Runtime rotaları, manuel devir, sınırlı CLI sürüm probe'u ve henüz sağlanmayan otomatik yürütme ve review bilgileri ayrıdır. Liste platform kurulu veya uyumlu iddiasında bulunmaz. Gerçek capability tespiti ve 12.1'in diğer kabul kriterleri açık kalır.

## 12.1 yapılandırma geçişi

Sürüm 1 yapılandırmaları sürüm 2 biçimine doğrulanarak geçirilir; ayarlar ve bilinmeyen alanlar korunur. Salt okuma diski değiştirmez; `migrate-config` veya `set-route` yazma öncesi eski içeriği ayrı yedekler. Geçersiz veya bilinmeyen sürüm reddedilir, CodeBears içi eşzamanlı yazımlar kilitle sınırlanır. Kilit dış editörleri yönetmez ve kesinti sonrası elle kontrol gerektirebilir.

## 12.1 temel kapsam kapanışı

`init --scope user` ve `init --scope workspace --path <dizin>` kendi profil/config/veri alanlarını oluşturur; sonraki komutlarda kapsam seçimi açık yapılır. Tekrar init ayarları korur, yanlış kapsam reddedilir ve `--home` geriye uyumludur. Kapsamlar arasında otomatik ayar devralma yoktur; her biri bağımsız profildir. TypeScript CLI, versioned adapter portu/capability listesi, config migration ve npm pack ile çevrimdışı install kullanımı doğrulandı. Seçilmiş çekirdek modüllerin adapter bağımlılığı testi eklendi. 12.1 MVP temel kapsamı tamamlandı; 12.2 sırada. Bu kapanış gerçek platform konformansı veya npm public yayını anlamına gelmez; bunlar sırasıyla 12.3 ve 12.8 kapsamındadır.

## 12.2 proje ve iş ilerlemesi

Proje haritası kayıtlı Git kökü/ortak metadata kimliği, branch, dirty ve status hash'ini kontrol eder; dosya içerikleri okunmaz. Worktree yalnız sabit commit'i kullanır, kaynak branch/dirty gözlemini kaydeder ve kaydedilmemiş değişiklikleri içermez. `worktree-status` salt okunur gözlemdir; UNKNOWN durumunu çözmez veya tekrar denemez. `set-plan`, plan/spec CAS ve revizyon geçmişi eklendi; spec değişimi geçerli planı geçersizleştirir. Mevcut eski kayıtlar için silinmiş geçmiş geriye dönük üretilemez. 10'un 14 geçişi ve guard'ları önizlenir; henüz güvenilir otorite ile gerçek state transition/CAS etkin değildir. Gerçek unknown-outcome reconciliation ve uçtan uca canlı pilot da açık olduğundan 12.2 tamamlanmış sayılmaz. Kullanıcının bot reviewer hesabı yoktur ve fixture ile devam talimatı geçerlidir.

### Fixture durum geçişi ve uzlaştırma

Ayrı fixture defterinde 10'un 14 geçişi, transactional CAS, eksik guard ve stale revision reddi, iptalde unknown etkinin korunması test edilir. Simüle edilmiş etki UNKNOWN ise yalnız terminal ve tutarlı fixture gözleminden sonra ABSENT/COMPLETED olarak kaydedilir; ABSENT olmadan retry yolu ve COMPLETED olmadan review yolu açılmaz. Bu test verisi gerçek hedef sistemin otoriter durumunu, agent kimliğini veya insan onayını doğrulamaz; gerçek iş state'i ve ACCEPTED değiştirilmez. 12.2 fixture geliştirmesi test edildi; gerçek guard otoritesi, gerçek dış etki uzlaştırma ve canlı pilot açık kalır. 12.3 geliştirmesi bu açıklar takip edilerek yürütülebilir.

## 12.3 adaptör ve host skill ilerlemesi

Codex stdin ve OpenCode stdin üzerinden geçici prompt eki ile görev/context aktarımı ağsız fixture süreçlerinde test edildi; OpenCode son `step_finish.part.reason=stop` yoksa UNKNOWN kalır. Üretim CLI yürütmesi varsayılan yetki otoritesiyle kapalıdır; gerçek görev, kullanım/approval ve izin konformansı doğrulanmadı. Kullanıcı açıkça çağırırsa `install-host-skill` ortak kullanıcı skill dizinine paketlenmiş CodeBears skill'ini yazar; mevcut farklı dosyayı korur. Host uygulamalarında keşif ve gerçek sohbet entegrasyonu test edilmedi. Çevrimdışı npm pack/install ve izole skill kurulum testi geçti. 12.3'ün gerçek iki platform conformance koşulları açık kalır. Kaynaklar: [Codex entegrasyonu](https://developers.openai.com/blog/codex-as-a-platform), [OpenCode CLI](https://opencode.ai/docs/cli/commands/), [OpenCode skill](https://opencode.ai/docs/skills/).

Skill creator `quick_validate.py`, yerel Python ortamında PyYAML bulunmadığı için çalışmadı; frontmatter ve kurulum/çakışma kontrolleri Node testinde doğrulandı. Bu sınırlama gerçek host davranışı için kanıt değildir.

### Ücretsiz gerçek platform gözlemleri

Windows host üzerinde Codex CLI 0.180.0 ve ChatGPT oturumu, OpenCode CLI 2.6.7 sürümü gözlendi; OpenCode sürümü kullanıcı verilerinden ayrı XDG dizinleriyle okundu. Ağsız Linux konteynerinde aynı sabit sürümlerin gerçek CLI yardım seçenekleri ve OpenCode 2.6.7 `/api/skill` sonucunda CodeBears skill keşfi test edildi. API'nin ilk boş yanıtı yükleme devam ederken alındığından test sınırlı süre keşfi bekler. Hiçbir model veya ücretli API çağrısı yapılmadı. Bu yalnız belirtilen Linux image/config için skill keşfi ve CLI biçimi kanıtıdır; canlı task, Windows host sohbet davranışı, ücret/abonelik kapsamı, approval/usage veya güvenlik konformansı değildir. OpenCode ücretsiz provider erişimi doğrulanamadı; Codex ChatGPT oturumu kendi başına ücret veya kredi kullanılmayacağını garanti etmez. [OpenCode skills](https://opencode.ai/docs/skills/) · [OpenCode API](https://opencode.ai/docs/build/api) · [Codex usage](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan).

## 12.4 fixture review ve değerlendirme

`fixture-eval-start`, `fixture-eval-round`, `fixture-eval-finish` ve `fixture-eval-report` ayrı test defteridir. İki review turu, son adjudication'a göre farklı High/Critical fingerprint sayımı, uyarı/critical bilgisi, first/continued/resolved, hatalı pozitif ve disputed ayrımı, artifact/policy ve iş revision kontrolleri test edildi. PASS yalnız güncel fixture review ve fixture gate'lerle kaydedilir; review-2 sonrası farklı artifact BLOCKED olur. Rapor kategori, model/sürüm, provider, runtime, rubric ve harness'a göre ayrılır; payda yalnız fixture PASS+FAIL, stale ve diğer durumlar ayrı sayılır. Sonuç model sertifikasyonu veya gerçek kabul değildir. 12.2 gerçek geçiş/uzlaştırma, 12.3 gerçek yetkili platform görevi ve 12.4 gerçek bağımsız reviewer/insan kararı açık kalır. Ücretli çağrı yapılmadı.

## 12.5 OTel ve kullanım verisi ilerlemesi

`usage-record` ile USER_IMPORTED/FIXTURE kaynaklı kullanım, kimlik ve revision kontrollü yerel deftere kaydedilir. `usage-report` hiyerarşide en geniş kayıtlı toplamı seçip alt kayıtları dışlar; üst toplamın kapsamı sağlayıcı kanıtıyla doğrulanmış değildir. Kısmi/unknown alanlar ve coverage ayrı gösterilir. `otel-sample` resmi SDK ile iş/aşama/usage span ve çağrı ölçeğinde input/output histogramını yalnız bellekte üretir; prompt/veri içeriği gönderilmez. `usage-price` kullanıcı sağladığı geçerli oranlarla tam sınıflandırılmış tek çağrı için fatura olmayan tahmindir. Eski import/dashboard defteri henüz birleştirilmedi. 12.3 canlı adapter usage akışı, sürekli/kayıtlı OTel exporter ve gerçek kaynak konformansı yoktur; 12.5 tamamlanmadı. 12.2–12.4 gerçek yetki ve canlı review açıkları sürer. Ücretli model çağrısı yapılmadı.

## 12.6 dashboard ve raporlama

Yeni kullanım defteri yerel dashboard'a bağlandı; proje/iş/provider/model/aşama/kaynak ve UTC kayıt zamanı filtreleri, günlük/aşama grafiği, çağrı yoğunluğu, cache/coverage, fixture değerlendirme tablosu ve filtreli JSON/token CSV eklendi. Üst/alt toplam seçimi filtrelemeden önce yapılır; kırılımı bilinmeyen üst toplamlar boyut filtresinde hariç tutulup sayılır. CSV hücrelerinde formül öneki korunur. Örnek veriyle tarayıcı görünümü, review filtresi ve hareket azaltma kontrol edildi; API testleri filtre, eksik veri, Host/GET ve indirme durumlarını kapsar. Eski import defteri ayrı kalır; gerçek fiyat, latency, canlı adapter verisi ve kapsamlı cihaz/erişilebilirlik doğrulaması açık. 12.6 tüm kabul kriterleri tamamlandı sayılmaz; 12.2–12.5 canlı entegrasyon açıkları sürer.

## 12.7 Vault ve retrieval — yerel/fixture kapsamı

SQLite asıl kaynaktır; FTS5 indeksinin eski kayıtlardan oluşturulması ve yeniden kurulması, proje sınırı, literal sorgu, kaynaklı ders adayları ve Markdown anlık görüntüsünün üzerine yazılmaması uygulanır. Kullanıcı beyanı olan yerel inceleme digest, geçerlilik süresi ve iptalle izlenir; sadece güncel beyanlı adaylar manuel handoff'a güvenilmeyen referans olarak girer. Fixture review'da confirmed High/Critical bulgular kaynaklı, aynı fingerprint için tekrarlanmayan aday üretir. Zararlı metin testleri bunun güvenilir policy sayılmadığını doğrular; talimat enjeksiyonuna karşı tam koruma veya gerçek insan kimliği ispatlanmaz. Gerçek review adaptörü ve doğrulanmış otorite, gerçek öğrenme akışı, çift yönlü Markdown ve Qdrant değerlendirmesi açık; 12.2–12.6 canlı ortam açıkları sürer. Sıradaki planlı aşama 12.8'dir.

## 12.8 Pilot ve paket — yerel/fixture hazırlığı

Fixture pilot manuel Codex → OpenCode → Codex devir kayıtlarını, güncel spec, fixture review'dan aday ders, token özeti ve OUTCOME_UNKNOWN sonrası terminal fixture gözlemini birleştirir; gerçek iş DRAFT kalır. `release:prepare` private tarball, npm lockfile tabanlı CycloneDX SBOM, lisans metadata envanteri ve SHA-256 raporunu mevcut boş dizine offline üretir. Rapor imzasız ve yerel beyandır; build/source eşliği doğrulanmaz. Paket testi mevcut node_modules kopyasıyla çevrimdışı kurulum yapar, temiz cache'ten bağımlılık indirilmesini kanıtlamaz. Proje lisans kararı, üçüncü taraf lisans uygunluğu, imzalı provenance, gerçek pilot ve önceki aşamaların canlı koşulları açık; public yayın için ayrıca kullanıcı yetkisi gerekir. 12 tamamlanmadı; 13 başlamadı.

## 12 açıkları — ek çevrimdışı çalışma

`transition-check` DRAFT → READY için yalnız mevcut spec ve revision guard'larını yerel veriden değerlendirir; diğerleri UNKNOWN kalır, gerçek state değişmez. `otel-capture` ve `otel-history`, SDK tanı örneklerini observation/revision başına SQLite'a kaydeder; güncel revision değişirse kayıt reddedilir, tekrar capture aynı kaydı çoğaltmaz. Bu canlı model çağrısı veya sürekli exporter değildir. Dashboard eski import defterini yeni defterden ayrı gösterir ve JSON'a ekler; kimlik/ölçek ve olası örtüşme bilinmediğinden toplamaz; model/aşama filtrelerinde eski veriyi dışlar. CSV yalnız yeni defteri kapsar. Önceki canlı otorite/adapter/review/pilot ve release açıkları sürer.

## 12.2 — gerçek iş ve sınırlı yerel uzlaştırma

Gerçek iş defterinde OUTCOME_UNKNOWN → BLOCKED CAS/revision ve event kaydıyla uygulanır. Bütün sonlanmamış durumlarda CAS iptal mümkündür; worktree ve UNKNOWN etkiler silinmez, iptal çalışan harici sürecin durduğunu kanıtlamaz. Yeni Git worktree-add başarılı terminal dönüşünden sonra kalıcı başarı kaydı yazar; `worktree-reconcile`, CREATING/UNKNOWN kaydını sadece bu kayıt ve yerel kayıtlı detached Git worktree/commit, dizin ve index koşulları uyuşuyorsa PREPARED_NO_CHECKOUT'a taşır. Bu checkout veya otomatik tekrar değildir. Eski kayıtsız işlemler, checkout ve belirsiz/çelişkili kanıt çözümlenmez. READY/RUNNING/review/acceptance gibi diğer gerçek geçişler için yetkili policy/principal, ortam ve güncel kanıt kontrolleri yok; 12.2 tüm kabul koşulları tamamlanmadı.

## 12.1–12.8 toplu inceleme ve manuel akış

Yerel operatör beyanıyla LOCAL_MANUAL_PLANNING_V1 altında DRAFT → READY gerçek CAS geçişi eklendi. Spec/proje/revision ve süre/işlem/sıfır maliyet bağlanır; risk beyanı bağımsız doğrulanmış değildir, READY yürütme yetkisi vermez. Manuel handoff ve Git worktree hazırlığı READY ile de kullanılabilir; spec/plan güncellenirse DRAFT'a dönülür ve eski hazırlık geçersizleşir. Gerçek işte agent review'ları kullanıcı beyanı olarak iki tur, fingerprint sayımı ve beş bulgu uyarısıyla saklanır; Vault High/Critical adayları kaynaklı ve güvenilmezdir, yanlış pozitif olursa eski ders incelemesi STALE olur. Gerçek agent kimliği ve artifact doğrulanmaz. Her aşamanın uygulama ve dış bağımlılık açıkları [envanterde](REMAINING-WORK-AUDIT.md).

## Ağsız adaptör, review bağlama ve usage

12.2–12.5: READY iş ve temiz bağlı checkout için seçilen Codex/OpenCode route'u ile sadece planning/review süreçleri ağsız salt okunur Docker'da başlatılır. Her çalıştırma kalıcı işlem/session ID, sabit image, revision ve gözlenen Git commit ile tutulur; RUNNING/UNKNOWN başka denemeyi engeller, iptal veya revision değişikliği sonucu STALE yapar. Kod çıktısı saklanmaz; hash'i kaydedilir. Ayrı planning/review süreçleri ve tam çıktı hash'i eşleşirse yapılandırılmış review kullanıcı-beyanlı deftere/Vault'a kaydedilir; aynı review süreç ID'si iki kez kullanılamaz. Hash yalnız commit ID'sine bağlıdır, dosya içeriği veya bağımsız model kimliği değildir. Codex terminal input/output/cache değerleri varsa süreç beyanlı, model/provider UNKNOWN turn toplamı ve yerel OTel tanısına aktarılır; tekrar import idempotent. OpenCode usage UNKNOWN. Fixture ile çalıştırma ve gerçek Codex CLI ağsız UNKNOWN testleri canlı model çalışması, sandbox sertifikasyonu veya bağımsız review kabulü değildir. Yazmalı implementation, gerçek agent/identity doğrulaması ve canlı veri açık.

Ağsız adapter işlem kimliği Docker konteyner etiketiyle bağlanır; işlem kaydı ile süreç sonucu arasında kesinti olursa retained konteyner terminal durumu, sabit image, ağsız/salt okunur sınırlar, output ve güncel worktree doğrulanarak uzlaştırılabilir. Eksik konteyner/kanıt veya başarısız süreç UNKNOWN kalır. Başarılı terminal konteyner yalnız kayıt yazıldıktan sonra kaldırılır; otomatik tekrar yoktur.

## Ağsız implementation, içerik bağlama ve OpenCode usage

Kullanıcının `adapter-offline-authorize-write` beyanı job revision, bağlı worktree ve içerik snapshot'ına bağlıdır. `adapter-offline-run implementation` sıfır ağ/maliyet limitiyle worktree'ye yazar; `.git` dosyası ayrıca salt okunur mount edilir. Codex implementation için workspace-write sandbox parametresi kullanılır. Snapshot commit, Git index/durum ve tracked/untracked içerikleri hash'ler; ignored dosya, symlink, hardlink veya boyut limiti aşıldığında güvenli şekilde durur. Reviewer öncesi/sonrası ve güncel snapshot eşleşmelidir. Docker kesintisinde terminal kayıt ve mount kontrolleriyle aynı kapsamda uzlaştırma yapılır; kanıt yoksa UNKNOWN kalır. OpenCode step token alanları kaynak bildirimi olarak, benzersiz step ID ve tutarlılık kontrolleriyle toplanır. Resmi kaynaklar [araştırmada](PLATFORM-IMPLEMENTATION-RESEARCH.md). İmaj güveni, gerçek model/agent bağımsızlığı ve canlı görev sonucu test edilmedi.

## Ağsız sıralı pipeline

`adapter-offline-pipeline` açık write beyanı, bağlı worktree ve config routing ile planning → implementation → review zincirini başlatır. Planning JSONL çıktısı implementation'a güvenilmeyen veri olarak eklenir. Aşamalardan biri UNKNOWN/hata ise kalanlar başlamaz; review yalnız süreç çıktısı ve worktree snapshot eşleştiğinde kaydedilir. Fixture'da Codex planning → OpenCode implementation → OpenCode review test edilir; test/deploy çalıştırıldığı veya gerçek model/kimlik doğrulandığı iddia edilmez.

## 2026-12-30: gerçek ücretsiz OpenCode denemesi

Kullanıcının OpenCode girişi CLI tarafından görüldü ve `opencode models --standalone` ücretsiz modelleri listeledi. Yalnız sentetik JavaScript görevi ve araçları reddeden pilot yapılandırmasıyla üç açıkça ücretsiz model (DeepSeek V4.1 Flash Free, Big Pickle, MiMo V2.6 Flash Free) ayrı denendi. Üçü `provider.free-limit`, HTTP 429 ve sağlayıcı retryAfterMs döndürdü; tamamlanmış model çıktısı veya kullanım tokenı yoktur. Ücretli modele geçilmedi. Gerçek yanıt şekli `adapter-inspect-output` ve adaptör tanılarında FREE_USAGE_LIMIT olarak işlenir; mesaj/response gövdesi saklanmaz. Platformun bildirdiği oturum ID'si saklanır, aynı runtime/aynı oturum reviewer olarak reddedilir; bu farklı kimlikleri veya gerçek review'u kanıtlamaz. Pilot JSONL yalnız yerel sentetik çalışma alanındadır, credential içerikleri repo veya rapora aktarılmadı. Kotanın açılma zamanı sağlayıcıya bağlıdır; gerçek görev/review/usage doğrulaması açık.
