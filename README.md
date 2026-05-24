# WordLex Dictionary — Vicinae Extension

Instantly search **150,000+ English words** with definitions, synonyms, antonyms, and semantic relations — fully offline, right from the [Vicinae](https://github.com/vicinaehq/vicinae) launcher.

## Features

- **Prefix Search** — Type to instantly search across 150k+ words with real-time results
- **Inline Detail Pane** — See the full definition, part of speech, synonyms, antonyms, and examples without leaving the list
- **Full Definition View** — Press Enter to open a rich, full-screen markdown detail view
- **Copy Definition** — Copy the formatted definition to clipboard (`Cmd+C`)
- **Paste Word** — Paste the selected word into the active app (`Cmd+Shift+P`)
- **Open in Wiktionary** — Quick link to the word on Wiktionary (`Cmd+W`)
- **Open in WordLex** — Launch the full desktop app with the word pre-loaded (`Cmd+O`)
- **Define Clipboard/Selection** — Look up the word in your clipboard or selection and copy its definition (no-view command)

## Commands

| Command | Mode | Description |
|---------|------|-------------|
| Search Dictionary | View | Searchable list with inline definitions |
| Define Clipboard Word | No-View | Look up clipboard/selected text, copy definition |

## Prerequisites

This extension requires the [WordLex](https://github.com/vedesh-padal/wordlex) desktop app to be installed. The `wordlex` binary must be available on your `$PATH`.

Install from the [latest release](https://github.com/vedesh-padal/wordlex/releases).

## How It Works

The extension shells out to the installed `wordlex` binary using `--cli-json` and `--search-json` flags. This reuses the exact same SQLite database and query logic from the desktop app — zero data duplication, zero extra dependencies.

```
Vicinae → wordlex --search-json "prefix" → JSON array of search results
Vicinae → wordlex --cli-json "word"      → Full word detail as JSON
```

## Development

```bash
# Install dependencies
npm install

# Run in development mode (watches for changes)
npm run dev

# Build the extension
npm run build
```

## License

MIT
