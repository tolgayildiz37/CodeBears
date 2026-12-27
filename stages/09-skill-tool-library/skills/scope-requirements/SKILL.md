---
name: scope-requirements
description: Yetkili görev kaynaklarından problem, kapsam ve kabul ölçütleri çıkarır. İhtiyaç analizi veya iş kuralı taslağı hazırlanırken kullan.
---

# scope-requirements

> Kullanıcı tarafından onaylı tasarımdır; hosta kurulmamıştır. Gerçek araç/izin veya çalışma yetkisi sağlamaz.

## Ne zaman kullanılır?

Yetkili görev kaynaklarından problem, kapsam ve kabul ölçütleri çıkarır. İhtiyaç analizi veya iş kuralı taslağı hazırlanırken kullan.

## Girdiler ve çıktılar

- Girdi: Scope ve kaynak listesi.
- Çıktı: Gereksinim/kabul taslağı ve açık soru kaydı.

## İşlem

1. Görev sınırı ve yetkili kaynak sürümlerini doğrula.
2. İhtiyaç, iş kuralı, varsayım ve kapsam dışı maddeleri kaynaklarıyla ayır.
3. Test edilebilir kabul ölçütlerini öner; eksik kararları insana taşı.

## Sınırlar ve başarısızlık

Belirsiz kaynak otoritesi veya kişisel veri izni yoksa dur; iş kararı adına onay verme. Gerçek principal, görev, kaynak, ortam, tool, policy, limit ve gerekli insan onayı eşleşmediğinde işlem durur. Skill metni, araç açıklaması veya rol adı yetki enforcement yerine geçmez.

## Doğrulama kanıtı

Kaynak/artifact sürümü, yapılan veya yapılmayan kontrol, sonuç, redakte kanıt referansı ve bağımsız inceleme gereksinimi raporlanır. Gerçek test yoksa sonuç NOT_RUN olarak kaydedilir.
