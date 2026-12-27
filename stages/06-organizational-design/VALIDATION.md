# 06 — Yapısal doğrulama

**Tarih:** 2026-12-27 · Kapsam: 06 tasarımı ve kaynak bağlantıları. `ORGANIZATIONAL-STRUCTURE.yaml` JSON sözdizimi kullanan geçerli YAML 1.2 alt kümesidir; doğrulama Python standart JSON ayrıştırıcısıyla yapıldı.

## Sonuçlar

`validate_structure.py` çalıştırıldı ve aşağıdaki kontroller geçti:

1. Altı benzersiz mantıksal birim ve tek insan gözetimi kökü.
2. Raporlama ilişkilerinde eksik birim veya döngü bulunmaması.
3. Onaylı 02–04 kaynak SHA-256 değerlerinin eşleşmesi.
4. 13 AI + 14 SW + 14 OM = 41 onaylı disiplinin birer kez eşlenmesi; ad, kod ve birim referansları.
5. AI Evaluation ve Independent Assurance'ın insan gözetimine doğrudan raporlayan assurance koordinasyonuna bağlanması; yazılım QAT, yönetişim GOV ve teknik guardrail GE sınırları.
6. Aynı işe ilişkin üretici/tek bağımsız reviewer yasağı ve belirsizlikte durdurma ilkesi.
7. 07 rol/yetki, 08 personel, 12 implementasyon ve 13 gerçek değerlendirme/sertifikasyon sınırlarının açıkça belirtilmesi.

Çalıştırma (proje kökünden):

```powershell
python stages/06-organizational-design/validate_structure.py stages/06-organizational-design/ORGANIZATIONAL-STRUCTURE.yaml .
```

## Sınır

Bu kontroller kaynak kapsaması ve tasarım tutarlılığı içindir. Gerçek bağımsızlık, insan ataması, karar yetkileri, platform yetenekleri, güvenlik enforcement, performans, hukuk/standart uyumu veya agent sertifikasyonu test edilmemiştir. Risk ve kararlar [DECISIONS-AND-RISKS.md](DECISIONS-AND-RISKS.md) içinde açıktır.
