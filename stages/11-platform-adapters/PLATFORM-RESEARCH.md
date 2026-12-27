# Resmî platform araştırması — 27.12.2026

Matris kaynakları özellik satırı düzeyinde bağlantılıdır. Belgeler canlıdır; sürüm sabitlenmediğinden uygulama öncesi yeniden kontrol ve kurulu sürüm kaydı gerekir. Karşılaştırma Codex CLI yerel, Claude Code CLI yerel, OpenCode V2 yerel ve GitHub Copilot coding agent bulut yüzeyleri içindir. IDE uzantıları veya diğer sürümlere otomatik genelleme yapılmaz.

- [Codex yönergeleri](https://developers.openai.com/cookbook/examples/codex/codex_prompting_guide): global/proje AGENTS yükleme ve izinlerin uygulama tarafından zorlanması; [MCP](https://developers.openai.com/learn/docs-mcp): CLI/IDE bağlantısı. Ayrı CodeBears kimliği, CAS ve audit bu belgelerle kanıtlanmaz.
- [Claude işleyişi](https://code.claude.com/docs/en/how-claude-code-works), [alt ajanlar](https://code.claude.com/docs/en/sub-agents), [sandbox](https://code.claude.com/docs/en/sandboxing): alt ajan modu üst oturumdan etkilenebilir; sandbox varsayılan kapalıdır ve güvenlik sınırı olarak yeterli değildir.
- [OpenCode V2 izinleri](https://opencode.ai/docs/permissions/), [ajanlar](https://opencode.ai/docs/agents/), [V1→V2 geçişi](https://opencode.ai/docs/migrate-v1/): varsayılan dış dizin izni, alt ajanın kendi izinleri ve sürümler arası değişen eylem adları nedeniyle açık politika ve kapsam testi şarttır.
- [GitHub özellik matrisi](https://docs.github.com/en/copilot/reference/customization-cheat-sheet) ve [firewall sınırlamaları](https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/customize-the-firewall): GitHub.com ve IDE yetenekleri ayrıdır; diğer MCP sunucuları ve setup süreçleri agent firewall tarafından doğrudan kapsanmaz.

Bu araştırma platformların yüklendiği, yapılandırıldığı, test edildiği veya ürünün sertifikalandırıldığı anlamına gelmez.
