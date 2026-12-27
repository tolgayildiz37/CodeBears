# 11 kararlar ve açık riskler

**D11-01–06 tasarım kararları kullanıcı tarafından onaylandı; aşağıdaki riskler açıktır.**

| ID | Tasarım kararı |
|---|---|
| D11-01 | Platform bağımsız sözleşme, dört açık yüzey ve sürüme bağlı capability envanteri. |
| D11-02 | Belge desteği / gözlenen config / gerçek conformance ayrı; bilinmeyen zorunlu kontrol deny. |
| D11-03 | Yetki kesişimi, ayrı principal, en dar kapsam ve child scope daralması. |
| D11-04 | 10 CAS, review ve unknown outcome kuralları platform değişiminde korunur. |
| D11-05 | Repo talimatı güvenlik kontrolü değildir; bağlama göre bağımsız enforcement gerekir. |
| D11-06 | Codex geliştirme ortamıdır; ilk runtime veya diğer platformlar için seçim ve üretim yetkisi değildir. |

| ID | Açık risk / kapanma kanıtı |
|---|---|
| R11-01 | Hiçbir adaptör uygulaması/konfigürasyonu/testi yok; her yüzeyde C11 test kanıtı gerekir. |
| R11-02 | OpenCode varsayılanları ve child izinleri kapsamı genişletebilir; effective permission negatif test. |
| R11-03 | Copilot firewall MCP/setup boşlukları; tüm süreçleri kapsayan bağımsız egress kanıtı. |
| R11-04 | Claude sandbox kapalı/tek başına sınır değil; dış izolasyon ve bypass testleri. |
| R11-05 | Principal bağımsızlığı, CAS, immutable audit ve belirsiz yan etki recovery uygulanmadı. |
| R11-06 | Kaynaklar canlı, ürün sürümleri pinlenmedi; deployment öncesi belge ve sürüm tekrar doğrulaması. |
| R11-07 | 02 ve R08–R10 tarihsel kaynak, yetkilendirme, insan/reviewer, supply chain, pilot ve runtime riskleri sürer. |
| R11-08 | MVP kapsamı, ilk pilot repo/görev, stack, bütçe, sorumlu insan ve kabul kriterleri seçilmedi. |

Belirsiz riskleri tasarım onayıyla kapatmayın.
