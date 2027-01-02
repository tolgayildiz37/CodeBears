# CodeBears

[English](README.md) · [Türkçe](README.tr.md)

Codex ve OpenCode ile planlama, geliştirme, ayrı inceleme ve insan kabulü sağlayan yerel AI destekli geliştirme çalışma alanı.

## Kurulum

Node.js 24+ ve Git gereklidir. CodeBears özel npm paketi olarak dağıtılır. Sağlanan paketi kurabilir (`VERSION` yerine sürümü yazın) veya kaynak koddan derleyebilirsiniz.

```sh
npm install -g ./codebears-local-workstation-VERSION.tgz
# Veya product/ dizininden
npm ci
npm run build
npm link
```

## Hızlı başlangıç

```sh
codebears init --scope user
codebears --scope user add-project /path/to/project
codebears install-host-skills
codebears --scope user dashboard
codebears help
```

Türkçe için `codebears --lang tr help`, İngilizce için `--lang en` kullanın. CLI tercihini kalıcı yapmak için kabuk ortamında `CODEBEARS_LANG=tr` ayarlayın. Dashboard kendi dil seçicisine sahiptir.

## Kullanım

1. Kullanıcı veya workspace profilini seçin.
2. Git projesini kaydedip aşama rotalarını yapılandırın.
3. Host skill dosyalarıyla PRD, tasarım ve bağımsız test edilebilir story oluşturun.
4. Story çalıştırın veya manuel devredin, artifact ve review sonuçlarını doğrulayıp insan kabulünü kaydedin.

Canlı model çalıştırmak için açık ücret, ağ, yazma ve test izinleri gerekir.

## Son sürümler

<!-- recent-releases:start -->
- **0.14.0-private** — İngilizce/Türkçe dashboard ve CLI, yalın README dosyaları, otomatik son sürümler ve CI/yayın kontrolleri.
- **0.13.0-private** — Token verimliliği: odaklı bağlam, sınırlı repo kesitleri, aşama bütçeleri ve token raporları.
- **0.12.0-private** — İmzalı review: iki Ed25519 anahtarıyla artifact ve review doğrulaması.
<!-- recent-releases:end -->

[Tüm sürümler](product/CHANGELOG.tr.md)

## Geliştirme kontrolleri

Docker açıkken `product/` dizininden push öncesi `npm run verify:local` veya temiz commit’i doğrulayıp göndermek için `npm run push:verified -- origin <dal>` çalıştırın. GitHub CI aynı kontrolü imaj önbelleğiyle çalıştırır. Geliştirmeyi `staging` dalında yapın; `main` dalına yalnız yeşil pull request üzerinden geçin.

Depo kökünde bir kez `git config core.hooksPath .githooks` çalıştırarak pre-push kontrolünü etkinleştirin.

## Dokümantasyon

- [Ayrıntılı kullanım](product/USAGE.tr.md)
- [Ayrıntılı sürüm notları](product/RELEASE-HISTORY.tr.md)
- [Proje durumu ve yol haritası](PROJECT-STATUS.md)
- [Ürün gereksinimleri](docs/product/PRD.md)
- [Kaynak envanteri](docs/governance/SOURCE-REGISTER.md)
- [Ürün kaynakları](product/README.tr.md)
