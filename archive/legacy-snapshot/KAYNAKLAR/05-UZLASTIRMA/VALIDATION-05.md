# CodeBears 05 — Structural validation

**Version:** 1.0-rc.1 · **Date:** 2026-12-14

Çalıştırılan komut: `python validate_05.py` (PyYAML). Gerçek çıktı:

```text
PASS | 01 Canonical unique IDs and counts
PASS | 02 Source IDs unique, 649 mapped
PASS | 03 Complete source reverse coverage
PASS | 04 Exactly two previous aliases
PASS | 05 Single valid definition owner, all 41 disciplines
PASS | 06 30 families and complete membership
PASS | 07 All 30 rubrics have L1-L5 and hard gates
PASS | 08 All rows have responsibility/evidence/rubric
PASS | 09 12 conditional .NET parent references
PASS | 10 Priority partition and explicit missing AI row values
PASS | 11 All 72 targeted pairs resolvable, no new merge
PASS | 12 All 35 typed dependency edges valid
PASS | 13 No unsupported individual level/certification
PASS | 14 No false final source status
PASS | 15 Prior source discipline interfaces resolve (aliases allowed)
15/15 structural checks passed
```

## Release gate — BLOCKED

15/15 yalnızca üretilen artifact içi yapısal kontrollerdir. AI v1.0 exact row priorities, canonical definitions, family/ownership, dependency graph/gate list ve SW/OM frozen release içerik karşılaştırması yapılmadı. Bu kontroller gerçek semantik eşdeğerlik, bağımsız uzman incelemesi, güvenlik conformance, runtime test veya kullanıcı onayı değildir. CF-R01/02/07 açık. 06 NOT_STARTED.
