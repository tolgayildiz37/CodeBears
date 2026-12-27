# 05 uzlaştırma ve açık kararlar

Durum: Çalışma taslağı, inceleme ve nihai kabul bekliyor. 02–04 onaylı tasarımları ve 05 önerilerini ayırır.

## Yapılanlar ve kanıt
345 AI öncelik değeri onaylı 02 v1.0 kataloğundan 05 matrisine aktarıldı. Öncelik dağılımı P0 174, P1 129, P2 32, P3 10. Onaylı 647 yetkinlik adları, sorumlulukları ve definition steward değerleri karşılaştırıldı; 05 RC'deki yedi AI sorumluluk farkı onaylı kaynakla düzeltildi. 347 AI kaynak eşlemesi ve onaylı aile/gate/contract referansları korundu. 02'nin 75 disiplin kenarı ile 05'in öneri niteliğindeki 35 yetkinlik kenarı ayrı saklandı.

Matrisi ve raporu [05 uzlaştırma klasöründe](../KAYNAKLAR/05-UZLASTIRMA/README-UZLASTIRMA.md) bulabilirsiniz. YAML ayrıştırma ve seçili karşılaştırmalar başarıyla yapıldı. Sonuçlar teknik güvenlik, semantik graph closure veya yetkinlik sertifikası değildir.

## Karar listesi
| ID | Konu | Durum ve öneri | Bağımlılık |
|---|---|---|---|
| D05-01 | Kimlik ve alias | Öneri: 02'deki kimlik ve iki alias korunsun; M04/M05 birleştirilmesin. | Özgün tanım eksikleri ve 05 incelemesi. |
| D05-02 | 30 aile | Öneri: 02'nin 21 ailesi korunsun, 05'in 9 ek ailesi gözden geçirilsin. Aile üyeliği tek başına yetki ve sertifika sağlamaz. | Ek ailelerin kapsam ve semantik incelemesi. |
| D05-03 | Tanım sahipliği | Öneri: Tek definition steward; yetki ve işletme rolleri ayrı. | 06–08 organizasyon/rol tasarımı. |
| D05-04 | Katalog ilişkileri / bağımlılık | Öneri: 72 hedefli eşleşmede ayrı kimlikler korunsun; 35 edge koşula bağlı uygulansın. | 75 disiplin kenarı ve 35 yetkinlik kenarı arasında semantik closure ve bağımsız inceleme. |
| D05-05 | L1–L5 ve kanıt durumları | Öneri: Required, Validated ve Certified ayrı durumlar olsun; henüz personel seviyesi atanmasın. | Gözlemlenebilir kriterler ve kanıt. |
| D05-06 | Doğrulama ve sertifika | Açık: Yetkili değerlendirici, bağımsızlık, eşik, sertifika süresi ve geri alma. | Gerçek senaryolar, kanıt ve insan kararı. |
| D05-07 | Öncelik | AI satır değerleri 02 onaylıdır; SW/OM 05 önerileridir. Aktif özelliğin zorunlu kontrolü ertelenmez. | Pilot kapsamı, feature/gate closure ve 05 kabulü. |
| D05-08 | .NET uzmanlığı | Öneri: 12 uzmanlık yalnızca .NET seçilirse etkinleşsin; sertifika devralınmasın. | Pilot teknoloji kararı; .NET henüz seçilmedi. |
| D05-09 | Kaynak doğruluğu | Açık: S01/S02 ve miras kalan kaynak eksikleri giderilmeli veya onaylı risk olarak yönetilmeli. | PE/CE/HE özgün açıklamalar, Agent Anatomy/A0–A4. |
| D05-10 | Pilot ve operasyon | Açık: İlk görev/repository, model/platform, bütçe, ortam, review ve veri kuralları. | Ürün sahibi tercihleri ve 06–11 tasarımı. |

## Sonraki aşama kapısı
05 RC'deki açıklamalar ve öneriler yeni matrisle uyumlu bir final pakette güncellenmeli; graph closure ve rubric örnekleri gözden geçirilmeli; değişiklikler incelenip açık riskler kabul edilmelidir. 05 kullanıcı onayı alınmadan final freeze yapılmaz. 06 organizasyon tasarımı ayrıca başlatılacaktır.
