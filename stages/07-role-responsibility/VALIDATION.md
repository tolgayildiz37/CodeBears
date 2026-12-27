# 07 — Yapısal doğrulama

**Tarih:** 2026-12-27 · `ROLE-CATALOG.yaml` ve `RESPONSIBILITY-MATRIX.yaml`, JSON sözdizimi kullanan geçerli YAML 1.2 alt kümesidir.

## Sonuç

`validate_roles.py` ile aşağıdaki kontroller geçti:

- Onaylı 05 matris ve güncel 06 organizasyon içeriğinin SHA-256 eşleşmesi; 06 kabul durumunun doğrulanması.
- 11 benzersiz rolün onaylı 06 birimlerine bağlanması ve insan karar rolünün yalnız yetkili insana sınırlandırılması.
- Her rolün kapsam, aday işlem, yasak, escalation ve çıktı alanlarının bulunması.
- 33 onaylı asgari yetkinlik-seviye gereksiniminin 05 matrisinde çözülmesi ve doğrulanmış seviye iddiası olarak işaretlenmemesi.
- Sekiz görev satırında geçerli rol referansları, tek insan hesap verebilirliği ve R ile A/C/I arasında rol çakışması bulunmaması.
- Bütün rollerde bağımsız değerlendirme kuralı; bağımsız assurance görevinin U-ASSURANCE ile ilişkisi.
- Gerçek kişi/agent, Validated düzeyi ve sertifika kayıtlarının boş kalması.

Tekrar çalıştırma, proje kökünden:

```powershell
python stages/07-role-responsibility/validate_roles.py stages/07-role-responsibility . stages/06-organizational-design/ORGANIZATIONAL-STRUCTURE.yaml
```

**Sınır:** Bu doğrulama tasarımın sözdizimi, referansı ve yapısal tutarlılığıyla sınırlıdır. Gerçek özne düzeyinde görev ayrımı, yetki uygulaması, platform güvenliği, görev testi veya sertifikasyon kanıtı değildir. Kullanıcı kabulü [ACCEPTANCE.md](ACCEPTANCE.md) dosyasındadır. 33 bağ bütün yetkinliklerin kapsandığı anlamına gelmez; görev/özellik ve gate bağlamına göre ek bağlar gerekir.
