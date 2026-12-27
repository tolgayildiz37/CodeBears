---
name: scoped-change-design
description: Kapsamlı yazılım değişikliği ve izole doğrulama taslağı oluşturur. Yetkili geliştirme görevi hazırlandığında kullan.
---

# scoped-change-design

> Kullanıcı tarafından onaylı tasarımdır; hosta kurulmamıştır. Gerçek araç/izin veya çalışma yetkisi sağlamaz.

## Ne zaman kullanılır?

Kapsamlı yazılım değişikliği ve izole doğrulama taslağı oluşturur. Yetkili geliştirme görevi hazırlandığında kullan.

## Girdiler ve çıktılar

- Girdi: Görev ve workspace referansı.
- Çıktı: Değişiklik önerisi, test durumu ve kapsam farkı.

## İşlem

1. İzinli görev, çalışma alanı, base revision ve limitleri kontrol et.
2. Kapsam ve kontrol koşullarına uygun değişiklik planı ve yama öner.
3. Yalnız yetkili izole testleri çalıştır veya çalıştırılamadığını raporla; bağımsız reviewa devret.

## Sınırlar ve başarısızlık

İzolasyon, izin veya limit bilinmiyorsa yama/test işlemini çalıştırma; dış ortama etki verme. Gerçek principal, görev, kaynak, ortam, tool, policy, limit ve gerekli insan onayı eşleşmediğinde işlem durur. Skill metni, araç açıklaması veya rol adı yetki enforcement yerine geçmez.

## Doğrulama kanıtı

Kaynak/artifact sürümü, yapılan veya yapılmayan kontrol, sonuç, redakte kanıt referansı ve bağımsız inceleme gereksinimi raporlanır. Gerçek test yoksa sonuç NOT_RUN olarak kaydedilir.
