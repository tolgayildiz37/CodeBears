# İş birliği, yetki devri ve durum protokolü

Durum: 10 tasarımı; gerçek runtime protokolü veya çalışan message bus değildir.

## Görev ve routing

Routing yalnız doğru role, tanımlı görev, gerekli yetkinlik/evidence ve platform kontrolleriyle uyumlu adaylar arasından yapılır. 07 role ve 08 agent ilişkileri görev için yetki veya doğrulanmış yetkinlik sayılmaz. Gereken bağımsız reviewer yoksa üretime devam edip review kapısını atlamak yerine ilgili kapı BLOCKED tutulur. Kimin hangi görevi yapacağına ilişkin gerçek atamalar kullanıcı tarafından henüz yapılmadı.

## Delegation ve handoff

Yetkili producer, recipient ve görev/role bilgisi; parent scope, alt scope, izinli kaynaklar, artifact digest, state revision, policy, kalan action/time budget, expiry, evidence ve açık riskler handoff kaydında bulunur. Recipient'ın etkili kapsamı ve otonomi tavanı parent ile kendi yetkilerinin **kesişimidir**. Delegasyon yetki, kapsam, veri erişimi veya bütçeyi büyütemez; yetki zinciri bilinmiyorsa devir kabul edilmez. Parent hesap verebilirlik ve zorunlu insan onayı değişmez.

`HANDOFF-CONTRACT.schema.json` şekli doğrular; alt küme, expiry geçerliliği, gerçek principal ve bütçenin korunması gibi anlamsal koşullar ayrıca yetkili enforcement tarafından kontrol edilmelidir. `expiry` alanının varlığı saat/geçerlilik kanıtı değildir.

## Shared state ve eşzamanlılık

Görev durumu ve karar/evidence referansları protected control plane'de sürümlü kayıt olarak tutulur. State'e yalnız yetkili broker yazar; ajan çıktısı veya untrusted repo/tool içeriği state/policy otoritesi kazanmaz. Her transition `expected_revision` ile koşullu atomik write gerektirir; stale revision conflict sonucu `BLOCKED`/yeniden değerlendirmeye gider, otomatik last-write-wins yoktur. Event ID ve işlem idempotency key'leri scope/target/digest ile bağlanır; bunların güvenilir uygulanması henüz ispatlanmadı.

Paralel işler farklı yetkili çalışma alanları veya kanıtlanmış çakışmasız kaynak bölümleriyle sınırlandırılır. Aynı kaynakta yarış veya değişen base revision varsa yeni write durur, farklar okunur ve yetkili review ile yeniden planlanır. Gerçek filesystem branch/worktree tek başına güvenlik sandbox'ı değildir. Read-only işlem veri/egress kontrolünü ortadan kaldırmaz.

## İnceleme, onay ve yeniden değerlendirme

Producer ve reviewer aynı artifact için farklı gerçek principal olmalı; reviewer'ın yetki, kapsam ve çıkar çatışması durumu kanıtlanmalı. İnceleme doğrulanmış artifact/config/scope/policy/rubric sürümüne bağlanır. Değişiklik, scope artışı, yeni risk, policy veya konfigürasyon değişimi ilgili inceleme/onayı geçersiz kılar ve yeniden doğrulama gerektirir. Yetkili insan kararı da target/params/artifact ve geçerlilik koşullarına bağlıdır.

## Hata, unknown outcome ve durdurma

Tool `UNKNOWN_OUTCOME` veya timeout döndürürse yeni mutation ve retry durur; mevcut hedef state ve idempotency semantiği yetkili bağımsız gözlemle doğrulanır. Önceki işlem terminal değilse veya etkinin yokluğu güvenilir/kararlı biçimde ispatlanamıyorsa retry yapılmaz; ilgili durum BLOCKED ve insana escalation. İptal yeni çağrıları durdurur, kanıt ve önceki etkinin belirsizliğini korur. Secret veya ham hassas veri loglanmaz; yalnız redakte/erişim kontrollü evidence referansı ve digest tutulur.
