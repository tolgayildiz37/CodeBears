# Competency Framework — Aşama 05 çalışma tasarımı

Durum: Kullanıcı 05 karar ve risk paketini 27.12.2026 tarihinde kabul etti; gerçekleşmemiş doğrulamalar ve açık riskler devam ediyor. Bkz. [kabul kaydı](ACCEPTANCE.md). Bu belge, tarihsel 05 RC’de bulunan erişim engeli ve null AI önceliği ifadelerinin yerine güncel durumu açıklar; özgün RC arşivde tutulur.

## Model ve otorite

Discipline bir sorumluluk/bilgi alanıdır; competency değerlendirilebilir kabiliyettir; family ortak sınıflandırmadır. Role sorumlulukları, personel örneği, skill yöntemi, tool işlemi, permission ve autonomy farklı kavramlardır. `primary_owner` yetkinlik tanımının sahibidir; yürütme veya onay yetkisi vermez. Önceki onaylı kataloglar tanım otoritesidir; bu çalışma matrisi bunların 05 için ortak görünümüdür.

Matris 41 disiplin, 649 kaynak ID, 647 canonical satır (635 genel, 12 koşullu .NET) içerir. 347 AI kaynak ID iki onaylı alias ile 345 AI canonical kayda eşlenir. Bu sayılar benzersiz semantik yetenek, agent ya da implementasyon sayısı olarak yorumlanmaz. 21 onaylı AI family korunur, F22–F30 ve primary-family yaklaşımı 05 tasarımı olarak kabul edildi; bu durum gerçek yetkinlik değerlendirmesi değildir. .NET henüz seçili stack değildir; parent başarı/sertifikası otomatik devralınmaz.

## Yetkinlik ve seviye

L1 Foundation, L2 Practitioner, L3 Advanced, L4 Expert, L5 Principal: seviyelerin gözlenebilir koşulları ve hard-fail kuralları `COMPETENCY-RUBRIC.yaml` ve `COMPETENCY-EVALUATION-RUBRIC.md` içindedir. Required role/görev ihtiyacı; Validated belirli kapsam ve konfigürasyonda bağımsız kanıt; Certified geçerli bağımsız değerlendirme ve yetkili insan onayına bağlı ayrı bir kayıttır. Bu üç durum birbirine otomatik dönüşmez ve null alan atanmamış demektir. L seviyesi permission değildir; aile üyeliği sertifika değildir.

## Öncelik ve kontrol

P0 foundation/kapsam etkinse zorunlu kontrol; P1 ilk kullanılabilir pilot kabiliyeti; P2 ileri olgunluk; P3 koşullu/opsiyonel alan. Onaylı 02 AI değerleri 174/129/32/10; 05 SW değerleri 84/49/38/12 ve OM değerleri 69/13/37/0 kabul edilmiş 05 tasarım değerleridir; pilot backlog veya gerçek değerlendirme değildir. Bunlar seviyelerden, riskten ve otonomiden ayrıdır. Bir özellik etkinleştiğinde zorunlu gate veya control önceliğe bakılmadan uygulanır; kanıt veya izin yoksa işlem kapalı kalır.

## Bağımlılık ve değerlendirme

02'nin 75 kenarlı disiplinden disipline grafiği, dokuz onaylı gate ve associated ID listeleri değişmeden korunur. 05'in 35 koşullu yetkinlik kenarı farklı granülaritede kabul edilmiş tasarımdır; graph'lar birleştirilmiş bir runtime graph değildir. `GATE-CLOSURE.md` tüm önerilen koşullu edge'lerin uygulanmasını varsayan muhafazakâr statik üst sınırı sunar. Gerçek özellik seçimi, kontrol kanıtı ve platform değerlendirmesi yokken runtime closure iddia edilmez.

Her değerlendirme rubric sürümü, scope, model/harness/araç sürümü, fixture, policy, bağımsız gözden geçirme ve kanıta bağlanır; gerçek sonuç üretilmeden Validated/Certified atanmaz. Denetlenebilir kararlar ve kalan riskler `DECISIONS-AND-RISKS.md` içindedir.
