# 06 — Kararlar ve açık riskler

Durum: **D06-01–08, 27.12.2026 tarihinde kullanıcı tarafından onaylandı.** R06-01–07 açık kalır. [Kabul kaydı](ACCEPTANCE.md).

| ID | Tasarım kararı | Gerekçe / sınır |
|---|---|---|
| D06-01 | Katmanlı, işlev temelli organizasyon ve insan gözetimi | Disiplinler roller veya agentlar değildir; model tek çalıştırıcıyı yasaklamaz. |
| D06-02 | Governance altında ayrı product/program koordinasyonu | İş önceliği, teknik doğrulama ve risk kabulü ayrıdır. |
| D06-03 | AI enablement ve software delivery ayrı mantıksal sorumluluk | Platform bağımsızlığı ve ürün/AI sınırları izlenir; zorunlu fiziksel ekip sayısı yoktur. |
| D06-04 | EE ve AAS koordinasyonu bağımsız assurance hattında, doğrudan insana raporlar | Ekip etiketi tek başına bağımsızlık kanıtı değildir; aynı işe ilişkin üretici/reviewer ayrımı zorunlu. |
| D06-05 | 41 disiplin için birincil koordinasyon noktası | Tanım stewardship ve yetkilendirme değişmez; 05/02–04 referansları korunur. |
| D06-06 | İnsan saklı kararlar ve fail-closed escalation | Gerekli onay, yetki, güvenlik veya bağımsızlık yoksa adım engellenir. |
| D06-07 | MVP'de mantıksal işlevler birleştirilebilir; çatışan görevler aynı işte birleştirilemez | Bağımsız gözden geçiren yoksa ilgili kapı bekler; sahte bağımsızlık kabul edilmez. |
| D06-08 | Büyüme ölçüm ve riskle gerekçelendirilir | Personel sayısı, role, stack veya operasyon bütçesi şimdilik belirlenmez. |

| Risk | Durum / izleme |
|---|---|
| R06-01 Bağımsız reviewer kapasitesi | Açık; ilgili görevde üretici dışı reviewer ve kanıt yoksa kapı bloklu. |
| R06-02 İnsan karar sahibi / yedek | Açık; 07 uygulama yetkileri öncesi gerçek atama ve absence escalation gerekir. |
| R06-03 Kaynak boşlukları | S01/S02/S06, M04/M05 ve önceki katalog riskleri sürer; özellikle agent anatomy/A0–A4 için 08 öncesi kanıt. |
| R06-04 Gerçek enforcement ve platform | Tasarım mevcut, teknik kontrol, güvenlik, ölçek ve runtime testleri yapılmadı. |
| R06-05 Eşik ve pilot | İlk görev, bütçe, önem/risk sınıfları ve büyüme metrikleri sayısallaştırılmadı. |
| R06-06 05 evaluation | Family rubric ve öneri ilişkileri kabul edildi; gerçek kanıt, competency-specific fixture ve sertifikasyon henüz yok. |
| R06-07 Tek kişi çoklu şapka | Görev bazında çatışma incelemesi ve bağımsız reviewer gerektiğinde atanmalı; yoksa bekle. |

NIST AI RMF governance kaynakları rol/sorumlulukların ve iletişim kanallarının açıklığını ve bazı yapılarda test/değerlendirmenin geliştiriciden bağımsızlığını ele alır; CodeBears tasarımı bu fikri kendi onaylı kurallarına göre uyarlamıştır. [NIST AI RMF Playbook — Govern](https://airc.nist.gov/airmf-resources/playbook/govern/)
