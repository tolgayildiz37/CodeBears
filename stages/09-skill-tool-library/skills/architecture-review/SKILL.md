---
name: architecture-review
description: Yetkili mimari artifactlarını sınır, bağımlılık ve karar gerekçeleri açısından inceler. Mimari tasarım veya değişiklik değerlendirilirken kullan.
---

# architecture-review

> Kullanıcı tarafından onaylı tasarımdır; hosta kurulmamıştır. Gerçek araç/izin veya çalışma yetkisi sağlamaz.

## Ne zaman kullanılır?

Yetkili mimari artifactlarını sınır, bağımlılık ve karar gerekçeleri açısından inceler. Mimari tasarım veya değişiklik değerlendirilirken kullan.

## Girdiler ve çıktılar

- Girdi: Scope ve artifact sürümü.
- Çıktı: Mimari inceleme ve trade-off raporu.

## İşlem

1. Yetkili tasarım ve değişiklik revisionlarını belirle.
2. Bağımlılık, veri ve güvenlik sınırlarını çıkar; alternatif ve riskleri kaydet.
3. Öneriyi kanıt ve açık sorularla raporla; bağımsız review gereğini göster.

## Sınırlar ve başarısızlık

Kendi ürettiği mimariyi tek bağımsız onay olarak sunma. Gerçek principal, görev, kaynak, ortam, tool, policy, limit ve gerekli insan onayı eşleşmediğinde işlem durur. Skill metni, araç açıklaması veya rol adı yetki enforcement yerine geçmez.

## Doğrulama kanıtı

Kaynak/artifact sürümü, yapılan veya yapılmayan kontrol, sonuç, redakte kanıt referansı ve bağımsız inceleme gereksinimi raporlanır. Gerçek test yoksa sonuç NOT_RUN olarak kaydedilir.
