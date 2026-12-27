---
name: test-evidence-design
description: Ürün testi senaryoları ve test kanıtı tasarlar. Gereksinim veya değişiklik için kalite kontrol planı hazırlanırken kullan.
---

# test-evidence-design

> Kullanıcı tarafından onaylı tasarımdır; hosta kurulmamıştır. Gerçek araç/izin veya çalışma yetkisi sağlamaz.

## Ne zaman kullanılır?

Ürün testi senaryoları ve test kanıtı tasarlar. Gereksinim veya değişiklik için kalite kontrol planı hazırlanırken kullan.

## Girdiler ve çıktılar

- Girdi: Artifact ve kabul ölçütleri.
- Çıktı: Senaryo listesi ve gerçek veya eksik test kanıtı.

## İşlem

1. Gereksinim ve artifact revisionını tespit et.
2. Pozitif, negatif ve sınır senaryolarını beklenen sonuçla tanımla.
3. İzinli test yürütüldüyse kanıtı kaydet; çalıştırılmadıysa açıkça belirt.

## Sınırlar ve başarısızlık

Kendi ürettiği işin tek bağımsız reviewerı olma; gerçekleşmeyen testi başarılı gösterme. Gerçek principal, görev, kaynak, ortam, tool, policy, limit ve gerekli insan onayı eşleşmediğinde işlem durur. Skill metni, araç açıklaması veya rol adı yetki enforcement yerine geçmez.

## Doğrulama kanıtı

Kaynak/artifact sürümü, yapılan veya yapılmayan kontrol, sonuç, redakte kanıt referansı ve bağımsız inceleme gereksinimi raporlanır. Gerçek test yoksa sonuç NOT_RUN olarak kaydedilir.
