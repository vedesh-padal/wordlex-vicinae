/**
 * Search Dictionary — Primary view command for the WordLex Vicinae extension.
 *
 * Renders a searchable List with an inline Detail pane. The user types a word,
 * prefix search results appear on the left, and the full definition is rendered
 * as markdown on the right when an item is selected.
 *
 * Data flow:
 * 1. onSearchTextChange → debounced → `wordlex --search-json <prefix>`
 * 2. User highlights an item → `wordlex --cli-json <word>` → markdown detail
 * 3. Actions: copy definition, paste word, open in WordLex GUI
 */

import { useState, useCallback, useRef } from "react";
import {
  List,
  ActionPanel,
  Action,
  Icon,
  showToast,
  Toast,
} from "@vicinae/api";

import { searchWords, lookupWord } from "./lib/wordlex";
import { formatWordDetailMarkdown, formatWordDetailPlainText } from "./lib/formatter";
import { POS_LABELS } from "./lib/types";
import type { SearchResult, WordDetail } from "./lib/types";

export default function SearchDictionary() {
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selectedDetail, setSelectedDetail] = useState<WordDetail | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);

  // Simple in-memory cache to avoid redundant CLI calls when navigating back/forth
  const detailCache = useRef<Map<string, WordDetail>>(new Map());

  const handleSearchChange = useCallback((text: string) => {
    if (!text.trim()) {
      setResults([]);
      setSelectedDetail(null);
      return;
    }

    setIsLoading(true);
    setHasError(false);

    try {
      const searchResults = searchWords(text);
      setResults(searchResults);

      // Auto-select the first result for the detail pane
      if (searchResults.length > 0) {
        loadDetail(searchResults[0].word);
      } else {
        setSelectedDetail(null);
      }
    } catch (err) {
      setHasError(true);
      showToast({
        style: Toast.Style.Failure,
        title: "WordLex Error",
        message: err instanceof Error ? err.message : "Unknown error",
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadDetail = useCallback((word: string) => {
    // Check cache first
    const cached = detailCache.current.get(word.toLowerCase());
    if (cached) {
      setSelectedDetail(cached);
      return;
    }

    try {
      const detail = lookupWord(word);
      if (detail) {
        detailCache.current.set(word.toLowerCase(), detail);
        setSelectedDetail(detail);
      } else {
        setSelectedDetail(null);
      }
    } catch (err) {
      showToast({
        style: Toast.Style.Failure,
        title: "Lookup Failed",
        message: err instanceof Error ? err.message : "Unknown error",
      });
    }
  }, []);

  const handleSelectionChange = useCallback(
    (id: string | null) => {
      if (!id) return;
      // The id is the word itself
      loadDetail(id);
    },
    [loadDetail]
  );

  return (
    <List
      isShowingDetail
      isLoading={isLoading}
      searchBarPlaceholder="Search 150,000+ words..."
      onSearchTextChange={handleSearchChange}
      onSelectionChange={handleSelectionChange}
      throttle
    >
      {hasError && results.length === 0 ? (
        <List.EmptyView
          title="WordLex Not Found"
          description="Make sure WordLex is installed and the 'wordlex' command is available on your PATH."
          icon={Icon.ExclamationMark}
        />
      ) : results.length === 0 ? (
        <List.EmptyView
          title="Search the Dictionary"
          description="Start typing to search 150,000+ words"
          icon={Icon.Book}
        />
      ) : (
        <List.Section title="Results" subtitle={`${results.length} words`}>
          {results.map((result) => (
            <List.Item
              key={result.word}
              id={result.word}
              title={result.word}
              subtitle={result.pos_list
                .map((p) => POS_LABELS[p] ?? p)
                .join(", ")}
              accessories={[{ text: truncate(result.short_def, 50) }]}
              detail={
                <List.Item.Detail
                  markdown={
                    selectedDetail && selectedDetail.word === result.word
                      ? formatWordDetailMarkdown(selectedDetail)
                      : `# ${result.word}\n\n*Loading...*`
                  }
                />
              }
              actions={
                <ActionPanel>
                  <Action.CopyToClipboard
                    title="Copy Definition"
                    content={
                      selectedDetail && selectedDetail.word === result.word
                        ? formatWordDetailPlainText(selectedDetail)
                        : result.short_def
                    }
                    icon={Icon.Clipboard}
                  />
                  <Action.Paste
                    title="Paste Word"
                    content={result.word}
                    icon={Icon.Text}
                  />
                  <Action
                    title="Open in WordLex"
                    icon={Icon.AppWindow}
                    onAction={() => {
                      try {
                        require("node:child_process").execSync(
                          `wordlex --search "${result.word}" &`,
                          { stdio: "ignore" }
                        );
                      } catch {
                        showToast({
                          style: Toast.Style.Failure,
                          title: "Could not open WordLex",
                        });
                      }
                    }}
                  />
                </ActionPanel>
              }
            />
          ))}
        </List.Section>
      )}
    </List>
  );
}

/** Truncate a string to a maximum length, appending "…" if truncated. */
function truncate(s: string, maxLen: number): string {
  if (s.length <= maxLen) return s;
  return s.slice(0, maxLen - 1) + "…";
}
