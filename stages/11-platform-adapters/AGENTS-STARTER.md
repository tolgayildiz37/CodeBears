# Öneri — hedef repository AGENTS başlangıcı

Bu dosya 11 tasarım örneğidir; aktif talimat veya mevcut kök AGENTS.md değişikliği değildir. Hedef repo ve kapsam onaylandıktan sonra üst talimatlar ve repo gerçekleriyle uyum kontrol edilerek uyarlanmalıdır.

```markdown
# CodeBears proje çalışma kuralları
- PROJECT-STATUS ve ilgili aşama kaynaklarını oku; onaylı katalogları değiştirme.
- Kullanıcı onayı, çalışan ürün veya güvenlik kanıtı hakkında varsayım üretme.
- Görev, kapsam, risk ve kabul kriterlerini doğrula; ilgisiz değişiklikleri koru.
- Tool/agent kullanmadan önce etkin kimlik, yetki, insan onayı ve zorunlu guard kanıtını doğrula; eksikse dur.
- Bağımsız review için farklı yetkili principal gerekir. Child yetkisi parent kapsamını aşamaz.
- Belirsiz yan etkiyi otomatik tekrarlama; state geçişlerinde atomik revizyon/CAS gereklidir.
- Secrets ve hassas verileri kayıt veya prompt'a gereksiz taşıma.
- İlgili testleri çalıştır, yapılmayanları ve riskleri dürüstçe raporla.
```

Bu talimat metni tek başına izolasyon, yetkilendirme veya güvenlik enforcement sağlamaz.
