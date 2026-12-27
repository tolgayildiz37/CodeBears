# Transition guard sözlüğü

Her guard task, artifact, policy ve revision bağlamında yetkili teknik kontrol tarafından değerlendirilmesi gereken öneri koşuldur. Eksik/unknown false kabul edilir. Bu açıklamalar çalışan kontrol veya gerçek kanıt değildir.

| Guard | Anlamı |
|---|---|
| `approval_valid_or_not_required` | İşlem için gerekli onay geçerli ve bağlıdır veya yetkili policy açıkça gerekli olmadığını belirlemiştir; bilinmeyen false. |
| `artifact_frozen_and_bound` | İncelenecek artifact/config digest sabitlenmiş ve göreve bağlıdır. |
| `authorized_human_decider` | Kararı veren gerçek principal ilgili işlem için yetkili insandır; agent veya taklit değil. |
| `blocker_resolved` | Önceki engel ve kaynak nedeni yetkili kanıtla giderilmiştir. |
| `blocking_failure_or_stop` | Devamı engelleyen hata veya güvenli durdurma vardır; dış etki bilinmiyorsa OUTCOME_UNKNOWN kullanılır. |
| `budget_and_limits_set` | Somut pozitif süre, işlem ve maliyet limitleri ile sınırları belirlenmiştir. |
| `budget_available` | Geçerli görev bütçesi, süre ve işlem limitleri yeni adım için yeterlidir. |
| `effect_confirmed_absent` | Yetkili authoritative state ve tutarlılık koşulları altında önceki operasyonun etkisiz kaldığı doğrulanmıştır. |
| `effect_confirmed_completed` | Önceki hedef işlem sonucu ve etkisi authoritative state üzerinden doğrulanmıştır. |
| `effect_state_reconciled` | İlgili dış etki yok, uygulanmadı veya gerçek durumu güvenilir biçimde uzlaştırıldı; unknown bu koşulu sağlamaz. |
| `effect_status_unknown` | İşlem uygulanmış olabilir ancak authoritative sonuç belirsizdir. |
| `effective_autonomy_allows_action` | Göreve atanmış geçerli A0–A4 tavanı işlem sınıfına izin verir; tek başına authorization değildir. |
| `environment_controls_verified` | Göreve uygulanabilir izolasyon, veri/egress ve platform güvenlik kontrolleri doğrulanmıştır. |
| `evidence_bound_current` | Kanıt mevcut task/scope, artifact, config, policy ve rubric sürümlerine bağlı ve erişilebilirdir. |
| `execution_finished` | Adım yürütmesi bitmiş ve durum kaydı güvenilir olarak alınmıştır; başarı garantisi değildir. |
| `human_approval_bound_and_valid` | Yetkili insanın kabul/onayı hedef, parametre, artifact, scope/policy ve geçerlilik koşullarıyla eşleşir. |
| `human_rejection_bound` | Yetkili insanın ret kararı ilgili artifact/scope sürümüne bağlıdır. |
| `independent_principal_verified` | Reviewer gerçek principal olarak producer ile farklıdır ve çıkar çatışması/scope kontrolü geçmiştir. |
| `independent_review_passed` | Güncel artifact/config ve rubric için bağımsız review sonucu PASS; NOT_RUN/UNKNOWN değildir. |
| `mandatory_capabilities_planned` | Göreve uygulanabilir zorunlu 02 gate ve yetenekler belirlenmiştir; gerçek ortam doğrulaması değildir. |
| `mandatory_gates_verified` | Etkin feature için tüm zorunlu gate ve kontroller güncel kanıtla PASS. |
| `policy_version_bound` | Göreve uygulanabilir yetkili policy sürümü sabit ve izlenebilirdir. |
| `principal_authorized` | Gerçek principal, aktif rol ve görev için geçerli kimlik ve yetkilendirme kararı vardır. |
| `prior_effect_reconciled` | Engel öncesi olası dış etkilerin durumu doğrulanmış veya etkisiz olduğu ispatlanmıştır. |
| `prior_operation_terminal` | Önceki operasyon artık ilerlemeyecek terminal durumda; gecikmiş etki hâlâ mümkünse false. |
| `required_checks_passed` | Göreve uygulanabilir ve önceden tanımlı tüm zorunlu kontrol/testler PASS; NOT_RUN/UNKNOWN false. |
| `retry_authorized` | Tekrar için güncel risk, policy ve gerçek principal yetkisi; zorunluysa yeni onay vardır. |
| `review_failed_or_independence_missing` | Review başarısız veya gerçek bağımsızlık kanıtı eksiktir. |
| `review_scope_authorized` | Reviewer ilgili artifact ve veri kapsamına yetkilidir. |
| `revision_current` | State expected_revision hâlihazırdaki revision ile atomik karşılaştırmada eşleşir. |
| `risk_classified` | İşlem/ortam/veri için risk sınıfı yetkili policyye göre belirlenmiş; UNKNOWN değildir. |
| `scope_and_resource_authorized` | Görev ve principal ilgili resource/data/tool için açık yetkiye sahiptir. |
| `scope_defined` | Görev hedefi, izinli kaynaklar, veri ve kabul kapsamı tanımlıdır. |
| `scope_policy_revalidated` | Son değişikliklerden sonra scope, risk, policy, budget ve etkilenen review/onay geçerliliği kontrol edilmiştir. |
| `still_unknown_or_escalated` | Authoritative sonuç hâlâ bilinmiyor veya yetkili escalation ile bekleme gerekiyor. |
