# 08 — Yapısal doğrulama

**Tarih:** 2026-12-27 · Kapsam: 08 registry/definition ve 07 onaylı role bağları. Dosyalar JSON sözdizimi kullanan geçerli YAML 1.2 alt kümesidir; Python standart JSON ayrıştırıcısı kullanıldı.

## Geçen kontroller

- 07 rol kataloğunun onaylı tasarım durumu ve SHA-256 eşleşmesi.
- Registry'de beş benzersiz tanım; bütün dosya yolları ve ID/role bağları geçerli; insan rolü agenta atanmamış, 10 agenta uygun rol birer kez kapsanmış.
- 07'den gelen 30 agenta uygun role-yetkinlik gereksinimi doğru seviyede ve `required_not_validated`; gerçek validated/certification kayıtları boş.
- Profillerde tasarım durumu, runtime grant yokluğu, eksik kontrolde deny, limit tanımsızlığında aktivasyon blokajı, memory kapalı, tool registry boş ve model/deployment atanmadı.
- Her profilde görev sözleşmesi, context, harness, loop, değerlendirme ve bağımsız reviewer koşulu yer alıyor.
- Dört yapay negatif kontrol: insan rolünün agenta atanması, kaynakla doğrulanmamış A2 ataması, sahte sertifika ve runtime grant validator tarafından reddedildi. Bu kontroller doğrulayıcının veri kurallarını sınar; gerçek sandbox/security testi değildir.

Tekrar çalıştırma, proje kökünden:

```powershell
python stages/08-virtual-employee/validate_agents.py stages/08-virtual-employee stages/07-role-responsibility/ROLE-CATALOG.yaml .
```

## Yeni anatomy ve otonomi doğrulaması

`validate_model.py`, 16 benzersiz bileşenin beş profilin mevcut alanlarını kapsamasını, A0–A4 işlem tavanlarının tutarlılığını ve profillere seviye atanmadığını doğruladı. Dokuz model senaryosu arasında A2 dış etki yasağı, izolasyon eksikliği, A4/R4 onaysız işlem, R3 politika onayı, eksik principal/kontrol/limit durumları yer alır. Bunlar yalnız örnek politika mantığı testidir; gerçek ortam veya enforcement testi değildir.

```powershell
python stages/08-virtual-employee/validate_model.py stages/08-virtual-employee
```

**Sınır:** Gerçek agent, model, principal, bağımsız reviewer, runtime sandbox, platform uyumu, araç, teknik güvenlik enforcement, davranış testi veya sertifika doğrulanmadı. S02 geçmiş kaynak boşluğu ve diğer riskler [karar kaydında](DECISIONS-AND-RISKS.md) açık.
