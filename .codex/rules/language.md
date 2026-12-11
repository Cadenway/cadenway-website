# Language

Everything written in this repository is in **English**: source code, identifiers, comments and
docblocks, documentation, agent prompts, rules, skills, hook messages, test titles, commit messages,
branch names, pull request titles and descriptions.

**No French text anywhere in the sources**, including URL paths. The user-facing copy is English,
written with `$localize` or an `i18n` attribute and a stable `@@feature.area.key` id. English is the
source locale, served below `/en/`; the bare root redirects to a locale, as in the web application.
The mockup's French wording, word for word, lives only in the French translation catalog
(`src/locale/messages.fr.json`), compiled into the French build served below `/fr/`. Specs assert the English copy. Text quoted from the mockup (screen names
such as `App.dc.html`) stays as it is, inside code formatting. Keep UI strings out of logic.

No emojis. The conversation with the user follows the user's language.
