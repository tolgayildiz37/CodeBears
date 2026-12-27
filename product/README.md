# CodeBears — 12.1 başlangıç dilimi

Yerel, private npm paket adayı. Node.js 24+ ve Git gerektirir. TypeScript kaynakları `npm run build` ile derlenir ve `node:sqlite` kullanır. Bu sürüm proje kaydı, DRAFT işi ve spec, revision kontrollü değişiklikler, kalıcı aşama yönlendirmesi, kullanıcı tarafından sağlanan usage JSON kaydı ve yerel dashboard sunar. Yönlendirme konfigürasyonu gerçek agent yetkisi veya çalıştırma sağlamaz. Varsayılan model çağrısı ve dış ağ yoktur; bağımsız reviewer, ajan yürütümü, worktree, gerçek policy enforcement ve OpenTelemetry henüz uygulanmadı. Dashboard sağlayıcı filtresi ve basit cache grafiğiyle sınırlıdır.

```powershell
npm test
node dist/cli.mjs --home ./workspace init
node dist/cli.mjs --home ./workspace config
node dist/cli.mjs --home ./workspace set-route implementation opencode
node dist/cli.mjs --home ./workspace add-project C:/Projects/Example
node dist/cli.mjs --home ./workspace dashboard
```

Paket adı yer tutucudur, npm yayını veya global kurulum yapılmadı. TypeScript `strict` denetimi etkindir. 12 tamamlanmış değildir.

İsteğe bağlı usage import biçimi: `{ "id":"benzersiz-olay", "jobId":"iş-id", "provider":"openai", "usage":{"input_tokens":1000,"output_tokens":100,"input_tokens_details":{"cached_tokens":400}} }`. Kullanıcıdan gelen veri doğrulanmış fatura veya sağlayıcı kanıtı değildir. CLI `import-usage dosya.json` ile okur; kayıt kimliği tekrar kullanılamaz.

Taslak spec JSON örneği: `{"scope":"Sentetik projede yalnız toplama işlevi", "acceptanceCriteria":["Tüm ilgili testler geçer"]}`. Bir iş için `set-spec <iş-id> <revision> <dosya.json>` kullanılır. Spec yazmak işi READY veya yürütülebilir yapmaz.

`map-project <proje-id>` Git tarafından listelenen dosya adlarının salt okunur haritasını çıkarır; dosya içeriklerini okumaz, `.env`, anahtar dosyaları, ignored dosyalar ve symlink'leri atlar. Bu ilk harita tam kod analizi veya güvenlik izolasyonu değildir.

`handoff <iş-id>` kapsamı ve kabul kriterleri kaydedilmiş bir DRAFT iş için proje haritasını, rotaları ve içerik hash'ini üretir. Çıktı veri aktarımıdır; platformu başlatmaz ve yetki sağlamaz.

`prepare-worktree <iş-id>` kullanıcı tarafından açıkça çağrıldığında commit'i olan kayıtlı Git projesi için çalışma alanında ayrılmış bir Git worktree kaydı oluşturur. **Bu ilk sürüm checkout yapmaz** (`PREPARED_NO_CHECKOUT`); kaynak dosyaları içermez ve güvenlik sandbox'ı değildir. Git işlemi belirsiz kalırsa kayıt UNKNOWN olur ve otomatik tekrar edilmez. Her iş için tek worktree kaydı tutulur; cleanup/reconciliation henüz uygulanmadı.

Codex/OpenCode komut planları ve iki turlu review defteri fixture düzeyindedir; CLI'ları başlatmaz veya gerçek bağımsız review kanıtı üretmez. Model/API çağrısı için ücret, izin, izolasyon ve gerçek principal kontrolleri uygulanana kadar çalıştırma kapalıdır.
