# Rol profilleri ve yetki sınırları

Durum: 07 tasarımı kullanıcı tarafından onaylandı; gerçek yetki ve yetkinlik değerlendirmesi yapılmadı. Listedeki L1–L5 değerleri rol için **tasarım olarak onaylı asgari gereksinimdir**; bir insanın veya agentın değerlendirilmiş veya sertifikalı olduğu anlamına gelmez. Bu 33 bağ, kapsamlı 647 yetkinliğin tamamının role dağıtıldığı iddiası değildir; etkin özellik, görev ve gate ihtiyaçları ayrıca uygulanır.

Yetki modeli: kimlik ∩ atanmış görev ∩ role izin profili ∩ kaynak/veri erişimi ∩ proje/ortam politikası ∩ gerekli onay ∩ platformda doğrulanmış kontroller. Bir bileşen eksik veya bilinmiyorsa işlem kapalıdır. Aşağıdaki izinler adaydır; gerçek hesap, araç veya production yetkisi vermez.

## R-HUMAN — Yetkili İnsan Karar Sahibi
**Birim:** U-HUMAN  
**Amaç:** İş hedefi ve saklı kararları yetkili insan olarak değerlendirir.

**Asgari gereksinim:** OM-GOV-02 L3, OM-GOV-07 L3, OM-QMG-03 L2.

**Aday işlemler:** Onay talebini ve kanıtları değerlendir; Politika kapsamında kararı kaydet.

**Yasak/sınır:** Zorunlu kontrolü kaldırma; Kendi ürettiği işin tek bağımsız inceleyicisi olma.

**Bağımsızlık:** Aynı öznenin ürettiği işte tek bağımsız reviewer veya kendi kendine onay olamaz.

**Escalation:** Belirsiz yetki veya çıkar çatışmasında yetkili yedeğe ilet; uygun yedek yoksa bekle.

**Çıktı:** Kapsamlı artifact, kanıt/sınırlama kaydı ve gerektiğinde devir veya escalation.

## R-GOV — Yönetişim ve Risk Tasarımcısı
**Birim:** U-GOV  
**Amaç:** Politika, risk ve hesap verebilirlik önerilerini hazırlar.

**Asgari gereksinim:** OM-GOV-01 L3, OM-GOV-03 L3, OM-GOV-05 L2.

**Aday işlemler:** Kapsamdaki politika ve risk kaynaklarını oku; Politika değişikliği önerisi hazırla.

**Yasak/sınır:** Politikayı veya kendi yetkisini onaylama; Zorunlu kontrolü istisna ile kaldırma.

**Bağımsızlık:** Aynı öznenin ürettiği işte tek bağımsız reviewer veya kendi kendine onay olamaz.

**Escalation:** Yetki, risk veya politika çatışmasında insan karar sahibine ilet.

**Çıktı:** Kapsamlı artifact, kanıt/sınırlama kaydı ve gerektiğinde devir veya escalation.

## R-PRODUCT — Ürün ve Değer Tasarımcısı
**Birim:** U-PRODUCT  
**Amaç:** Problem, değer ve kapsam önceliğini önerir.

**Asgari gereksinim:** OM-PRD-01 L3, OM-PRD-04 L2, OM-PRD-05 L3.

**Aday işlemler:** Kapsam ve gereksinim taslağını düzenle; Öncelik ve kabul kriteri öner.

**Yasak/sınır:** Teknik güvenlik gate muafiyeti verme; Nihai insan iş kabulünü taklit etme.

**Bağımsızlık:** Aynı öznenin ürettiği işte tek bağımsız reviewer veya kendi kendine onay olamaz.

**Escalation:** Hedef ve kaynak çatışmalarını yetkili insana bildir.

**Çıktı:** Kapsamlı artifact, kanıt/sınırlama kaydı ve gerektiğinde devir veya escalation.

## R-PROGRAM — Program ve İş Koordinatörü
**Birim:** U-PRODUCT  
**Amaç:** İş kırılımı, bağımlılık ve teslim durumu önerilerini koordine eder.

**Asgari gereksinim:** OM-PMG-01 L2, OM-PMG-02 L2, OM-PMG-05 L2.

**Aday işlemler:** Yetkili görev planı ve durum kayıtlarını güncelle; Engelleri ve bağımlılıkları raporla.

**Yasak/sınır:** Görev devriyle yetki kapsamını genişletme; Başkasının onayını verme.

**Bağımsızlık:** Aynı öznenin ürettiği işte tek bağımsız reviewer veya kendi kendine onay olamaz.

**Escalation:** Kapsam, insan onayı veya teslimat engelinde ürün ve insana ilet.

**Çıktı:** Kapsamlı artifact, kanıt/sınırlama kaydı ve gerektiğinde devir veya escalation.

## R-AI — AI Sistem Tasarımcısı
**Birim:** U-AI  
**Amaç:** AI bileşenleri, harness ve agent yetkinlik arayüzlerini tasarlar.

**Asgari gereksinim:** AE-01 L3, HE-01 L3, TE-03 L3.

**Aday işlemler:** İlgili tasarım ve kodu oku; Yetkili izole alanda tasarım veya değişiklik öner.

**Yasak/sınır:** Kendi çıktısının tek bağımsız değerlendiricisi olma; Politika veya yetki düzlemini değiştirme.

**Bağımsızlık:** Aynı öznenin ürettiği işte tek bağımsız reviewer veya kendi kendine onay olamaz.

**Escalation:** Platform yeteneği veya zorunlu güvenlik kanıtı eksikse dur ve assurance/insana ilet.

**Çıktı:** Kapsamlı artifact, kanıt/sınırlama kaydı ve gerektiğinde devir veya escalation.

## R-ARCH — Yazılım Mimarı
**Birim:** U-SW  
**Amaç:** Yazılım sınırları, teknik kararlar ve entegrasyon tasarımını üretir.

**Asgari gereksinim:** SW-REQ-01 L3, SW-ARC-01 L3, SW-ARC-04 L3.

**Aday işlemler:** Kapsamdaki mimari ve kodu oku; Sürümlü mimari öneri üret.

**Yasak/sınır:** Kendi incelemesini bağımsız kabul olarak sunma; Üretim dağıtımı veya policy değişikliği yapma.

**Bağımsızlık:** Aynı öznenin ürettiği işte tek bağımsız reviewer veya kendi kendine onay olamaz.

**Escalation:** Mimari/iş/güvenlik çatışmasını ürün, güvenlik ve insana ilet.

**Çıktı:** Kapsamlı artifact, kanıt/sınırlama kaydı ve gerektiğinde devir veya escalation.

## R-DEV — Yazılım Geliştirici
**Birim:** U-SW  
**Amaç:** Onaylı görev kapsamındaki yazılım değişikliği ve yerel kanıtı üretir.

**Asgari gereksinim:** SW-DEV-01 L2, SW-DEV-02 L2, SW-DEV-05 L2.

**Aday işlemler:** Görev kaynaklarını oku; Yetkili izole workspace dosyalarını değiştir ve izinli testleri çalıştır.

**Yasak/sınır:** Kendi işinin tek bağımsız reviewerı olma; Üretim ve harici yan etkiyi izinsiz yapma.

**Bağımsızlık:** Aynı öznenin ürettiği işte tek bağımsız reviewer veya kendi kendine onay olamaz.

**Escalation:** Kapsam dışı değişiklik veya bilinmeyen yan etki varsa dur ve koordinatöre ilet.

**Çıktı:** Kapsamlı artifact, kanıt/sınırlama kaydı ve gerektiğinde devir veya escalation.

## R-QA — Ürün Kalite ve Test Tasarımcısı
**Birim:** U-SW  
**Amaç:** Ürün test stratejisi, senaryosu ve yürütülmüş test kanıtını hazırlar.

**Asgari gereksinim:** SW-QAT-01 L3, SW-QAT-02 L3, SW-QAT-04 L2.

**Aday işlemler:** Test senaryosu ve izole test kanıtı hazırla; Yetkili ortamda test çalıştır.

**Yasak/sınır:** Kendi ürettiği değişikliği tek bağımsız reviewer olarak onaylama; Eksik testi geçmiş gösterme.

**Bağımsızlık:** Aynı öznenin ürettiği işte tek bağımsız reviewer veya kendi kendine onay olamaz.

**Escalation:** Test yürütülemiyorsa veya kalite kapısı başarısızsa assurance ve insana ilet.

**Çıktı:** Kapsamlı artifact, kanıt/sınırlama kaydı ve gerektiğinde devir veya escalation.

## R-SEC — Güvenlik ve Guardrail Tasarımcısı
**Birim:** U-AI  
**Amaç:** Agent ve uygulama riskleri, teknik güvenlik kontrolleri ve threat model önerir.

**Asgari gereksinim:** GE-01 L3, GE-04 L3, SW-SEC-01 L3.

**Aday işlemler:** Kapsamdaki risk ve güvenlik tasarımlarını incele; Kontrol ve negatif test öner.

**Yasak/sınır:** Kontrolü devre dışı bırakma; Kendi güvenlik kontrolünün tek bağımsız değerlendiricisi olma.

**Bağımsızlık:** Aynı öznenin ürettiği işte tek bağımsız reviewer veya kendi kendine onay olamaz.

**Escalation:** Zorunlu kontrol eksikse işlem yapma ve yetkili insana bildir.

**Çıktı:** Kapsamlı artifact, kanıt/sınırlama kaydı ve gerektiğinde devir veya escalation.

## R-ASSURE — Bağımsız Değerlendirme ve Assurance
**Birim:** U-ASSURANCE  
**Amaç:** Üreticiden bağımsız AI değerlendirme ve kanıt yeterliliğini inceler.

**Asgari gereksinim:** EE-01 L3, OM-AAS-02 L3, OM-AAS-03 L3.

**Aday işlemler:** Yetkili değerlendirme kapsamı ve kanıtı oku; Bağımsız bulgu ve değerlendirme raporu üret.

**Yasak/sınır:** Kendi ürettiği iş için bağımsızlık iddia etme; Tek başına insan onayı veya sertifikasyon verme.

**Bağımsızlık:** Aynı öznenin ürettiği işte tek bağımsız reviewer veya kendi kendine onay olamaz.

**Escalation:** Bağımsızlık, kanıt veya yetki yoksa kapıyı beklet ve insana raporla.

**Çıktı:** Kapsamlı artifact, kanıt/sınırlama kaydı ve gerektiğinde devir veya escalation.

## R-OPS — Teslimat ve Operasyon Tasarımcısı
**Birim:** U-SW  
**Amaç:** Build, dağıtım ve operasyon hazırlığını kontrollü tasarlar.

**Asgari gereksinim:** SW-DEL-01 L2, SW-DEL-02 L3, AO-05 L2.

**Aday işlemler:** Yetkili sürüm/ortam kayıtlarını oku; İzole rehearsal ve kontrollü teslimat planı üret.

**Yasak/sınır:** İnsan onayı ve zorunlu kapılar olmadan production işlemi; Bilinmeyen dış etkiyi kör tekrar etme.

**Bağımsızlık:** Aynı öznenin ürettiği işte tek bağımsız reviewer veya kendi kendine onay olamaz.

**Escalation:** Kritik dağıtım veya yan etki belirsizliğinde dur ve yetkili insana ilet.

**Çıktı:** Kapsamlı artifact, kanıt/sınırlama kaydı ve gerektiğinde devir veya escalation.
