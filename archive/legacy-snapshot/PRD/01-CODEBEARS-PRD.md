# CodeBears — Ürün Gereksinimleri

Durum: Taslak; onaylı 02–04 paketleri edinildi, 05 çalışma matrisinde kaynak uzlaştırması yapıldı; tasarım incelemesi ve ürün kararları devam ediyor. Kaynaklar: [01](https://chatgpt.com/c/6b1d3925-f734-83eb-8e91-4111fa27c390), [02](https://chatgpt.com/c/6b1e81c0-7364-83eb-8450-005bbab5a784), [03](https://chatgpt.com/c/6b1ee0c1-9f24-83ed-8478-ad0b00a1cec6), [04](https://chatgpt.com/c/6b1f3638-20bc-83eb-bed6-b09f1b742033), [05](https://chatgpt.com/c/6b1f4645-8288-83ed-93df-6a3cf50cbdc6). 05 proje dışında bulunmuştur.

## 1. Vizyon
CodeBears, yazılım şirketindeki işleri uzmanlaşmış sanal personellerin, tanımlı yetkinlikler, sorumluluklar, araçlar ve insan gözetimi çerçevesinde birlikte yürütmesini amaçlayan AI-native organizasyondur. Tasarım yetkinliklerden başlar; rol ve personeller sonradan oluşturulur. Sanal personel yalnızca prompt değil, kimliği, yetkinlik profili, protokolü, yetki sınırları ve ölçülebilir başarı kriterleri olan bir bileşendir. [01]

## 2. Ürün ilkeleri ve iş kuralları
Aşağıdakiler sohbetlerde benimsenmiş yönü özetler; özgün manifesto ve kataloglar ayrıntılar için otoritedir.

- **BR-01 İnsan egemenliği:** İnsan nihai kontrolü korur; kritik işlemler için insan onayı gerekir. [01, 04]
- **BR-02 Yetkinlik önce gelir:** Rol/personel tasarımından önce ihtiyaç duyulan disiplin ve yetkinlikler belirlenir. [01]
- **BR-03 Yetki yetenek değildir:** Araç kullanımı personelin yetkisi, görev kapsamı, araç ve ortam politikaları ve gerekli onaylarla sınırlandırılır; varsayılan en az yetkidir. [01]
- **BR-04 Kapalı hata davranışı:** Yetki, güvenlik politikası veya zorunlu onay doğrulanamıyorsa ilgili işlem çalıştırılmaz. [01, 04]
- **BR-05 Bağımsız doğrulama:** Üretilen sonuç ve gerektiğinde yan etkiler kanıtla değerlendirilir; yalnızca agent beyanı yeterli değildir. [01, 04]
- **BR-06 Doğrulanmış yetkinlik:** Bir yetkinliğin tanımlanması veya istenmesi, ölçülüp doğrulandığı ya da sertifikalandırıldığı anlamına gelmez. 05'teki ayrım RC düzeyindedir. [01, 05]
- **BR-07 Kurumsal kaynak:** Kalıcı bilgi, yalnızca sohbet hafızasında değil, merkezi, erişilebilir ve sürümlenebilir kaynaklarda tutulur. [01]
- **BR-08 Taşınabilirlik:** Model ve harness bağımsızlığı hedeflenir; Codex, Claude Code, OpenCode ve Copilot gibi ortamlar arasında aynı davranış garanti edilmez. [01]
- **BR-09 Sınırlı özerklik:** Agentlar tanımlı görev, yetki ve çalışma sınırları içinde çalışır; kontrol düzlemi korunur. [04]
- **BR-10 İş akışı ve onay:** Aşamalar onay ve geçiş koşullarıyla yönetilir. Kullanıcının bir aşama için verdiği toplu çalışma yetkisi o kapsamda geçerlidir. [01–05]
- **BR-11 Araç sözleşmesi:** Araçlar girdi/çıktı, yetki, yan etki, hata ve kaynak sınırlarını tarif eden sözleşmelerle tanımlanır. MCP öncelikli bir seçenek olabilir; tek entegrasyon yöntemi değildir. [01]
- **BR-12 Değişiklik izlenebilirliği:** Onaylı katalog kimlikleri ve kararları korunur; konsolidasyonda kaynak eşlemesi ve değişiklik geçmişi tutulur. [02]

## 3. İşlevsel gereksinimler
Bunlar görüşmelerden çıkarılmış ürün gereksinimleridir; uygulama mevcut olarak doğrulanmamıştır.

| ID | Gereksinim | Kabul ölçütü adayı | Kaynak |
|---|---|---|---|
| FR-01 | Disiplinleri ve yetkinlikleri sürümlü kataloglarda yönetmek | Her kayıt kimlik, kapsam, sahiplik ve kaynak sürümüyle izlenebilir. | 01–05 |
| FR-02 | Sanal personelin yetkinlik ve yetki profilini tanımlamak | Profilde görev, gerekli yetkinlik, araç izinleri ve sınırlar görülebilir. | 01 |
| FR-03 | İşi uygun personel/iş akışına yönlendirmek | Atanan işin kapsamı, sorumlusu ve sonucu kaydedilir. | 01 |
| FR-04 | Araç işlemlerini politika ve risk bağlamında yetkilendirmek | Yetkisiz veya gerekli onayı bulunmayan çağrı çalıştırılmaz. | 01 |
| FR-05 | Çıktıları ve işlemleri değerlendirmek | Değerlendirme kanıtı, kriteri ve sonucu birbirine bağlanır. | 01, 05 |
| FR-06 | Kurumsal bilgi ve deneyimi yönetmek | Bilgi kaynağı ve sürümü izlenebilir; hafıza otomatik olarak mutlak doğru sayılmaz. | 01 |
| FR-07 | Farklı model ve platformlara uyum sağlamak | Platform özellikleri doğrulanır; karşılanamayan güvenlik gereksinimleri açıkça raporlanır. | 01 |
| FR-08 | Çalışmaları ve kararları gözlemlenebilir kılmak | Görev, araç işlemi, sonuç ve karar için ilgili iz kaydı tutulur; veri kapsamı ayrıca belirlenir. | 01 |

## 4. Kalite ve sınırlar
Güvenlik, erişim, gözlemlenebilirlik, hata yönetimi, sürümleme ve denetlenebilirlik temel tasarım hedefleridir. Ölçülebilir performans, maliyet, kullanılabilirlik, gizlilik, saklama ve kurtarma hedefleri henüz belirlenmemiştir. Hiçbir katalog tasarımı gerçek uygulama güvenliğinin, sertifikasyonun veya mevzuata uyumun doğrulandığı anlamına gelmez. [03, 04]

## 5. Kapsam ve geliştirmeye hazırlık
01–04 tasarım/onay aşamaları tamamlanmış olarak raporlandı; 05 taslağı kaynak sürüm uyuşmazlığı nedeniyle bloke. Organizasyon, roller, personeller, kütüphane, iş akışları ve platform adaptörleri sonraki tasarım aşamalarıdır. MVP özellikleri, platform sınırı ve kabul kriterleri henüz onaylanmış değildir. Gerçeklemenin kararlar alındıktan sonra Codex üzerinde sürdürülmesi kullanıcı tarafından belirtilmiştir. [01, 05]

Ayrıntılar: [Proje durumu ve kaynaklar](02-PROJE-DURUMU-VE-KAYNAKLAR.md) · [Karar kaydı](03-GELISTIRME-ONCESI-KARARLAR.md).

## 6. Kaynak doğrulaması güncellemesi
Onaylı 02–04 paketleri ve 05 RC edinildi. 02 katalog öncelikleri çıkarıldı; 03/04 için proje kaynaklarındaki beşer dosya ZIP içeriğiyle eşleşti. 05 tam uzlaştırma, kaynak boşlukları ve kullanıcı kabulü hâlâ açık. Ayrıntı: [Kaynak doğrulama raporu](05-KAYNAK-DOGRULAMA-RAPORU.md).

## 7. 05 uzlaştırma güncellemesi
Onaylı 02 AI öncelikleri ve 02–04 yetkinlik tanımları 05 çalışma matrisine aktarıldı ve seçili alanlar doğrulandı. 05 aileleri ve SW/OM öncelikleri öneri niteliğindedir; graph closure, açık riskler ve 05 nihai kabulü devam eder. Bkz. [05 uzlaştırma ve açık kararlar](06-05-UZLASTIRMA-VE-ACIK-KARARLAR.md).
