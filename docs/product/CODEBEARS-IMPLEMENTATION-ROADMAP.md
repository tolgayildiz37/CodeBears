# CodeBears — Güncel uygulama yol haritası

**Durum (2026-12-31):** Kullanıcı ilk MVP için Codex, ayrı oturum + güncel kod + gerçek test + insan onayı ve özel yerel npm paketi kararlarını onayladı. 01–11 tasarımları uzun vadeli referans olarak geçerlidir. 12 uygulaması mevcut kod tabanıyla devam eder. PRD bölüm 31 güncel kapsamı tanımlar. Önceki uygulama hedefleri Git geçmişinde ve aşama kayıtlarında yer alır.

## 12 — Yerel MVP

| Sıra | İş paketi | Bitiş kanıtı | Durum |
|---|---|---|---|
| 12.0 | Güncel repository ve kod baseline'ını doğrula; onaylı kararları kaydet | Tek aktif kaynak, test sonucu, güncel PRD/roadmap | `12-repository` aktif kaynak olarak belirlendi |
| 12.1 | Core, proje, spec, plan, profil, paket ve Git worktree | Mevcut yerel CLI ve kayıtlar çalışır; temiz kurulum 12.7 kapsamında | Tamamlandı |
| 12.1b | PRD, teknik tasarım, dikey story | Onaylı feature belgeleri sürümlü kayıt; gereksinim referanslı story → mevcut Job; Planner/Developer/Reviewer context'i ve stale kontrolü | Tamamlandı; gerçek pilot + test |
| 12.2 | Sade yerel iş yaşam döngüsü ve kabul | Güncel iş/revision, çalışma izni, gerçek test, ayrı oturum review ve insan kararı ile ACCEPTED; FAIL/UNKNOWN bloke | Tamamlandı; gerçek pilot ACCEPTED, negatif yollar test edildi |
| 12.3 | Canlı Codex route ve iki tur | Mevcut canlı yürütücüyü kullanarak planning → implementation → test → review; ilk FAIL sonrasında bir düzeltme/test/review; sonraki negatif kontroller | Tamamlandı; üç gerçek oturum, ikinci tur fixture doğrulaması |
| 12.4 | Gerçek pilot | CodeBears normal girişinden sentetik Git görevi, ayrı oturumlar, geçen testler, güncel review, kullanıcı kararı; ardından seçili gerçek projede küçük görev | İzinli sentetik canlı pilot ACCEPTED; kullanıcı ürün repository'sinde rollout yapılmadı |
| 12.5 | Kullanım ve dashboard | Gerçek görev/run/model (mevcutsa), input/output/cache (mevcutsa), süre, hata, kullanım kaynağı ve coverage mevcut dashboard'da | Tamamlandı; gerçek dashboard API doğrulandı |
| 12.6 | Vault ve dersler | Proje kapsamlı FTS, gerçek review kaynaklı ders adayları, kullanıcı onayı ve sınırlı retrieval | Yerel MVP tamamlandı; gerçek pilot ders adayı ve arama doğrulandı, review bulgusu fixture sınandı |
| 12.7 | Yerel özel paket ve sohbet kullanımı | Mevcut npm paketi temiz yerel profilde kurulur ve host skill/CLI normal işi yapabilir; güncel dokümantasyon | Tamamlandı; tek çevrimdışı paket, yerel npm kurulum ve skill güncellemesi |

Aşamaların bitiş kanıtı gerçek normal ürün akışıdır. Fixture testleri hata ve regresyon senaryoları için kullanılabilir. Mevcut veri ve revision geçmişi korunur. Belirsiz işletim sonucunda otomatik tekrar yapılmaz; güvenli manuel kurtarma sağlanır. Ücretli çağrı açık kullanıcı izni gerektirir.

## MVP sonrası kilometre taşları

### Kullanıcı onaylı yakın geliştirmeler (2027-01-01)

| Sıra | İş | Kabul |
|---|---|---|
| 1 | Kısa CodeBears skill paketi | Tamamlandı. 13 uzman skill, yerel prototip veya erişilebilir yetkili Figma/Stitch tasarım araçları. Bu ortamda dış tasarım bağlantısı bulunmadığından dış araç yürütümü yapılmadı. |
| 2 | Manuel platformlar arası devir ve kabul | Tamamlandı. Aynı job/revision/worktree, bildirilen ayrı oturumlar, güncel artifact, gerçek test ve açık insan kabulü; fixture ve gerçek subprocess testleriyle doğrulandı. |
| 3 | Ortak canlı adaptör sözleşmesi | Tamamlandı. Codex ve OpenCode `LiveExecutionAdapter` üzerinden ortak workflow çalıştırır. |
| 4 | Karma canlı pipeline | Tamamlandı. Codex → OpenCode ücretsiz model → Codex gerçek pilotu üç aşamayı çalıştırdı, 6/6 test geçti, reviewer iş kuralı hatası buldu; job NEEDS_ATTENTION kaldı. Karma iki tur ve kota yolu fixture testlerindedir. |

Başka kullanıcı repository'sinde bu kapsam için iş başlatılmaz. Geliştirme ve doğrulama CodeBears kaynakları ve sentetik repository'lerde yapılır.

[Karma platform doğrulama raporu](../../stages/12-mvp-implementation/MULTI-PLATFORM-VALIDATION.md).

1. Claude Code, Copilot ve diğer platformlar ihtiyaca göre; OpenCode canlı implementation ve Codex review karma rotası yukarıda doğrulandı. OpenCode canlı review rolü fixture kapsamında, ayrıca canlı doğrulama ve gerçek kullanıcı repository'sinde rollout sonraki işlerdir.
2. Sprint/backlog/capacity/velocity gibi Agile yönetim otomasyonu. Hafif PRD → teknik tasarım → dikey story akışı 12.1b kapsamında MVP'ye dahil edilmiştir.
3. Gerektiğinde gelişmiş personel/skill kataloğu, model değerlendirme, sürekli OpenTelemetry, gelişmiş Vault ve paralel orkestrasyon.
4. Kurumsal principal kimliği, harici doğrulama, otomatik ileri recovery, public npm ve imzalı yayın kanıtı yalnız ilgili ürün ihtiyacı oluştuğunda. 13 bağımsız değerlendirme/sertifikasyon ayrıca ele alınır.

## MVP kabulü

PRD → teknik tasarım → dikey story akışı, Codex ile gerçek yerel iş yürütme, görevdeki kabul kriterlerinin testi, ayrı reviewer oturumu ve güncel artifact bağı, iki review sınırı, kullanıcı kabulü, kullanım kayıtları ve temiz özel paket kurulumu gereklidir. Aynı iş/artefact değişirse kanıt yenilenir. Yerel güven modeli kurumsal kimlik doğrulaması iddiası taşımaz. OpenCode kota sorunu diğer canlı platformun MVP kabulünü engellemez. Public yayına çıkma ayrı karardır.

**2026-12-31 yerel MVP teslimi:** [Kabul raporu](../../stages/12-mvp-implementation/MVP-ACCEPTANCE.md). Kullanıcının izin verdiği bir canlı sentetik pilot onaylandı; 99 ürün testi geçti, temiz özel paket kurulumu ve yerel CLI/skill doğrulandı. Ek model çağrısı yapılmadı. Ayrı kullanıcı ürün repository'sinde ilk rollout ve sonraki kilometre taşları açık kalır.

Kaynaklar: [PRD](PRD.md), [proje durumu](../../PROJECT-STATUS.md), [tarihsel checkpoint](../../stages/12-mvp-implementation/DECISIONS-AND-CHECKPOINT.md).
