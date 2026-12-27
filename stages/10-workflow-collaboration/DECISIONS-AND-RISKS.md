# 10 — Karar ve açık risk kaydı

Durum: **10 tasarım kararları 27.12.2026 tarihinde kullanıcı tarafından onaylandı; aşağıdaki riskler açık kalır.**

| ID | Tasarım kararı | Sınır |
|---|---|---|
| D10-01 | İnsan gözetimli izole yazılım değişikliği pilotu ve iki yeniden kullanılabilir review/recovery akışı | Belirli repository, gerçek görev, üretim veya implementasyon seçilmedi. |
| D10-02 | 11 durum ve 14 açık transition; unknown guard bloklar | Bunlar tasarım; çalışan orchestration veya teknik enforcement değil. |
| D10-03 | Kabul yalnız güncel bağımsız review, gate, evidence ve yetkili insan kararıyla | Aynı producer/reviewer gerçek principal olamaz. |
| D10-04 | 02 onaylı gate'ler zorunlu/koşullu kaynak referansı olarak kullanılır | Feature etkinse ilgili koşullu gate mandatory; teknik doğrulama hâlâ gerekir. |
| D10-05 | Yetkili delegation yalnız parent ∩ recipient kapsamı ve kalan bütçe içinde | Rol, skill veya agent birleştirme yetkiyi genişletmez. |
| D10-06 | Shared state için revision/CAS ve korumalı kayıt | 10 bu mekanizmayı implemente etmez; platform ve implementation doğrulaması gerekir. |
| D10-07 | Paralel işlerde kapsam ayrımı ve conflict durumunda dur/yeniden planla | Git worktree tek başına güvenlik sandbox'ı değildir. |
| D10-08 | Unknown external outcome gözlemlenmeden yeniden denenmez | Önceki işlem terminal ve etkisiz olduğu güvenilirce belirlenmeli; onay/izin ve budget tekrar kontrol edilir. |
| D10-09 | İptal yeni işlemleri durdurur, geçmiş etkiyi geri alındı saymaz | Harici etki durumu ve evidence korunur; gerektiğinde ayrıca recovery. |
| D10-10 | Tasarım testleri ve pilot senaryosu gerçek çalışma olarak sunulmaz | 11 conformance, 12 implementation, 13 gerçek evaluation ayrıdır. |

| Risk | Durum / önlem |
|---|---|
| R10-01 Yetkili insan ve bağımsız reviewer | Gerçek principal atamaları ve çıkar çatışması kontrolü yok. Yoksa ilgili gate bloklu. |
| R10-02 Runtime kontrolü | Policy engine, scope, CAS, sandbox, egress ve protected control plane henüz uygulanmadı/doğrulanmadı. |
| R10-03 Dış etki uzlaştırma | İdempotency semantiği, hedefin authoritative state tutarlılığı ve operasyonun terminal olduğunun ispatı yok. Belirsizlikte retry yasak. |
| R10-04 Pilot ve limitler | İlk repo/görev, bütçe, süre, veri, model ve A seviyesi seçilmedi. Activation blocked. |
| R10-05 Kaynak ve bağımlılıklar | S01/S02/S06, M04/M05 ve önceki stage riskleri; 02 disiplin graphı ile 05 koşullu competency closure'ın gerçek runtime karşılığı henüz yok. |
| R10-06 Ölçüm | Pilot, bağımsız review, tool call veya üretim güvenliği çalıştırılmadı; örnek validator sonuçları operasyon kanıtı değildir. |
| R10-07 Paralellik | Çakışmasız alan, atomik write ve veri paylaşımı gerçek platformda kanıtlanmadı; aksi halde paralel mutation açılmaz. |
| R10-08 Şema sınırı | JSON Schema yapıyı sınar; principal, digest, onay geçerliliği, expiry, scope alt kümesi ve runtime CAS ayrıca doğrulanmalı. |

Kaynaklar: [02 onaylı gate ve competency kataloğu](../../catalogs/approved/02-ai-engineering/AI-ENGINEERING-COMPETENCY-CATALOG-v1.0.yaml), [07 rol tasarımı](../07-role-responsibility/README.md), [08 onaylı otonomi](../08-virtual-employee/AUTONOMY-MODEL.md), [09 onaylı sözleşmeler](../09-skill-tool-library/ACCEPTANCE.md) ve [güvenlik manifestosu](../../docs/governance/SECURITY-MANIFESTO.md).
