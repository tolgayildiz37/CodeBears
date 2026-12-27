# 10–11 uzlaştırması ve 12 öncesi açık kararlar

**Durum:** Kullanıcı 10/11 tasarımlarını ve sonradan review-adapter, iki tur, uyarı-devam, beş doğrulanmış bulgu eşiği ve platform/chat yönünü onayladı. Bu dosya sürümlü uzlaştırma tasarımıdır; 10/11 katalogları/hashleri sessizce değiştirilmedi. 12 implementasyonu ve gerçek conformance NOT_RUN.

## Etki ve önerilen çözüm

| ID | Kaynak / tespit | Uzlaştırılmış kural ve yapılacak iş |
|---|---|---|
| RCN-01 | 10 CB-WF-002 review işi; eski şema platforma özel yürütme yüzeyi tanımlamaz. | Review modeli adaptör üzerinden çalıştırılır; core yalnız port/policy/bulgu/kanıt yönetir. Review artifact ve bağımsız principal kuralları korunur. Yeni review adapter sözleşmesi ve conformance testi 12 öncesi spec olarak yazılır. |
| RCN-02 | 10 durum makinesi review döngüsü ve tur sayacı native değil. | Job/review ledger `review_round=1..2`; aynı artifact için birden fazla çağrı tur sayısı değildir. En fazla 2; 1. tur başarılı ise ikinci şart değil. 10 state/guard ilişkisi ve yetkili geçişler uygulanır; eksik geçişler BLOCKED. Yeni revizyon ayrı versiyon/diff ve test gerektirir. |
| RCN-03 | Review-2 sonrası fix artifact digest'i değişirse 10 review geçersiz olur. | Üçüncü otomatik review yok; güncel bağımsız kanıt sağlanmıyorsa ACCEPTED BLOCKED; yetkili insan değerlendirme yolu mevcut policyyle incelenir. Yeni job/override ile sınır gizlice aşılmaz. |
| RCN-04 | 10'daki blocking guardlar ve kullanıcının 5 bulguda uyarı/devam kararı farklı kavramlar. | 5 farklı doğrulanmış High/Critical = uyarı, akışı tek başına durdurmaz. Zorunlu bağımsız review, insan kararı, güncel artifact ve mevcut kritik risk guard'ları bozulmaz. Yüksek riskli işlem mevcut 08/09 politikalarıyla değerlendirilir. |
| RCN-05 | 11 adapter şeması yalnız dört platform enum'uyla sınırlı; Google/Gemini yok, host ile runtime birleşik. | Sonraki şemada versioned host/runtime/provider/model ayrı kayıt ve capability registry önerilir. Gemini CLI, Gemini API, Antigravity host ayrı yüzey; bilinmeyen/test edilmemiş fail-closed. Mevcut onaylı şema yerinde değiştirilmez. |
| RCN-06 | 11 schema `ALLOW` için her işlemde `human_approval` ve `independent_review` kanıtı istiyor; böylece review öncesi gereken bir adım için review sonucunu baştan şart koşup döngüsel bağımlılık yaratabilir. | Yeni sürümde operation/stage bağlamına göre **policy tarafından belirlenen uygulanabilir kontroller** listesi ve gerekiyorsa `NOT_REQUIRED` yalnız yetkili sürümlü policy kanıtıyla önerilir. Gerçek bağımsız review üretmeden ACCEPTED mümkün değildir. Bu, policyyi zayıflatma yetkisi değil; eski schema PASS sayılmadan çalışmaz. Teknik karar ve migration/test henüz yok. |
| RCN-07 | 11 conformance planı dört platform, çoklu host ve observability yok. | Gemini/Antigravity ve sohbet hostları için belge desteği ile gerçek ortam/NOT_RUN ayrımı, multi-platform routing/manual handoff, token/usage açıklaması eklenir; mevcut dört yüzey aynı kalır. Öncelik ve gerçek sürüm seçimi açık. |
| RCN-08 | 10 bilinen etkide retry/handoff ve CAS; telemetri güvenli audit ile karıştırılabilir. | OTel trace/metrics güvenilir audit veya bağımsız review kanıtı değildir. Yetkilendirilmiş broker/state ve unknown outcome recovery şartları korunur; usage yetersizse UNKNOWN. |
| RCN-09 | 11 public conformance ayrı principal gerektirir; ayrı Codex/OpenCode oturumu tek başına yeterli değil. | İlk bağımsız reviewer gerçek identity ve yetki atanmadan review→ACCEPTED bloklu. Başka adapter kullanan agent gerçek principal bağımsızlığını otomatik kanıtlamaz. |
| RCN-10 | 11 handoff gerçek çalışma modeli/pilot/tüketim bütçesi seçilmemiştir. | Karar tablosu aşağıdadır; önerilen başlangıçlar, kullanıcı izni veya gerçek kaynak seçimi yerine geçmez. |

## Açık kararlar / başlangıç önerileri

| ID | Konu | Öneri | Durum ve etkisi |
|---|---|---|---|
| OD-01 | 12'yi başlatma ve bu son planın kabulü | Kullanıcı planı inceleyip açık 12 talimatı versin. | **BEKLİYOR**; bu belge talimat yerine geçmez. |
| OD-02 | Pilot proje yolu ve gerçek ilk görev | Ayrı sentetik Git reposu, küçük değişiklik; kapsam repo kimliğiyle bağlansın. | **KULLANICI SEÇİMİ**; repo/iş/yazma yetkisi yok. |
| OD-03 | Reviewer ve insan principal | Kullanıcı nihai insan; üreticiden farklı gerçek, yetkili bağımsız reviewer atanır. | **KİMLİK VE İZİN BEKLİYOR**; yoksa son kabul bloklu, hazırlık/test yapılabilir. |
| OD-04 | İlk host/runtime ve modeller | Codex host + Codex/OpenCode ilk iki adapter önerisi; Gemini/Copilot/Claude/Cursor/Antigravity daha sonra verified. | **KULLANICI SEÇİMİ/GERÇEK UYGUNLUK**; hiçbir platform certified değil. |
| OD-05 | API hesapları, limitler ve dış veri | Veri sentetik ve yerel; gerçek API bütçesi, süre/token ve açık aktarım izni kullanıcıdan. | **KULLANICI SEÇİMİ**; gerçek çağrı bloke olabilir. |
| OD-06 | User/workspace kökü ve registry | Kullanıcı tarafından seçilen CodeBears veri kökü; proje ağacı dışında, config precedence daraltıcı. | **KULLANICI SEÇİMİ**; npm global prefix ile ürün verisi farklı. |
| OD-07 | UI ve teknoloji | CLI TypeScript/Node + yerel dashboard web; UI/chart kütüphaneleri 12 teknik karar; npm dağıtımı, yayın ayrıca onay. | **MİMARİ ADAYI**; dashboard kapsamı kullanıcı gereksinimi. |
| OD-08 | Telemetry privacy/retention/export | Yerel/opt-in dış aktarım; prompt/response kaydı varsayılan kapalı; saklama süresi kullanıcı/policy ile belirlensin. | **KULLANICI/POLICY**; gerçek kullanım verileri hassas olabilir. |
| OD-09 | Maliyet ve tarife | Versioned provider rate, unknown veya abonelikte fiyat yoksa UNKNOWN; son kullanıcı faturası iddia etme. | **GERÇEK KONTRAT BEKLİYOR**. |
| OD-10 | Eşik ve değerlendirme | Kullanıcı onaylı 5 distinct confirmed High/Critical uyarısı; kullanıcı kalibrasyonla değiştirebilir. | **ONAYLANDI**; uyarı nedeniyle akış durmaz, gate'ler ayrı. |
| OD-11 | Review-2 sonrası fix | Değişen artifact için eski review geçersiz; otomatik üçüncü yok, gereken güncel bağımsızlık yoksa BLOCKED. | **ONAYLI 10 + İKİ TURUN İŞLETİM SONUCU**; alternatif insan akışı incelenmeli. |
| OD-12 | 11 authorization schema durumu | Operation-aware yeni taslak ve negatif test, eski şemaya uyumsuzluk açıkça sürümlensin. | **TEKNİK TASARIM/MIGRATION AÇIK**; uygulama sırasında tasarımdan sapma için kullanıcı kabulü gerekir. |
| OD-13 | Qdrant/vault | Markdown source + FTS önce, ölçülürse vector opsiyonu; Obsidian optional. | **ÖNERİ**; 12 ilk teslimde kapsam sırası netleştirilecek. |
| OD-14 | npm ad/lisans/publication | Namespace müsaitlik kontrolü, lisans ve yayın yetkisi kullanıcıyla; local npm pack testi önce. | **AÇIK**; public publish yapılmaz. |
| OD-15 | İzolasyon, egress, evidence ve OTEL coverage | Seçilen yüzeyde gerçek test ve en az yetki; worktree sandbox değildir; OTEL runtime testlerini kaydet. | **UYGULAMA/KANIT BLOKERİ**; ürün kodu yazılması ile gerçek yetki/accept ayrı. |

## Geçiş sınırı

Kullanıcının son talebi 12'ye geçmeden plan istemektedir. 12 ve release başlatılmamıştır. Gerçek bağımsızlık/izolasyon/telemetry verisi olmadan tam pilot/accept veya eşdeğer conformance iddiası yapılamaz. Onaylı 10 ve 11'deki bütün runtime kanıt boşlukları için [risk kaydı](../../stages/11-platform-adapters/DECISIONS-AND-RISKS.md) geçerlidir.

## 12 başlangıç güncellemesi

OD-01 kullanıcı tarafından onaylandı ve 12 başlatıldı. OD-05 için kullanıcı yalnız ücretsiz/fixture ile çalışılmasını, ücretli çağrı öncesi sorulmasını istedi; sayı/hesap seçilmedi. OD-03 bağımsız gerçek reviewer halen açık; işin ACCEPTED gate koşulu bekler. Pilot ve ilk platformlar öneri durumunda [12 checkpoint](../../stages/12-mvp-implementation/DECISIONS-AND-CHECKPOINT.md). Diğer açık karar ve gerçek kanıtlar sürer.

OD-02 için D:\Projects\CodeBears-Pilot içinde sentetik repo ve basit toplama testi oluşturuldu; ilk commit yok ve agent ile gerçek pilot görevi, worktree ve güvenlik izolasyonu kanıtlanmadı. OD-04 için Codex ve OpenCode komutları görüldü; hesap, çalışma ve conformance test edilmedi.
