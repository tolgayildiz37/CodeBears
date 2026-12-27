# Görev, handoff ve state sözleşmeleri

Üç dosya JSON Schema 2020-12 taslağıdır; burada kullanılan JSON biçimi YAML değil doğrudan JSON Schema'dır. Şemaya uygunluk tek başına policy, kimlik, yetki, review veya gerçek çalışma kanıtı değildir.

- [TASK-CONTRACT.schema.json](TASK-CONTRACT.schema.json): görev, scope/revision, kaynaklar, veri sınıfı, risk, requestor/insan karar sahibi, role, başlangıç artifact digest, somut zaman/aksiyon/maliyet sınırı, policy ve kabul/approval referansları. `risk=UNKNOWN` kayıt için mümkün, READY/RUNNING için riskin sınıflandırılması gerekir. Budget pozitif olmalı; henüz gerçek değer seçilmedi.
- [HANDOFF-CONTRACT.schema.json](HANDOFF-CONTRACT.schema.json): producer/recipient principal ve role, parent/child scope, kaynak, artifact, state revision, kalan süre ve eylem limiti, expiry, policy, evidence ve açık riskler. Alt scope ve bütçe küçültmesi, expiry ve yetki bağlarının doğruluğu ayrıca policy/enforcement kontrolüdür.
- [STATE-CONTRACT.schema.json](STATE-CONTRACT.schema.json): task/state, revision, previous revision, event, principal, scope/policy/artifact ve evidence/onay referansları; dış etkinin biliniyor/bilinmiyor durumu. Başlangıç revision 0 için previous_revision 0 genesis sentinel'dir; sonraki geçişlerde previous_revision mevcut kayıtla, state_revision ise atomik yeni revision ile eşleşmelidir.

`recorded_at`, `expiry`, digest ve principal gibi metinsel alanların dolu olması bunların gerçek, geçerli veya doğrulanmış olduğunu göstermez. 11/12 sisteminde format, saat, identity, dereference, immutability, target binding ve authorization kontrolleri ayrıca uygulanmalıdır. CAS yalnız şema ile sağlanmaz.
