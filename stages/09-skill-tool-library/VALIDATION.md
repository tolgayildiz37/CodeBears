# 09 — Yapısal doğrulama

**Tarih:** 2026-12-27 · Kapsam: 09 skill/tool tasarımı, 07/08 kaynak referansları ve şema örnekleri.

## Sonuç

`validate_library.py` ile aşağıdaki kontroller geçti:

- Onaylı 07 role kataloğu ve 08 agent registry kaynak SHA-256 eşleşmesi.
- Yedi benzersiz skill; klasör adı, `SKILL.md` frontmatter `name`/`description` ve uzunluk koşulları; script yok ve durum çalıştırılmamış onaylı tasarım.
- Skill→agent→role ve skill→tool aday referansları; her tool için en az bir uygun rol adayı ve her skill için görev sahibi birim/yetkinlik metadata eşleşmesi. Bu, her role her tool yetkisi verildiği anlamına gelmez.
- On benzersiz tool sözleşmesi; scope, risk, role adayları, retry/unknown-outcome ve boş implementation/permission alanları.
- Her tool için şema kapsamında geçerli input ve başarı output örneği; eksik scope, ek alan, `success` ile `error` birlikteliği ve yanlış unknown outcome kodu gibi negatif örneklerin reddi; onaylı karar çıktısında karar kaydı, kapsam digest ve geçerlilik alanlarının zorunluluğu.
- Kritik release capability'nin R4 ve deferred olması.

Komut (proje kökünden):

```powershell
python stages/09-skill-tool-library/validate_library.py stages/09-skill-tool-library stages/07-role-responsibility/ROLE-CATALOG.yaml stages/08-virtual-employee/AGENT-REGISTRY.yaml
```

## Sınır

Yerel validator, Agent Skills frontmatter kurallarının seçili kısmını ve bu belgelerde kullanılan JSON Schema anahtarlarının sınırlı alt kümesini kontrol eder. Tam bağımsız JSON Schema veya MCP conformance testi değildir. Host skill kurulumu, tool call, gerçek idempotency, sandbox, güvenlik enforcement, insan onayı veya certification yapılmamıştır. Gerçek değerlendirme senaryoları [EVALUATION-PLAN.md](EVALUATION-PLAN.md), riskler [DECISIONS-AND-RISKS.md](DECISIONS-AND-RISKS.md) içindedir.
