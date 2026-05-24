/**
 * Define Clipboard Word — No-view command for the WordLex Vicinae extension.
 *
 * Reads the system clipboard (or selected text), extracts the first word,
 * looks it up in the WordLex database, and shows a HUD with the definition.
 * Also copies the full formatted definition back to the clipboard.
 *
 * Priority: selected text > clipboard text.
 */

import {
  Clipboard,
  showHUD,
  showToast,
  Toast,
  getSelectedText,
} from "@vicinae/api";

import { lookupWord } from "./lib/wordlex";
import { formatShortDefinition, formatWordDetailPlainText } from "./lib/formatter";

export default async function DefineClipboard() {
  try {
    // Try selected text first, fall back to clipboard
    let rawText: string | undefined;
    try {
      rawText = await getSelectedText();
    } catch {
      // getSelectedText may throw if no selection or not supported
    }

    if (!rawText || !rawText.trim()) {
      rawText = await Clipboard.readText();
    }

    if (!rawText || !rawText.trim()) {
      await showHUD("📋 Clipboard is empty");
      return;
    }

    // Extract the first word, stripping surrounding punctuation
    const firstWord = rawText
      .trim()
      .split(/\s+/)[0]
      .replace(/^[^\w]+|[^\w]+$/g, "");

    if (!firstWord) {
      await showHUD("📋 No word found in clipboard");
      return;
    }

    // Look up the word
    const detail = lookupWord(firstWord);

    if (!detail) {
      await showHUD(`❌ "${firstWord}" not found in the dictionary`);
      return;
    }

    // Copy the full definition to clipboard
    await Clipboard.copy(formatWordDetailPlainText(detail));

    // Show a brief HUD with the short definition
    await showHUD(`📖 ${formatShortDefinition(detail)}`);
  } catch (err) {
    await showToast({
      style: Toast.Style.Failure,
      title: "WordLex Error",
      message: err instanceof Error ? err.message : "Unknown error",
    });
  }
}
