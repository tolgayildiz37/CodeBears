---
name: evidence-handoff
description: Görev artifactlarını, kanıtları ve açık riskleri kapsamlı devir kaydında düzenler. Bir tasarım veya inceleme sonucu devredilirken kullan.
---

# evidence-handoff

> Kullanıcı tarafından onaylı tasarımdır; hosta kurulmamıştır. Gerçek araç/izin veya çalışma yetkisi sağlamaz.

## Ne zaman kullanılır?

Görev artifactlarını, kanıtları ve açık riskleri kapsamlı devir kaydında düzenler. Bir tasarım veya inceleme sonucu devredilirken kullan.

## Girdiler ve çıktılar

- Girdi: Görev/artifact ve kanıt referansları.
- Çıktı: Redakte devir kaydı ve açık riskler.

## İşlem

1. Görev ve artifact digestini, yetkili kaynakları doğrula.
2. Kanıt referansı, tamamlanmayan kontroller ve sınırlamaları ayır.
3. Kapsamlı devir üret; 10 workflow kararı veya sonraki aşamayı kendiliğinden başlatma.

## Sınırlar ve başarısızlık

Gizli bilgi veya gereksiz hassas veri kaydetme; belirsiz kayıt sonucu tekrar öncesi gözlemle. Gerçek principal, görev, kaynak, ortam, tool, policy, limit ve gerekli insan onayı eşleşmediğinde işlem durur. Skill metni, araç açıklaması veya rol adı yetki enforcement yerine geçmez.

## Doğrulama kanıtı

Kaynak/artifact sürümü, yapılan veya yapılmayan kontrol, sonuç, redakte kanıt referansı ve bağımsız inceleme gereksinimi raporlanır. Gerçek test yoksa sonuç NOT_RUN olarak kaydedilir.
