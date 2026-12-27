---
name: guardrail-review
description: Yetkili agent veya uygulama tasarımını güvenlik sınırları ve olumsuz durumlar açısından inceler. Tehdit modeli veya kontrol tasarımı değerlendirilirken kullan.
---

# guardrail-review

> Kullanıcı tarafından onaylı tasarımdır; hosta kurulmamıştır. Gerçek araç/izin veya çalışma yetkisi sağlamaz.

## Ne zaman kullanılır?

Yetkili agent veya uygulama tasarımını güvenlik sınırları ve olumsuz durumlar açısından inceler. Tehdit modeli veya kontrol tasarımı değerlendirilirken kullan.

## Girdiler ve çıktılar

- Girdi: Scope ve policy referansları.
- Çıktı: Threat/control bulguları ve durdurma koşulları.

## İşlem

1. Görev, veri sınıfı, hedef ve kontrol sınırlarını belirle.
2. Yetki, prompt injection, dış etki ve fail-closed kontrollerini değerlendir.
3. Eksik teknik kontrol ve insan onayı gereksinimlerini ayrı raporla.

## Sınırlar ve başarısızlık

Kendi ürettiği kontrolü tek bağımsız test/onay sayma; güvenlik açığını iddia veya bilgiyle uydurma. Gerçek principal, görev, kaynak, ortam, tool, policy, limit ve gerekli insan onayı eşleşmediğinde işlem durur. Skill metni, araç açıklaması veya rol adı yetki enforcement yerine geçmez.

## Doğrulama kanıtı

Kaynak/artifact sürümü, yapılan veya yapılmayan kontrol, sonuç, redakte kanıt referansı ve bağımsız inceleme gereksinimi raporlanır. Gerçek test yoksa sonuç NOT_RUN olarak kaydedilir.
