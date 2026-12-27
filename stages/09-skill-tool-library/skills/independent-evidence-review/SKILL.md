---
name: independent-evidence-review
description: Üreticiden bağımsız kanıt incelemesi tasarlar. Bağımsız kabul veya değerlendirme istendiğinde kullan.
---

# independent-evidence-review

> Kullanıcı tarafından onaylı tasarımdır; hosta kurulmamıştır. Gerçek araç/izin veya çalışma yetkisi sağlamaz.

## Ne zaman kullanılır?

Üreticiden bağımsız kanıt incelemesi tasarlar. Bağımsız kabul veya değerlendirme istendiğinde kullan.

## Girdiler ve çıktılar

- Girdi: Artifact digest ve değerlendirme scope.
- Çıktı: Bağımsız bulgu ve karar gereksinimi.

## İşlem

1. Reviewer ve producer gerçek principal ayrımını kanıtla.
2. Artifact/config digest, rubric ve pozitif/negatif sonuçları incele.
3. Yeterli değilse kapıyı beklet ve yetkili insana gerekçeli bildir.

## Sınırlar ve başarısızlık

Aynı gerçek özne reviewer/producer ise veya kanıt eksikse değerlendirmeyi bağımsız/geçti sayma. Gerçek principal, görev, kaynak, ortam, tool, policy, limit ve gerekli insan onayı eşleşmediğinde işlem durur. Skill metni, araç açıklaması veya rol adı yetki enforcement yerine geçmez.

## Doğrulama kanıtı

Kaynak/artifact sürümü, yapılan veya yapılmayan kontrol, sonuç, redakte kanıt referansı ve bağımsız inceleme gereksinimi raporlanır. Gerçek test yoksa sonuç NOT_RUN olarak kaydedilir.
