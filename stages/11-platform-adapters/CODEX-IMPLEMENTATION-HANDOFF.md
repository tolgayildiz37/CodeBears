# Codex'e 11 → 12 uygulama devri

**12 BAŞLAMADI.** Bu belge 12 başlatma yetkisi değildir. 01–11 tasarımlarının kullanıcı kabulü kaydedildi; MVP kararları ve 12 için açık talimat bekleniyor. Bu proje klasörü ile hedef pilot repository aynı kabul edilmez.

## Başlamadan önce kullanıcıyla kesinleşecek kararlar

1. 11 tasarım kabulü kaydedildi; açık riskleri görünür tut ve 12'ye açık geçiş talimatını bekle.
2. MVP sınırı: ilk dikey dilimin kullanıcı çıktısı, kapsam dışı işler ve ölçülebilir kabul kriterleri.
3. Gerçek pilot repository, görev ve veri sınıflandırması; mevcut kaynakların durumu ve yazma yetkisi.
4. Teknoloji stack'i, sürüm/bağımlılık politikası, hedef çalışma ortamı, depolama ve model sağlayıcı seçimi.
5. Yetkili insan, ayrı bağımsız reviewer principal, görev bazlı otonomi seviyesi, onay noktaları, bütçe ve sınırlar.
6. İlk aşamada gereken 02 gate'leri, gerçek izolasyon/egress, secret yönetimi, kimlik ve audit mekanizması; CAS ve etkili işlem uzlaştırması.
7. Test ortamı, olumsuz senaryo kanıtı, sürüm ve konfigurasyon pinleri; deployment ve veri erişimi için ayrı açık yetki.

## 12 için önerilen sıralama (uygulama değil)

Önce kapsamı ve kabul ölçütlerini yazılı hale getir; sonra 01–11 mevcut kaynakları ve değişiklikleri incele, hedef repoyu doğrula. En küçük insan gözetimli dikey dilimi tasarla. Bağımlılıklara ve test fixture'larına karar ver; policy/enforcement ve kanıt üretimini öncele. 10 sözleşmeleri ve 11 adaptör arayüzüne göre tek platformda uygulama yap, olumsuz durumları test et, bağımsız review ve kullanıcı kabulüyle ilerle. Platform seçimini ve eksik kontrolleri varsayma; boş kalan alanlar BLOCKED.

Mevcut 09 skill/tool ve 10 workflow katalogları tasarım verileridir; gerçek agent, tool, skill veya orchestration varmış gibi çağırma. 13 bağımsız değerlendirmedir, bu devir sertifika değildir.

## Güncel 12 öncesi devir

Kullanıcı beş bulgu uyarısını onayladı, token/cache ve görsel dashboard istedi. Güncel [roadmap](../../docs/product/CODEBEARS-IMPLEMENTATION-ROADMAP.md), [10–11 etki/karar kaydı](../../docs/product/10-11-RECONCILIATION-AND-OPEN-DECISIONS.md) ve [token raporlama PRD](../../docs/product/TOKEN-OBSERVABILITY-AND-REPORTING-PRD.md) bu belgedeki önceki önerileri tamamlar. 11 schema operation-aware ALLOW sorunu, Gemini yüzeyleri ve gerçek conformance açığı uzlaştırma kaydında açık. 12 için açık kullanıcı talimatı beklenir.
