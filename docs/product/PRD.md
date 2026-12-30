# CodeBears — Ürün Gereksinimleri

Durum: Taslak; onaylı 02–04 paketleri edinildi, 05–11 tasarımları kabul edildi; 12 öncesi karar önerileri incelemede, ürün kararları devam ediyor. Kaynaklar: [01](https://chatgpt.com/c/6b1d3925-f734-83eb-8e91-4111fa27c390), [02](https://chatgpt.com/c/6b1e81c0-7364-83eb-8450-005bbab5a784), [03](https://chatgpt.com/c/6b1ee0c1-9f24-83ed-8478-ad0b00a1cec6), [04](https://chatgpt.com/c/6b1f3638-20bc-83eb-bed6-b09f1b742033), [05](https://chatgpt.com/c/6b1f4645-8288-83ed-93df-6a3cf50cbdc6). 05 proje dışında bulunmuştur.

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
01–04 tasarım/onay aşamaları tamamlanmış olarak raporlandı; 05–11 tasarımları kabul edildi; 12 öncesi ürün kararları açık. MVP özellikleri, platform sınırı ve kabul kriterleri henüz onaylanmış değildir. Gerçeklemenin kararlar alındıktan sonra Codex üzerinde sürdürülmesi kullanıcı tarafından belirtilmiştir. [01, 05]

Ayrıntılar: [Proje durumu ve kaynaklar](../../archive/legacy-snapshot/PRD/02-PROJE-DURUMU-VE-KAYNAKLAR.md) · [Karar kaydı](../../archive/legacy-snapshot/PRD/03-GELISTIRME-ONCESI-KARARLAR.md).

## 6. Kaynak doğrulaması güncellemesi
Onaylı 02–04 paketleri ve 05 RC edinildi. 02 katalog öncelikleri çıkarıldı; 03/04 için proje kaynaklarındaki beşer dosya ZIP içeriğiyle eşleşti. Kaynak karşılaştırması yapıldı; bazı özgün kaynak boşlukları ve kapsamlı uygulama/semantik değerlendirme açık. Ayrıntı: [Kaynak doğrulama raporu](../../archive/legacy-snapshot/PRD/05-KAYNAK-DOGRULAMA-RAPORU.md).

## 7. 05 uzlaştırma güncellemesi
Onaylı 02 AI öncelikleri ve 02–04 yetkinlik tanımları 05 çalışma matrisine aktarıldı ve seçili alanlar doğrulandı. 05 aileleri ve SW/OM öncelikleri kabul edilmiş tasarımdır; koşullu graph closure analizi yapıldı; gerçek platform closure doğrulaması, açık riskler devam eder. Bkz. [05 uzlaştırma ve açık kararlar](../../archive/legacy-snapshot/PRD/06-05-UZLASTIRMA-VE-ACIK-KARARLAR.md).

## Güncel aşama
[05 teslimat ve 06 devir paketi](../../stages/05-competency-framework/README.md) bu belgedeki eski durum notlarından daha günceldir.

## 8. 06 organizasyon tasarımı
05 karar ve risk paketi 27.12.2026 tarihinde kullanıcı tarafından kabul edildi. 06 katmanlı organizasyon, insan gözetimi ve bağımsız assurance tasarımı hazırlandı; 06 kullanıcı tarafından onaylandı ve 07 rol tasarımı daha sonra kabul edildi. 08 personel tasarımı kullanıcı tarafından kabul edildi; 09 ayrı aşamada tasarlandı ve 10 başlatılmadı. [06 tasarımı](../../stages/06-organizational-design/ORGANIZATIONAL-DESIGN.md).

## 9. 07 rol ve sorumluluk tasarımı
06 kullanıcı kabulü kaydedildi. 07 kapsamında 11 rol ve 33 asgari gereksinim tasarlandı ve kullanıcı tarafından kabul edildi; gerçek yetkilendirme yapılmadı. 08 personel tasarımı kullanıcı tarafından kabul edildi. [07 tasarımı](../../stages/07-role-responsibility/ROLE-DESIGN.md) · [Sade yol haritası](PROJE-YOL-HARITASI-REHBERI.md).

## 10. 08 sanal personel tasarımı
07 rol tasarımı kullanıcı tarafından kabul edildi. 08 kapsamında beş aday personel tanımı hazırlandı; gerçek instance, grant veya sertifika yoktur. Erişilemeyen özgün tanımların yerine 08 kapsamında yeni 16 bileşenli anatomy ve A0–A4 modeli tasarlandı; tarihi eşdeğerlik veya personele seviye ataması iddia edilmedi. 09 skill/tool tasarımı kullanıcı tarafından kabul edildi; 10 ayrı aşamada tasarlandı ve 11 tasarımı kullanıcı tarafından onaylandı. [08 tasarımı](../../stages/08-virtual-employee/VIRTUAL-EMPLOYEE-DESIGN.md).

## 11. Anatomy ve otonomi modeli
Kullanıcının talebiyle 08 kapsamında [yeni 16 bileşenli agent anatomy](../../stages/08-virtual-employee/AGENT-ANATOMY.md) ve [A0–A4 modeli](../../stages/08-virtual-employee/AUTONOMY-MODEL.md) eklendi. Otonomi herhangi bir yetki veya insan onayı muafiyeti sağlamaz; özgün tarihsel tanım eksikliği sürer.

## 12. 09 skill ve tool tasarımı
08 sanal personel, anatomy ve A0–A4 modeli kullanıcı tarafından kabul edildi. 09 kapsamında yedi skill ve on araç sözleşmesi tasarlandı ve kullanıcı tarafından kabul edildi; gerçek skill kurulumu, tool, yetki veya runtime test yapılmadı. 10 workflow tasarımı kullanıcı tarafından kabul edildi; 11 kullanıcı tarafından onaylandı. [09 tasarımı](../../stages/09-skill-tool-library/SKILL-TOOL-DESIGN.md).

## 13. 10 iş akışı ve iş birliği tasarımı
09 skill ve tool tasarımı kullanıcı tarafından kabul edildi. 10 kapsamında insan gözetimli pilot, bağımsız review ve unknown-outcome recovery tasarlandı; gerçek çalışma veya güvenlik enforcement yapılmadı. 11 tasarımı kullanıcı tarafından onaylandı. [10 tasarımı](../../stages/10-workflow-collaboration/WORKFLOW-DESIGN.md).

## 14. 11 platform adaptörü tasarımı

10 tasarımı kullanıcı tarafından onaylandı. 11, dört platform için belgesel özellik matrisi, ortak güvenlik sözleşmesi ve test planı sunar. Bu bir ürün uygulaması veya platform uygunluk kanıtı değildir. Eksik zorunlu kontrol engeller; MVP/pilot/stack/kabul kriterleri kararı ve açık 12 talimatı öncesinde 12 başlatılmaz. [11 tasarımı](../../stages/11-platform-adapters/README.md).

## 15. Yeni ürün yönü — kullanıcı gereksinimleri ve araştırma

Kullanıcı CodeBears'ın npm ile dağıtılabilen, user/workspace seviyesinde kurulabilen, platform bağımsız core ve platform adapterleri olan AI-driven development framework olmasını; bağımsız kayıtlı projelerde worktree üzerinden, aşamalar arasında farklı platformlarla uçtan uca iş yürütmesini istedi. İşe özel pipeline, SDD, prompt/context/harness/loop mühendisliği, bulgu/model değerlendirmesi, kurumsal öğrenme vault'u ve ölçüme dayalı retrieval araştırması gereklidir. Bu yön kullanıcı beklentisidir; ayrıntılı mimari/teknoloji kararları öneri olup henüz kabul edilmiş değildir. 01–11 onayları ve güvenlik koşulları sürer; yeni yönle etki analizi yapılacaktır. [Araştırma ve önerilen plan](AI-DRIVEN-FRAMEWORK-RESEARCH-AND-PLAN.md).

## 16. Sohbet entegrasyonu ve iki turlu review gereksinimi

Review platform adaptörleriyle yürütülür; core platform bağımsız kural ve kanıtları yönetir. Kullanıcı en fazla iki review turu, mevcut platform sohbetlerinden GSD benzeri çalışma, bir kez yapılandırılan platformlar arası routing ve Google/Gemini/Antigravity kapsamını istedi. Bulgu eşiği araştırması sonraki bölümde güncellenmiştir. Onaylı 10/11 etkileri ve uygulama/konformans [araştırmada](CHAT-ADAPTER-AND-REVIEW-RESEARCH.md); 12 başlatılmadı.

## 17. Review değerlendirmesi ve platformlar arası kullanım

Kullanıcı review adaptörleri, iki tur üst sınırı, uyarı verip akışa devam ve modelin bir işten kalıcı yetersiz ilan edilmemesi dahil belirtilen önerileri kabul etti. Kullanıcı, iş başına beş doğrulanmış High/Critical için ayarlanabilir uyarıyı başlangıç kararı olarak onayladı; kalite ve yetki gate’leri ayrı geçerlidir. Codex→OpenCode geçişi otomatik routing veya yetkilendirilmiş manuel handoff olarak tasarlanır; çalışma zamanı kanıtı yoktur. [Değerlendirme ve routing](REVIEW-EVAL-AND-ROUTING-DECISIONS.md). 12 başlatılmadı.

## 18. Token gözlemlenebilirliği ve kullanıcı onayı

Kullanıcı beş farklı doğrulanmış High/Critical bulguda yalnız uyarı/devam önerisini onayladı; tek işten genel model yetersizliği çıkarılmaz. Ayrıca OpenTelemetry aracılığıyla kaynakların sunduğu token ve cache kullanımını ölçen, maliyet ve verimlilik bilgilerini gösteren, animasyonlu ve filtrelenebilir grafik raporları istedi. Bilinmeyen veriler sıfır olarak gösterilmez; veri sağlayıcısının ayrımı ve coverage korunur. Gereksinimler ve kabul örnekleri: [token raporlama PRD](TOKEN-OBSERVABILITY-AND-REPORTING-PRD.md). 10–11 etki analizi: [uzlaştırma](10-11-RECONCILIATION-AND-OPEN-DECISIONS.md). [Son plan ve roadmap](CODEBEARS-IMPLEMENTATION-ROADMAP.md); 12 BAŞLAMADI.

## 19. 12 implementasyonu başlangıcı

Kullanıcı son planı onaylayarak 12 MVP gelişimini başlattı; ücretsiz/fixture ile ilerleme ve ücretli çağrıdan önce sorma tercihini belirtti. İlk offline ürün dilimi için [12 checkpoint](../../stages/12-mvp-implementation/README.md). MVP, gerçek adaptör uygunluğu, bağımsız review, OpenTelemetry ve sertifikasyon tamamlanmadı.

## 20. Reviewer seçimi ve insan kararı

Kullanıcı review görevini seçilen agent'ın yürütmesini istedi. Reviewer agent ile üretici için farklı isimler yeterli kimlik kanıtı değildir; yetkili gerçek principal'lar ve review evidence güvenilir otoriteyle doğrulanmalıdır. İnsan kararı ayrı bir adımdır. Fixture yaşam döngüsü bunu simüle eder ancak gerçek kimlik veya ACCEPTED sağlamaz; [12 checkpoint](../../stages/12-mvp-implementation/DECISIONS-AND-CHECKPOINT.md).

## 21. GitHub review kanıt adaptörü

İsteğe bağlı GitHub adaptörü PR ve review kayıtlarını salt okunur doğrular; core platform bağımsız kalır. GitHub bot/user hesap tipi tek başına gerçek agent yürütmesini veya fiziksel insan varlığını kanıtlamaz; yetkili principal broker ve güncel artifact/policy bağları olmadan nihai kabul yoktur. Kullanıcı gerçek bot hesabı olmadığını, fixture ile devam edilmesini belirtti.

## 22. Vault uygulama durumu (12.7)

Proje kapsamlı SQLite ders adayları FTS5 ile aranır; içerik digest'iyle ilişkili yerel inceleme beyanları güncellik, iptal ve süre kontrolünden geçer. Seçili güncel notlar manuel devir paketine güvenilmeyen referans olarak eklenir; politika veya doğrulanmış insan kararı değildir. Markdown, SQLite kaynağından dışa aktarılan ve kullanıcı değişiklikleri üzerine yazılmayan anlık görüntüdür. Fixture review'daki confirmed High/Critical bulgular kaynaklı aday oluşturur. Gerçek review entegrasyonu, doğrulanabilir inceleme otoritesi ve gerçek uçtan uca değerlendirme açık kalır. Vektör veritabanı benchmark olmadan zorunlu değildir.

## 23. Pilot ve paket hazırlığı uygulama durumu (12.8)

Birleşik çevrimdışı fixture pilotu ve private npm paket hazırlığı, yerel tarball/SBOM/lisans envanteri/hash raporu sunar. Yerel rapor imzalı provenance veya lisans uygunluk kararı değildir. Gerçek pilot, doğrulanabilir review/insan otoritesi, canlı platform/telemetri ve release doğrulamaları tamamlanmadan MVP ve public release tamamlanmış sayılmaz.

## 24. Yerel tanı ve geçmiş veriler

İş geçişi önizlemesi kapsam ve revision varlığını yerel olarak kontrol eder; yetki gerektiren guardlar bilinmiyorsa gerçek geçiş yapmaz. OpenTelemetry örnekleri açık komutla revision bazında yerel olarak saklanabilir; canlı veya sürekli ölçüm değildir. Eski kullanım kayıtları dashboard ve JSON raporunda yeni kayıtlardan ayrı gösterilir; örtüşme bilinmediğinden token toplamlarına eklenmez.

## 25. Gerçek iş ve worktree uzlaştırması

Gerçek işte yalnız doğrulanabilen OUTCOME_UNKNOWN → BLOCKED ve revision kontrollü iptal uygulanır; bu işlemler dış etkinin çözüldüğünü iddia etmez. Yeni Git worktree-add için yerel terminal başarı kaydı ile doğrulanan kayıtlı Git durumu eşleşirse hazırlık durumu uzlaştırılır. Eski kanıtsız veya belirsiz checkout işlemleri ve yetki/review gerektiren geçişler açık kalır.

## 26. Manuel planlama ve kullanıcı kaynaklı agent review

Yerel operatör, sınırlı manuel planlama için sıfır maliyet ve risk/süre/işlem limiti beyan eder; gerçek iş READY olabilir ancak bu otomatik model/araç yürütme izni değildir. Gerçek işte agent review'ları en fazla iki tur kullanıcı beyanı olarak saklanabilir, farklı fingerprint üzerinden beş High/Critical uyarısı üretilir; kimlik ve artifact doğrulanmış sayılmaz. High/Critical aday dersler gerçek yetkili review olana kadar güvenilmeyen kayıt olarak kalır.

## 27. Ağsız adaptör süreci

Açık kullanıcı komutuyla planlama/review için route üzerinden ağsız salt okunur CLI süreci başlatılır; işlem ve yerel oturum kimliği kaydedilir, belirsiz sonuç otomatik tekrar edilmez. Review JSON'u süreç çıktı hash'i ve gözlenen commit kimliğine bağlanabilir; bu model kimliği, dosya içeriği veya bağımsız kabul doğrulaması değildir. Desteklenen Codex terminal usage alanları süreç beyanı olarak yerel usage/OTel defterine işlenir; eksik veriler UNKNOWN ve gerçek sağlayıcı/model doğrulaması açık kalır.

## 28. Ağsız implementation ve artifact bağı

Kullanıcının iş/revision ve worktree içeriğine bağlı açık beyanı varsa Codex/OpenCode implementation süreci yalnız ayrılmış worktree'ye ağsız yazabilir. Git metadata ayrı salt okunur bağlanır. İçerik, index ve durum özeti producer/reviewer süreçlerine bağlanır; sonraki değişiklik review bağını geçersiz kılar. OpenCode step token verisi eksik veya tutarsızsa UNKNOWN korunur. Bu yerel kontroller imzalı provenance, gerçek model yürütme kanıtı veya bağımsız kimlik doğrulaması değildir.

## 29. Ağsız sıralı pipeline

Explicit worktree yazma beyanı ve mevcut route ayarlarıyla planning → implementation → review süreçleri sırayla çalıştırılır. Önceki plan, sonraki aşamaya güvenilmeyen veri olarak aktarılır; hata/UNKNOWN sonucu devamı engeller. Yapılandırılmış review iş ve artifact'a bağlanır ancak agent kimliği, test/deploy sonucu veya kabul doğrulanmış sayılmaz.

## 30. Gerçek ücretsiz pilot ve kota hata işleme

OpenCode ücretsiz modelleriyle sentetik gerçek görev denenmiş, sağlayıcı free-limit/429 döndürdüğünden model tamamlanması ve kullanım verisi elde edilmemiştir. Adaptör tanıları bildirilen platform oturum kimliği ve tanınmış kota kodunu ham sağlayıcı hata içeriği saklamadan tutar; aynı platform oturumu bağımsız reviewer sayılmaz. Farklı bildirilen ID'ler tek başına model/kimlik veya review doğrulaması değildir.
