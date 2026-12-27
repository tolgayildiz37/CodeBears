# Geliştirme öncesi karar önerileri — v0.1

Durum: Öneri; ürün sahibinin onayı ve özgün katalogların incelenmesi gerekir. 05 RC blokajı çözülmeden katalog bazlı nihai karar verilmiş sayılmaz.

| ID | Önerilen karar | Gerekçe ve sonuç | Onay / doğrulama |
|---|---|---|---|
| O01 | MVP için tek kullanıcı: CodeBears sahibi; tek yerel repository ve tek görev. | Organizasyonun değerini sınırlı kapsamda ölçer. Çok kullanıcılı SaaS, müşteri yönetimi ve ücretlendirme kapsam dışıdır. | Sahip kullanım senaryosunu onaylar. |
| O02 | İlk senaryo: İnsanın verdiği sınırlı bir yazılım değişikliği; gereksinim, plan, uygulama ve test kanıtıyla öneri. | Somut çıktı ve denetlenebilir bitiş sağlar. | Örnek repository, görev ve test komutu sahibi tarafından belirlenir. |
| O03 | İnsan görev kapsamını ve kabul ölçütünü belirler; değişiklikleri gözden geçirip nihai kabulü verir. | İnsan egemenliği ve denetlenebilirlik. | Onay akışı ve kullanılacak arayüz netleştirilmeli. |
| O04 | MVP'de çalışma izole workspace ile sınırlandırılır; üretim, dış sistem değişikliği ve yayın kapsam dışı. | Yan etki alanını daraltır. | İzolasyon mekanizması ve uygulanabilirliği test edilmeli. |
| O05 | Bir iş yapan uygulayıcı ve bağımsız değerlendirme sorumluluğu olsun; bağımsızlık gerçek mekanizma ve kanıtla gösterilsin. | Çıktı kalitesi tek agent beyanına dayanmaz. | Bağımsızlığın fiziksel/mantıksal sınırı tasarlanmalı. |
| O06 | Yetkiler varsayılan kapalı; araç çağrıları görev, kaynak, ortam ve işlem kapsamına göre değerlendirilir. | Önceden kabul edilmiş least privilege ve fail-closed ile uyum. | Politika motoru ve test matrisi belirlenmeli. |
| O07 | Proje kararları sürümlü Markdown; makine tarafından kullanılan kataloglar sürümlü YAML/JSON olarak saklansın. | İncelenebilirlik ve izlenebilirlik. | Özgün formatlar korunmalı; yetkili kaynak çakışmaları çözülmeli. |
| O08 | İlk uygulama Codex üzerinde yapılsın; agent ve araç sözleşmeleri platforma özgü adaptörlerden ayrı tutulsun. | Mevcut Codex kararı ve taşınabilirlik hedefiyle uyum. | İlk platformun gerçek özellikleri doğrulanmalı; diğer platformlar MVP sonrası. |
| O09 | Her görevde kapsam, kaynak sürümleri, eylemler, test sonuçları ve insan kararı kaydedilsin; sırlar kayda alınmasın. | Kanıt üretimi ve denetlenebilirlik. | Veri saklama, maskeleme ve erişim politikası belirlenmeli. |
| O10 | Tekrar deneme ve süre/maliyet sınırları konfigürasyonla sınırlandırılsın; sonlanma gerekçesi raporlansın. | Kontrolsüz döngü ve maliyetin azaltılması. | Gerçek sayısal sınırlar kullanım ve bütçeye göre belirlenmeli. |
| O11 | 05'te Required / Validated / Certified ayrımı korunmalı; sertifikasyon yalnızca onaylı rubrik ve kanıtla verilsin. | Tasarım beyanıyla doğrulanmış yetkinliği karıştırmaz. | 05 onaylı hale getirilmeden ayrıntılar kesinleştirilmez. |
| O12 | Harici PR açma, birleştirme, yayın ve üretim işlemleri ilk sürümde devre dışı. | Yetki ve onay mekanizmaları olgunlaştırılana kadar sınır sağlar. | Genişletme ayrı karar ve test gerektirir. |

## Önerilen MVP kabul senaryosu
1. İnsan kapsamı, yetkili proje yolunu ve test komutunu belirler.
2. Sistem yetki ve çalışma ortamını doğrular; doğrulama başarısızsa eylem yapılmaz.
3. Uygulayıcı planı ve değişikliği hazırlar; kapsam dışına çıkmaz.
4. Testler ve bağımsız değerlendirme yapılır; başarısız veya çalıştırılamayan kontroller açıkça raporlanır.
5. İnsan değişiklikleri, kanıtları ve sınırlamaları görerek kabul veya ret kararı verir.

## Karar gerektiren sorular
- MVP'deki ilk gerçek görev ve örnek repository hangisi?
- Nihai inceleme için istenen arayüz nedir: dosya/diff, terminal veya ayrıca bir panel?
- Çalışma ortamı, bütçe sınırı ve işletim sistemi kapsamı nedir?
- 02–04 onaylı paketleriyle 05 RC arasındaki kalan alan farkları nasıl uzlaştırılıp incelenecek?

Bu öneriler 06–11 aşamalarını tamamlanmış saymaz; nihai rol, organizasyon ve teknolojileri önceden belirlemez.

Kaynaklar artık edinildi; karşılaştırma kapsamı ve kalan işler [kaynak doğrulama raporunda](05-KAYNAK-DOGRULAMA-RAPORU.md) izlenir.
