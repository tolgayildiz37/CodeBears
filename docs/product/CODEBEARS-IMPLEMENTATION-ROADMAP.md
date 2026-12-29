# CodeBears — 12 öncesi son plan ve uygulama yol haritası

**Durum:** Plan onaylandı; 01–11 tasarımları onaylı ve 12 geliştirmesi devam ediyor. Aşağıdaki tablo hedef kapsamıdır; gerçekleşen durum için [12 checkpoint](../../stages/12-mvp-implementation/DECISIONS-AND-CHECKPOINT.md) ve [proje durumu](../../PROJECT-STATUS.md) esas alınır. 5-bulgu uyarısı onaylıdır. Tarihler/süreler belirlenmedi. [10–11 uzlaştırması ve açık kararlar](10-11-RECONCILIATION-AND-OPEN-DECISIONS.md).

| Adım | İş / çıktı | Bitiş kanıtı ve bağımlılık |
|---|---|---|
| **Kapı 0 — Plan ve pilot** | Son planı ve 12 başlangıcını kullanıcı belirlesin; ilk pilot repo/görev, host/runtime, reviewer, bütçe ve veri sınırları netleşsin. | Açık 12 talimatı ve eyleme uygulanabilir kararlar; eksik runtime kontrolü ilgili eylemi bloklar. |
| **12.1 — Paket ve core temeli** | npm dağıtım adayı, TypeScript/Node CLI; user/workspace init, profile/config, ports ve capability registry, contract semver, config migration ve local npm pack test. | **MVP temel kapsamı tamamlandı:** yerel testler ve çevrimdışı paket kurulumu geçti; platforma özgü gerçek runtime uygunluğu 12.3 kapsamındadır. npm public publish yapılmadı. |
| **12.2 — Proje ve iş** | User/workspace project registry, read-only project map/hash, seçili repo/worktree, spec/plan/job/handoff ve 10'a uyumlu state/CAS; tek görevli pilot. | **Fixture kapsamı geliştirildi:** dirty/branch, spec/plan revizyonu, worktree gözlemi ve 14 geçişli ayrı test defteri doğrulandı. Gerçek guard otoritesine bağlı durum geçişleri, gerçek unknown reconciliation ve uçtan uca pilot açık. Worktree sandbox değildir. |
| **12.3 — Chat ve iki adapter** | Seçilen host skill/CLI/MCP; Codex ve OpenCode adayları için resmi otomasyon yolu, config routing ve manuel handoff; reviewer adapter portu. Google Gemini CLI/API ve Antigravity host kayıtları; ilk runtime kapsamı kullanıcı seçimi. | **Devam ediyor:** gerçek CLI sürümü ve komut seçenekleri, ağsız OpenCode skill keşfi, fixture prompt/context aktarımı test edildi. Gerçek model görevi, iki platformda izin/approval/usage ve conformance kanıtı yok; bu kısım BLOCKED. |
| **12.4 — Review ve eval** | En fazla 2 tur, 5 confirmed High/Critical uyarısı ve dedup; warning devam; bağımsız principal ve artifact değişiminde review invalidation, başarı oranı ve kanıt. | **Fixture kapsamı test edildi:** iki tur, dedup, warning, güncel artifact gate'i ve kategorili PASS/(PASS+FAIL). Gerçek reviewer/insan kimliği, gerçek adapter review ve güvenilir outcome/acceptance kanıtı açık. |
| **12.5 — OTel ve veri** | Kullanılabilir usage alanları adapter normalizasyonu, OTel event/span/metric, local usage store, pricing ve coverage; cache read/write ayrımı. | **Devam ediyor:** yerel usage defteri, parent/child çifte sayım koruması, bellekte OTel örneği ve kullanıcı fiyatıyla tahmin test edildi. Canlı adapter enstrümantasyonu, sürekli/kalıcı telemetri ve gerçek kaynak coverage açık. CLI token/cache alanı sunmuyorsa UNKNOWN. |
| **12.6 — Dashboard** | Yerel, filtrelenebilir zengin animasyonlu grafik ve erişilebilir motion kontrolü; genel bakış, cache, iş/pipeline, model ve data coverage; CSV/JSON. | Bilinen fixture'lardan grafik/filtre/hesap bütünlüğü, data-source/unknown/currency ve reduced-motion testleri. Gerçek yoksa empty. |
| **12.7 — Vault ve retrieval** | Markdown ders adayları, insan/policy doğrulaması, proje izolasyonu ve keyword/FTS; Qdrant benchmark sonrası opsiyonel. | Kaynaklı retrieval golden fixtures, stale/poisoned/erişim testleri; otomatik güvenilir politika yazılmaz. |
| **12.8 — Pilot ve paket hazırlık** | Gerçek izinli pilot, yetkili bağımsız review/insan kararı, recovery; npm pack/install, provenance/license/SBOM ve release hazırlığı. | Karar verilmiş pilot + her zorunlu kontrol doğrulanır; eksik principal/security/gerçek kullanım BLOCKED. npm public publish ayrıca kullanıcı yetkisi. |
| **13 — değerlendirme** | Gerçek MVP ve çalışılan config'lerin bağımsız evaluation/certification değerlendirmesi. | Gerçek test/kanıt ve yetkili insan değerlendirmesi; 12 onayı otomatik sertifikasyon değildir. |

## Doğrulama stratejisi

Önce deterministic contract ve state negatif testleri; sonra CLI installer, iki platform için yetki/capability ve approval handshake; ardından ölçüm doğruluğu, iki turlu review, data visibility ve rapor UX testleri. Her platform için model/host/OS/sürüm/config ayrı kayıt. Statik tasarım doğrulaması gerçek güvenlik testi sayılmaz. Limit, sandbox veya principal kanıtı yoksa ilgili eylem fail-closed.

## MVP tamamlanma ölçütü

Seçilen kullanıcı/workspace alanında paket kurulup kayıtlı sentetik Git projesinde spec→seçili platformlarda yürütme→en fazla iki adapter review→güncel bağımsız kanıt→insan kararı izlenebilmeli; OTel/usage destekleyen kaynaklarda gerçek input/output/cache bilgisi, desteklemeyenlerde UNKNOWN doğru raporlanmalı; local filtrelenebilir grafikler veri ve coverage ile gösterilmeli. Bu uçtan uca başarı için gerçek reviewer ve gerçek platform/ortam kanıtı gereklidir. Bu ön koşullar yoksa izinli alt modüller geliştirilebilir ama tam pilot başarısı veya ürün sertifikası ilan edilmez.

## 12 başlangıç güncellemesi

Kullanıcı bu planı onaylayıp 12’ye geçilmesini istedi; ücretsiz/fixture sınırını belirledi. İlk offline dilimin gerçek kapsamı ve eksikleri [12 checkpoint](../../stages/12-mvp-implementation/DECISIONS-AND-CHECKPOINT.md) kaydındadır. Tablo plan olarak korunur; hiçbir sonraki adım yalnız kullanıcı plan onayıyla tamamlanmış sayılmaz.
