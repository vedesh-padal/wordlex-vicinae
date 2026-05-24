# WordLex Dictionary — Vicinae Extension

Instantly search **150,000+ words** with definitions, synonyms, antonyms, and semantic relations — fully offline, directly from the Vicinae launcher.

## Features

- **Search Dictionary** — Type a word and see its full definition in an inline detail pane. Includes all senses, grouped by part of speech, with synonyms, antonyms, examples, and semantic relations.
- **Define Clipboard Word** — Look up the word currently in your clipboard and see a HUD notification with its definition. The full formatted definition is automatically copied back to your clipboard.
- **Open in WordLex** — Jump to the full desktop app for the deepest exploration experience.
- **Copy & Paste** — Copy the formatted definition or paste any word directly into the frontmost application.

## Prerequisites

This extension requires the **WordLex desktop app** to be installed. The extension shells out to the `wordlex` CLI binary — it does not bundle its own database.

Install WordLex from the [GitHub Releases](https://github.com/vedesh-padal/wordlex/releases) page.

## How It Works

The extension invokes the `wordlex` binary with JSON output flags:

- `wordlex --search-json <prefix>` — Returns prefix search results as a JSON array.
- `wordlex --cli-json <word>` — Returns the full word detail as a JSON object.

This approach reuses the exact same 150,000+ word SQLite database and query logic from the desktop app, with zero data duplication. Queries complete in ~50ms.

## Development

```bash
npm install
npm run dev   # Starts the extension in Vicinae dev mode
```

## License

MIT
