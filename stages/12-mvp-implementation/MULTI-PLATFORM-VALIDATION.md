# CodeBears 0.2.0-private — Skill ve karma platform doğrulaması

2027-01-01. Kullanıcı UI/UX, mimari tasarım ve refinement skill adlarını ve dört sıradaki geliştirmeyi onayladı. Hyphocus üzerinde herhangi bir iş başlatılmadı. Tek gerçek karma pilot için ayrıca model kullanım izni verildi.

## Teslimatlar

1. On üç uzman skill ve ortak `codebears` skill'i aynı core ve profili kullanır. UI tasarım skill'i yerel HTML/prototip veya host üzerinde yetkili ve erişilebilir Figma/Stitch araçlarını kullanır; bu ortamda Figma/Stitch bağlantısı bulunmadığından dış servis çağrısı yapılmadı.
2. Manuel devirde güncel artifact, ayrı bildirilen üretici/reviewer oturum referansları ve üç aşamanın kaydı gerekir. `manual-complete` gerçek yerel testi çalıştırır ve başarılı güncel PASS review ile AWAITING_HUMAN durumunu oluşturur. `job-accept` açık kullanıcı kararını kaydeder. Review kaynağı USER_REPORTED olarak korunur.
3. `LiveExecutionAdapter` core sözleşmesi, Codex ve OpenCode uygulamalarıyla ortak aşama, işlem, test, review ve kabul akışını kullanır. OpenCode 2.6.7 yolu açık provider/model ile `run --standalone --format json` kullanır. Geçici tool izinleri ve shell kısıtları kullanılır; bunlar işletim sistemi sandbox'ı iddiası değildir.
4. `run-job` her aşamayı sırasıyla seçilen route'a verir. Model izinleri ve limitleri korunur; kota ve UNKNOWN sonucu otomatik fallback olmadan durdurulur. Eski Codex-only komut ve eski kayıtlar uyumludur.

## Gerçek karma pilot

| Aşama | Runtime | Sonuç |
|---|---|---|
| Planlama | Codex | Gerçek model, tamamlandı |
| Implementation | OpenCode `opencode/nemotron-3.5-lightning-free` | Gerçek model, tamamlandı |
| Test | Node.js | 6/6 geçti |
| Review | Codex, ayrı oturum | Gerçek model, FAIL, 1 doğrulanmış MEDIUM bulgu |
| İş sonucu | CodeBears | NEEDS_ATTENTION, revision 3; iş kabul edilmedi |

Reviewer, slug dönüşümünün PRD'deki ASCII sınırını aşarak `É` karakterini de küçük harfe çevirdiğini buldu. Testlerde bu örnek yoktu. Tek onaylı pilotta üç model aşaması çalıştı; ikinci bir gerçek model çağrısı/düzeltme başlatılmadı. İki turlu karma workflow ve olumlu/olumsuz kabul fixture testleriyle kapsanır. Bu, karma yürütmenin ve hatalı iş kabulünü önleme davranışının gerçek kanıtıdır; üretilen sentetik özellik kabul edilmiş değildir.

İş kimliği `c68032e9-4863-42c8-84b9-2858e77d8314`, artifact `b0ccb4b1ac8010f0df8999c4174e3f57d30166010ccb9ed9b791acbbd66661de`. Üç ayrı oturumdan 220.914 input, 7.409 output ve 193.907 cache read token raporlandı. Dashboard gerçek runtime sırasını Codex/OpenCode/Codex olarak gösterdi. Ücret/fatura verisi doğrulanmadı.

Pilot kanıtları `C:/Users/Tolga/Documents/ChatGPT/CodeBears/codebears-mixed-pilot-1798799137` altındaki `pilot-result.json`, `dashboard-report.json`, profil SQLite defteri ve worktree içindedir.

## Ürün test ve paket doğrulaması

- 104/104 ürün testi geçti. Karma rota, manuel kabul, kota duruşu ve OpenCode ile iki tur için 4/4 hedefli test ayrıca son build üzerinde yeniden geçti.
- `codebears-local-workstation-0.2.0-private.tgz` bağımlılıkları içeren tek özel pakettir; boş kurulum dizininde ve boş cache ile ağsız kuruldu. `init` çalıştı ve paket içinde 14 skill doğrulandı.
- Final paket SHA-256: `9775384183b497ed6717e728d2f6a9ef4ef1e288eac3b7b5f5d1ceb66227057d` (2.045.982 bayt). Yerel konumu pilot klasörünün `final-release` altındadır.
- Kullanıcı hesabındaki yerel npm paketi 0.2.0-private sürümüne yükseltildi. Eski temel skill yedeklenerek güncellendi ve 13 yeni uzman skill başarıyla kuruldu; `codebears.cmd --help` yeni sürümü gösterdi. Harici tasarım servisleri için gerçek bağlantı doğrulanmamıştır.

OpenCode platform kaynakları: [CLI](https://opencode.ai/docs/cli/commands), [Config](https://opencode.ai/docs/config/), [Permissions](https://opencode.ai/docs/permissions), [Models](https://opencode.ai/docs/models/).
