# A0–A4 Otonomi Modeli — CodeBears 08

**Durum:** Yeni 08 tasarımı 27.12.2026 tarihinde kullanıcı tarafından onaylandı; profile seviye atanmadı ve gerçek enforcement doğrulanmadı. Önceki sohbette geçen A0–A4 seviyelerinin tam açıklamaları erişilebilir olmadığından bu model o açıklamaların birebir devamı veya geçmiş onayı değildir.

Otonomi, **zaten yetkilendirilmiş bir görevde hangi çalışma biçiminin kullanılabileceğini** tarif eder. Yetki, erişim, risk sınıfı, yetkinlik seviyesi ve sertifikasyon ayrıdır. Yüksek A seviyesi tek başına yeni araç veya kaynağa erişim, insan onayı muafiyeti ya da bağımsız reviewer yetkisi vermez.

| Seviye | Çalışma biçimi | İzin verilebilecek işlem sınıfı | Sınır / örnek |
|---|---|---|---|
| **A0** | İnsan yürütür | Agentın başlattığı işlem yok | Tanım pasif tutulur; etkin görev çalıştırılmaz. |
| **A1** | Öneri ve yetkili okuma | İzinli okuma ve yan etkisiz taslak | İzinli belgeyi okuyup insan için öneri hazırlayabilir. Erişim izni, veri sınıfı ve politika yine kontrol edilir. |
| **A2** | İzole çalışma | A1 + yetkili sandbox içinde sınırlı değişiklik/test | Doğrulanmış izole ortamda test veya kod değişikliği; izinsiz dış etki yok. İzolasyon yoksa DENY. |
| **A3** | Kontrollü dış etki | A2 + açıkça yetkilendirilmiş sınırlı dış işlem | Belirli PR gibi işlem yalnız yetki ve R3/politika koşulları sağlandığında; politika onay gerektiriyorsa önce insan onayı. |
| **A4** | Sınırları tanımlı çok adımlı yürütme | A3 işlem sınıfları + kapsamlı çok adımlı koordinasyon | Onaylı kapsam ve limitlerde adımlar yürütülür; yeni yetki yaratılmaz, kritik insan onayları beklenir. |

Seviyeler bir **üst sınırdır**; alt seviyede sıralanan bir eylem dahi gerçek principal, rol, görev, kaynak, tool, ortam, politika, kontrol ve onay tarafından izin verilmediyse yapılamaz. `A0`ın tanımı pasif profildir; insanın kendi işlemleri için bir agent yürütme izni sayılmaz.

## Değişmeyen korumalar

- R4 kritik işlemde seviyeden bağımsız yetkili insan onayı zorunludur. R3 için yürürlükteki politika onay gerektiriyorsa onay zorunludur; bu model R3 için otomatik muafiyet tanımlamaz.
- Onay hedef, işlem, parametre, artifact/sürüm ve politika kapsamına bağlıdır; geçerli süre ve durum kontrol edilir. Kapsam veya artifact değişirse uygun yeniden onay aranır.
- Zorunlu kontrol, izin, izolasyon, bütçe, süre veya görev sınırı bilinmiyorsa işlem durur. Delegasyon kapsamı, yetkiyi, otonomi tavanını veya bütçeyi büyütemez.
- Aynı gerçek özne kendi ürettiği işin tek bağımsız değerlendiricisi olamaz. Ayrı profil veya session tek başına bağımsızlık kanıtı değildir.
- Agent politika, kendi izni, sertifikası veya istisnasını kendisi onaylayamaz. Prompt seviyesi veya bu doküman teknik güvenlik enforcement değildir.

## Atama ve değişiklik

Bu aşamada beş profile **hiçbir A seviyesi atanmamıştır**. Göreve özgü önerilen seviye, yetkili insan/politika tarafından onaylanan tavan ve gerçek etkili seviye ayrı kayıtlardır; hepsi henüz `null`. Aktivasyon, tanımlı scope ve sayısal kaynak limitleri ile uygulanabilir kontrollerin bağımsız doğrulanmasına bağlıdır.

Görev kapsamı, kaynak, risk, araç, policy, model/harness veya limit değişirse yeni etki analizi ve gerekiyorsa yeniden onay/değerlendirme yapılır; limit dolarsa durdurulur. 09 tool/skill tasarımı, 10 workflow, 11 adaptör ve 12 uygulama aşamalarında bu model somut kontrol ve testlerle bağlanmalıdır. [Makinece okunur model](AUTONOMY-MODEL.yaml).
