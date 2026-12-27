# CodeBears — Chat entegrasyonu, platformlar arası yürütme ve review araştırması

Durum: Kullanıcının yönlendirmeleri gereksinim; 5 bulgu uyarı eşiği kullanıcı onaylı başlangıç kararıdır. Henüz kurulmuş adaptör, gerçek platform testi veya 12 uygulaması yok. 10/11 kullanıcı tarafından onaylanan tasarımlar korunur; etki analizi sonucunda gereken değişiklikler ayrıca gözden geçirilir.

## 1. Review nerede çalışır?

Kullanıcı düzeltmesi: Review işi Codex, Claude, OpenCode, Copilot, Gemini veya uygun diğer yürütme platformu üzerinden yapılır. Core'un sorumluluğu review prompt'u/model çağrısı gerçekleştirmek değil; review aşaması kuralını, hangi adapterın seçildiğini, erişim yetkisini, maksimum turu, bağımsız gerçek reviewer principal gerekliliğini, bulgu şemasını, kanıt/artifact hash'ini ve sonraki gate'i yönetmektir. Örnek: `ReviewPort.requestReview` → adapter `codex` → normalize edilmiş `ReviewResult`; core sadece sonucu doğrular ve kaydeder. Yapı, adapter tarafında review ve core tarafında vendor-neutral policy ayrımıdır. Farklı adapter/model/oturum otomatik olarak farklı ve bağımsız principal değildir; onaylı 10 kuralı geçerlidir.

## 2. İki review turu ve bulgu eşiği

Kullanıcı talebi: **en fazla 2 review turu**. Akış `development → review-1 → fix-1 → review-2 → gerekiyorsa fix-2 → dur/escalation` şeklinde olabilir. İkinci review zorunlu değildir; ilk tur yeterliyse, diğer geçerli test/bağımsızlık/onay kapıları sağlanırsa 1 turla tamamlanabilir. Review turu aynı artifact'a yönelik birlikte çalışan reviewer çağrılarından oluşuyorsa tur sayısı ve model çağrısı sayısı ayrı izlenir; 2 tur, 2 API çağrısı garantisi değildir. Varsayılan tek reviewer önerilir; paralel çok reviewer ancak açık ayar ve bütçe ile.

**Önemli sonuç:** Review-2 sonrasında yapılan fix-2 artifact hash'ini değiştirir; 10 onaylı kuralları eski review'u geçersiz kılar. İki tur limiti içinde üçüncü AI review yapılmaz. Bu yeni artifact için gerekli bağımsız güncel değerlendirme yoksa iş ACCEPTED olmaz; BLOCKED ve insana eskalasyon. Yetkili bağımsız insan değerlendirmesi mevcut politikaya ve bu işte benimsenen tur sayımı kuralına uyuyorsa ayrıca değerlendirilebilir; tanım kesinleşmeden otomatik muafiyet yok. Üçüncü review veya limit istisnası için açık kullanıcı kararı ve politika değişikliği gerekir; yeni iş açıp limiti dolanmak önerilmez. Fix-2 yoksa, review-2'nin güncel artifactı diğer kapılarla kabul edilebilir.

**Güncel karar ve öneri:** Kullanıcı bulgu eşiğinde uyarı verilip akışa devam edilmesini ve tek işten modelin kalıcı yetersiz ilan edilmemesini onayladı. Araştırma sonucu başlangıç için iş başına iki tur toplamında **5 farklı doğrulanmış High/Critical bulguda ayarlanabilir uyarı** kullanıcı tarafından onaylandı; bu evrensel standart veya model başarısızlığı değildir. Tek Critical ayrıca gösterilir. Uyarı akışı durdurmaz; mevcut bağımsız review, açık risk ve kabul gate'leri ayrı uygulanır. 10 eşiği kıyaslanmak üzere ölçülür; işin büyüklüğü ve bulguların dağılımına göre kalibre edilir. Aynı bulgu tekrarı bir sayılır. [Araştırma ve sayım kuralları](REVIEW-EVAL-AND-ROUTING-DECISIONS.md).

## 3. GSD örneği ve mevcut sohbet arayüzleri

[GSD Core mimarisi](https://github.com/open-gsd/gsd-core/blob/next/docs/ARCHITECTURE.md) platforma göre komut/skill dönüştürür: Claude/OpenCode/Copilot slash komutları, Codex skills ve Antigravity skills gibi. [GSD MCP entegrasyonu](https://github.com/open-gsd/gsd-core/blob/next/docs/how-to/connect-gsd-mcp-server.md) uygun hostların server araçları, kaynakları ve promptları üzerinden erişmesini anlatır. Önceki `gsd-build/get-shit-done` deposu arşivlenmiş ve aktif kaynağı [open-gsd/gsd-core](https://github.com/gsd-build/get-shit-done/blob/main/README.md) olarak işaretlemiştir. Next branch'deki davranış, pinlenmiş release veya CodeBears conformance kanıtı değildir.

CodeBears önerisi: **İki yönlü adaptör mimarisi**. (1) `Host/chat integration` kullanıcının zaten kullandığı host sohbetinde CodeBears skill, slash command veya MCP tools sunar; (2) `Execution/review adapter` core'un seçtiği agent CLI/SDK'yı başlatır, yapılandırılmış çıktı ve izin/onay etkileşimini aktarır. Aynı ürün her iki yönde desteklenebilir ama biri diğerini garanti etmez. Ortak MCP server isteğe bağlı giriş noktası; CLI ve platforma uygun skill/komut paketi de vardır. CodeBears merkezi state'i kendi çalışma alanında tutar, kendi chat UI'si zorunlu olmaz.

Örnek deneyim **temsili, henüz uygulanmamış**: VS Code sohbetinde `/codebears-start backend ödeme akışı` veya Codex'te `$codebears-start ...`; platforma göre gerçek skill adları/değişkenleri ve kullanım doğrulanacaktır. Skill'in görünmesi her istekte otomatik seçildiğini garanti etmez; kullanıcının açık komutu veya hostun otomatik seçimi mümkündür. [VS Code skill belgeleri](https://code.visualstudio.com/docs/agent-customization/agent-skills). VS Code dokümantasyonu yeni Copilot entegrasyonları için eski Chat Participant API'yi deprecated kabul eder ve skill+MCP yaklaşımını önerir: [VS Code chat API](https://code.visualstudio.com/api/extension-guides/ai/chat). Host bunu desteklemiyor, politika izin vermiyor veya bağlantı yoksa manuel handoff/BLOCKED; hiçbir hosta genel destek iddia edilmez.

## 4. Resmî entegrasyon yüzeyleri ve kanıt düzeyi

| Ürün/yüzey | Chat giriş yolu | Harici yürütme yolu | Durum ve kaynak |
|---|---|---|---|
| Codex CLI/App/VS Code | Skill/MCP host yüzeyine bağlı | `codex exec`, resmi SDK, app-server | Belgeli; CodeBears adapter/kurulum testi yok. [OpenAI](https://developers.openai.com/blog/codex-as-a-platform) |
| VS Code + Copilot | User/workspace skills ve MCP; slash menü | Harici yürütme VS Code değil seçili CLI/SDK üzerinden | Belgeli; VS Code bir editör/hosttur, tek başına model provider değildir. [VS Code skills](https://code.visualstudio.com/docs/agent-customization/agent-skills) |
| OpenCode CLI/TUI | Commands/skills/MCP, sürüme bağlı | `opencode run`, ilgili server yüzeyi | Belgeli; sürüm, izin, kurulum ve konformans test edilmedi. [OpenCode CLI](https://opencode.ai/docs/cli) |
| Claude Code | Skills/komutlar ve MCP | `claude -p` / Agent SDK | Belgeli; izin akışı ve oturum şartları ayrı. [Anthropic](https://code.claude.com/docs/en/headless) |
| Copilot CLI / cloud | CLI skills; GitHub cloud ayrı yüzey | CLI `copilot -p`; cloud agent ayrıca farklı entegrasyon | Belgeli; CLI/cloud birbirinin aynı değil. [GitHub](https://docs.github.com/en/copilot/how-tos/copilot-cli/automate-copilot-cli/run-cli-programmatically) |
| Gemini CLI | Komutlar/skills ve MCP | `gemini -p`, JSON/stream-json | Belgeli; Gemini CLI modeli sağlayan API ile aynı katman değil. [Gemini CLI](https://geminicli.com/docs/cli/headless/) |
| Google Antigravity | IDE içi skills/MCP | Antigravity headless yürütme yüzeyi bu araştırmada doğrulanmadı; Gemini CLI ayrı opsiyon | IDE host desteği koşullu; [Google](https://cloud.google.com/blog/topics/developers-practitioners/choosing-antigravity-or-gemini-cli), [codelab](https://codelabs.developers.google.com/getting-started-google-antigravity). |
| Cursor | Skills/slash menü | Programatik headless yüzeyin güncel resmi dokümantasyonu güvenilir doğrulanmadı | Chat girişi belgeli; harici yürütme UNKNOWN/BLOCKED. [Cursor skills](https://cursor.com/changelog/2-4). |

**Belgelenmiş ≠ yüklü veya çalışıyor:** tüm CodeBears implementasyonları ve testleri NOT_RUN; ürün sürümü pinlenmedi. Varsayım yerine kurulu sürüm, OS, abonelik/lisans, auth, network, approval yönlendirme, isolation ve tool capability test edilir. Manuel/engelli fallback politikası açık olmalı; sessiz platform veya model değişimi yapılmaz.

## 5. Codex/VS Code sohbetinden OpenCode nasıl çalışır?

1. Kullanıcı bir defa CodeBears host entegrasyonunu kurar; seçilen host'ta skill/komut veya MCP istemcisi desteklenir ve etkin olur.
2. Kalıcı CodeBears user/workspace config'inde `planning=codex`, `implementation=opencode`, `review=codex` gibi platform ve model profilleri seçilir; iş türü/proje override'ları seçime bağlıdır. Örnek config şeması uygulama değildir.
3. Kullanıcı Codex sohbetinden bir CodeBears komutu çalıştırır. Host policy araç çağrısına izin verirse CodeBears ortak state/spec/iş kapsamına erişir ve onaylı execution portundan OpenCode'u ayrı bir süreçte veya resmî server yolu ile başlatır. Bu, açık UI sohbetini uzaktan ele geçirmek değildir; ayrı kontrollü OpenCode yürütmesidir.
4. OpenCode çalışma dizini izinli worktree, kimlik ve en dar yetki ile belirlenir; normalize event/artifact/test evidence ve exit/timeout bilgisi kaydedilir. Onay istenince host bunu aktarabiliyorsa insana sorulur, aktarılamıyorsa WAIT_HUMAN/DENY; onay penceresi sessiz bypass edilmez. Bağlantı kesintisinde side effect UNKNOWN ve güvenli recovery.
5. Sonuç chat'e aktarılır, sonraki iş adımını ve reviewer adapterını config seçer. Farklı hosttan devam edildiğinde aynı CodeBears job/artifact referansıyla resume edilir; native sohbet geçmişleri otomatik taşınmaz.

User/workspace config önceliği örneği `CLI/task override > workspace > user > shipped defaults`; yetki policy'si tüm katmanların en kısıtlayıcı kesişimidir, alt seviye korumayı gevşetemez. Profilde `host`, `runtime`, `model/provider`, `operation`, `principal`, `limits`, `credentials_ref`, fallback ve capability/version policy ayrı tutulur. Örneğin OpenCode içinde Gemini modeli seçmek, doğrudan Gemini CLI'ı kullanmakla aynı yürütme ve güvenlik davranışı değildir. Kimlik bilgisi secrets store'da; settings dosyasına token koyma yok.

## 6. Google: provider, model, runtime, host ayrı

- **Gemini** Google model ailesidir; [Gemini API](https://ai.google.dev/gemini-api/docs/get-started) doğrudan model erişimi sağlar. Bu, tek başına kod ajanı veya tool sandbox değildir.
- **Gemini CLI** başlı başına agent runtime ve sohbet/CLI yüzeyidir; [headless](https://geminicli.com/docs/cli/headless/) kullanımı belgeli.
- **Antigravity** Google'ın IDE/agent-manager ortamıdır; [Google karşılaştırması](https://cloud.google.com/blog/topics/developers-practitioners/choosing-antigravity-or-gemini-cli) ve [MCP codelab](https://codelabs.developers.google.com/getting-started-google-antigravity) incelendi. Doğrudan Antigravity'yi arka planda çağırma garantisi yok.
- **OpenCode + Gemini** ayrı bir kombinasyon olup kendi [provider belgelerinde](https://opencode.ai/docs/providers) yer alır. Sağlayıcı, model, runtime ve host bağımsız seçilir; hesap/ödeme/veri şartları aynı varsayılmaz. Özellikle OpenCode Google planıyla ilgili doküman, seçili yönteme göre farklı veri işleme koşulları belirtiyor; güncel sözleşme seçilen hesapla kontrol edilmeli.

## 7. MVP revizyonu ve doğrulama planı

Ön tasarımda: review core policy + adapter execution ayrımı; maxReviewRounds=2; ayarlanabilir finding warning eşiği ve onaylı uyarı davranışı; iki yönlü adapter sözleşmesi; host skills/CLI/MCP; kalıcı config ve model-provider-runtime ayrımı; Gemini CLI, Google API ve Antigravity host araştırma kayıtları. İlk uygulama için bir host ve iki yürütme adapterı seçilir. Codex→OpenCode→Codex sadece öneri; en az bağımsız reviewer principal ve gerçek izin/izolasyon sağlanmazsa review/accept BLOCKED.

Test gereksinimleri: farklı chat hostlarında görünme ve açık komutla çağırma, config precedence ve policy attenuation, default routing, kullanıcı profili seçimi, eksik CLI/auth/unsupported permission fail-closed, onay yönlendirme, network ve veri izinleri, native history aktarılmaması, IPC/event parsing, timeout/unknown outcome, iki tur sınırı, review-2 sonrası artifact değişiminde acceptance reddi, fingerprint/dedup, ayrı principal, model/adapter attribution, platform sürüm ve veri politikaları. Testler 12'de koşulmadıkça NOT_RUN; kaynak destek beyanı conformance değildir.

> Güncel onay: Beş doğrulanmış High/Critical bulguda uyarı/devam kullanıcı tarafından kabul edildi. [Son plan](CODEBEARS-IMPLEMENTATION-ROADMAP.md).
