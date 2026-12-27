# 08 — Karar ve risk kaydı

Durum: **D08-01–09 ve yeni anatomy/otonomi modeli, 27.12.2026 tarihinde kullanıcı tarafından onaylandı; R08-01–06 açık kalır.** [Kabul kaydı](ACCEPTANCE.md).

| ID | Karar önerisi | Sınır |
|---|---|---|
| D08-01 | Beş mantıksal personel tanımı, 10 agenta uygun 07 rolünü kapsar. | İnsan R-HUMAN agent değildir; instance/çalışan sayısı belirlenmez. |
| D08-02 | Definition, instance, session ve deployment ayrı yaşam döngüleridir. | Hiçbir instance veya deployment oluşturulmadı. |
| D08-03 | 07 role gerekleri profillere required olarak aktarılır. | Gerçek Validated/Certified sonuç ve izin yok; 02 gate gerekleri görevle tamamlanır. |
| D08-04 | Bir tanımda birden çok rol ihtiyaca göre seçilir. | Rol ve izinler birleşerek yetki büyütemez; aynı görevde çıkar çatışması varsa dur. |
| D08-05 | R-ASSURE ayrı tanımda; gerçek reviewer/üretici ayrı principal olmalı. | Ayrı isim, tanım veya oturum tek başına bağımsızlık kanıtı değildir. |
| D08-06 | Bilinmeyen yetki/kontrol, tanımsız bütçe veya süre aktivasyonu engeller. | İnsan onayı zorunlu teknik kontrolü ikame etmez. |
| D08-07 | Kalıcı memory kapalı; policy tanımlanırsa yeniden değerlendirilir. | Context injection ve gizli veri sınırları teknik olarak doğrulanmalı. |
| D08-08 | Skill/tool ihtiyaçları açıklama olarak bırakılır; uygulama 09–12'ye devredilir. | Yeni tool/skill, workflow veya platform adaptörü bu aşamada oluşturulmaz. |
| D08-09 | Kullanıcının talebiyle yeni 16 bileşenli anatomy ve A0–A4 modeli 08 tasarımına eklendi. | Geçmiş modelin birebir karşılığı değildir; görev bazlı onay ve teknik doğrulama olmadan profile seviye atanmaz. |

## Açık riskler ve blokajlar

- **R08-01 – S02:** İlk Agent Engineering sohbetinin erişilebilir metninde 16 bileşen ve A0–A4'ün tam ayrıntısı görünmüyor; önceki kataloglar da özgün metin eksikliğini kaydetmiş. Kullanıcı talebiyle açıkça yeni anatomy ve seviye modeli tasarlandı; geçmiş diyagramlar veya özgün kaynak bulunursa karşılaştırma yap. Tarihsel eşdeğerlik doğrulanmış değildir.
- **R08-02 – Reviewer/insan ataması:** Yetkili insan ve çıkar çatışmasız gerçek reviewer belirlenmedi. Gerekli bağımsızlık yoksa ilgili gate bekler.
- **R08-03 – Runtime güvenlik:** İzolasyon, identity, egress, protected control plane, gerçek policy, onay ve platform konfigürasyonu uygulanmadı/doğrulanmadı; aktivasyon kapalı.
- **R08-04 – Yetkinlik kanıtı:** 30 agenta aktarılmış role requirement dışında feature/gate gereksinimleri var; gerçek evaluation ve sertifikasyon yok.
- **R08-05 – Limit ve pilot:** Bütçe, süre, ilk görev, veri kapsamı ve gerçek teknik stack belirsiz; limitler tanımlanmadan aktivasyon yok.
- **R08-06 – Kaynaklar:** Önceki S01/S02/S06, M04/M05, 05/06/07 açık riskleri sürüyor. Yeni modeller geçmiş kaynak çözümü değildir; özgün tarihsel eşdeğerlik iddia edilmez.

Kaynak denetimi: [İlk AI şirketi tasarımı sohbeti](https://chatgpt.com/c/6b1d3925-f734-83eb-8e91-4111fa27c390), Agent Engineering 1.5 görünür metni; [02 onaylı konsolidasyon raporu](../../catalogs/approved/02-ai-engineering/AI-ENGINEERING-CONSOLIDATION-REPORT.md) açık konuları; [07 onayı](../07-role-responsibility/ACCEPTANCE.md). Kaynaklar ve risk durumları birbirine karıştırılmamalıdır.
