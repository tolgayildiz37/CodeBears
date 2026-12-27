# 10 — Yapısal doğrulama

**Tarih:** 2026-12-27 · Kapsam: 10 workflow ve durum modeli tasarımı, 02/07/08/09 kaynak referansları ve örnek sözleşme verileri.

## Geçen kontroller

- 09 skill ve tool registry'sinin onaylı tasarım durumu ve 02/07/08/09 kaynak hashleri; yedi skill ile on tool artifact'ının 17 hash eşleşmesi.
- Üç benzersiz workflow; adım–rol–agent–skill–tool aday ilişkilerinin onaylı kataloglarda çözülmesi; insan kararı adımına agent atanmaması.
- Dokuz onaylı 02 gate tanımına erişim ve workflow'lardaki zorunlu/koşullu gate referanslarının çözülmesi.
- 11 benzersiz durum, 14 transition, 35 belgelenmiş guard; tüm transition'larda `revision_current`, terminal durumlarda çıkış olmaması.
- ACCEPTED için yalnız yetkili insan, güncel bağımsız review/evidence/gates ve uzlaştırılmış etki koşullu tek giriş; UNKNOWN'dan tekrar için terminal işlem, etkisizlik teyidi, yeniden yetki/onay ve budget koşulları.
- Eksik/unknown guard, insan kararı yokluğu ve aynı producer/reviewer olumsuz örnekleri; delegation scope/budget daraltma örnekleri.
- Task, handoff ve state için örnek geçerli veri; eksik zorunlu alan ve ek alan reddi. Kontrol JSON Schema 2020-12'nin yalnız kullanılan alt kümesini kapsar.

Tekrar çalıştırma (proje kökünden):

```powershell
python stages/10-workflow-collaboration/validate_workflows.py stages/10-workflow-collaboration stages/09-skill-tool-library .
```

## Sınır

Bu kontroller veri ve tasarım örnekleri üzerinde çalışır; gerçek agent/tool call, gerçek insan/reviewer identity, platform sandbox/egress, imzalı onay, atomik CAS, harici sistem state reconciliation veya runtime security çalıştırılmadı. `ALLOW` örneği gerçek izin vermez. Gerçek pilot görev/repo, sayısal limitler ve platform uyumu açık kalır. [Senaryolar](EVALUATION-PLAN.md) · [Riskler](DECISIONS-AND-RISKS.md).
