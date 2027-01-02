# 0.9 — Yerel semantik retrieval doğrulaması

Önceki bounded lexical/symbol retrieval korunur. 0.9 `repoContext.semantic` veya `repo-context <job> <profile.json>` ile ayrı opsiyonel yerel embedding worker kullanır. CPU inference, model ve tokenizer hash'leri, paket sürümü, revision ve auxiliary config hash'leriyle model kimliği; proje + model + içerik hash scoped SQLite cache; bounded chunk ve cosine/hybrid ranking vardır. Model veya package indirme `run-job` sırasında yapılmaz. Harici inference ve ücretli çağrı yoktur.

## Kurulu yerel model

- Transformers.js 4.4.0, `Xenova/all-MiniLM-L6-v2` ONNX q8, revision `751bff37182d3f1213fa05d7196b954e230abad9`.
- Model SHA-256 `afdb6f1a0e45b715d0bb9b11772f032c399babd23bfc31fed1c170afc848bdb1`, yayıncı hash'iyle eşleşti. [Model kartı](https://huggingface.co/Xenova/all-MiniLM-L6-v2), [model revision ve metadata](https://huggingface.co/api/models/Xenova/all-MiniLM-L6-v2), [quantized dosya hash'i](https://huggingface.co/Xenova/all-MiniLM-L6-v2/blob/main/onnx/model_quantized.onnx). Lisans Apache-2.0 olarak listeleniyor.
- Kullanıcı workspace profili `codebears-framework-development/local-embeddings/semantic-profile.json`, model ve bağımlılıklar aynı dizinde. Core özel npm paketinin boyutuna model runtime/weights eklenmedi.

## Gerçek inference doğrulaması

Altı synthetic doküman, query `How do users sign in?`, iki relevance label (authenticate account credentials ve identity verification). Lexical top-2 0/2, hybrid top-2 2/2. Precision@2 ve Recall@2 1.0; ilk çalıştırma 7 vektör, aynı repo ve modelle tekrarda 0 inference, cache aynı sıralama. Ayrı smoke'ta 384 boyutlu embeddings ve ilgili metin cosine 0,557; ilgisiz grafik metni -0,031. Bu küçük kontrollü İngilizce retrieval örneğidir; geniş repo ve Türkçe/multilingual kalite ölçümü ayrıca gerekir.

127/127 tam ürün testi, ayrıca gerçek model inference ve scoped cache testleri 2/2 geçti. 0.9.0-private paket SHA-256 `f84b06ccb21419227dfab4ec3305ef23a51e45a617590c3bd80c5d75f698418f`, `codebears-framework-development/release-0.9` altında. Önceden çalışan 0.8 Docker doğrulamaları korunur. Yeni semantik inference yerel güvenilir worker içinde çalışır; model şemasına göre q8, mean pooling, 384 boyut sözleşmesi vardır.
