/**
 * Detects code snippets in text and attempts to identify the language
 */

export interface CodeDetectionResult {
  isCode: boolean;
  language?: string;
}

const COMMON_LANGUAGES = [
  "javascript",
  "typescript",
  "python",
  "java",
  "c",
  "cpp",
  "csharp",
  "php",
  "ruby",
  "go",
  "rust",
  "swift",
  "kotlin",
  "scala",
  "html",
  "css",
  "sql",
  "json",
  "yaml",
  "markdown",
  "shell",
  "bash",
  "powershell",
  "dart",
  "r",
  "matlab",
  "perl",
  "lua",
  "vb",
  "xml",
];

const LANGUAGE_KEYWORDS: Record<string, string[]> = {
  javascript: [
    "function",
    "const",
    "let",
    "var",
    "=>",
    "import",
    "export",
    "console.log",
  ],
  typescript: ["interface", "type", "enum", "as", ":", "import", "export"],
  python: ["def", "import", "from", "class", "if __name__", "print(", "lambda"],
  java: [
    "public class",
    "public static void",
    "import java",
    "System.out.println",
  ],
  c: ["#include", "int main", "printf", "scanf", "malloc", "free"],
  cpp: ["#include", "using namespace", "std::", "cout", "cin", "class"],
  csharp: ["using System", "namespace", "public class", "Console.WriteLine"],
  php: ["<?php", "echo", "function", "$", "->"],
  ruby: ["def", "end", "class", "require", "puts", "attr_accessor"],
  go: ["package", "import", "func", ":=", "var", "type"],
  rust: ["fn ", "let ", "mut", "use ", "pub ", "match"],
  swift: ["import Swift", "func ", "let ", "var ", "class ", "struct"],
  kotlin: ["fun ", "val ", "var ", "class ", "import ", "package"],
  html: ["<html", "<div", "<span", "<body", "<head", "<!DOCTYPE"],
  css: ["{", "}", ":", ";", "@media", "@keyframes", "margin:", "padding:"],
  sql: ["SELECT", "FROM", "WHERE", "INSERT", "UPDATE", "DELETE", "JOIN"],
  json: ["{", "}", "[", "]", '"', ":"],
  yaml: ["---", ":", "- ", "|", ">"],
  shell: ["#!/bin/bash", "#!/bin/sh", "echo ", "export ", "$"],
  bash: ["#!/bin/bash", "echo ", "export ", "$", "if [", "then"],
};

export function detectCodeSnippet(text: string): CodeDetectionResult {
  if (!text || typeof text !== "string") {
    return { isCode: false };
  }

  const trimmed = text.trim();

  // Check for markdown code fences
  const codeFenceMatch = trimmed.match(/^```(\w+)?\n([\s\S]*?)```$/m);
  if (codeFenceMatch) {
    const language = codeFenceMatch[1]?.toLowerCase();
    return {
      isCode: true,
      language:
        language && COMMON_LANGUAGES.includes(language) ? language : undefined,
    };
  }

  // Check for indented code blocks (4+ spaces or tabs at start of lines)
  const lines = trimmed.split("\n");
  if (lines.length >= 2) {
    const indentedLines = lines.filter(
      (line) =>
        line.trim().length > 0 &&
        (line.startsWith("    ") || line.startsWith("\t")),
    );
    if (indentedLines.length >= lines.length * 0.7) {
      // 70% of non-empty lines are indented
      return { isCode: true };
    }
  }

  // Check for code patterns
  const codePatterns = [
    /function\s+\w+\s*\(/,
    /class\s+\w+/,
    /import\s+[\w*{},\s]+from/,
    /const\s+\w+\s*=/,
    /let\s+\w+\s*=/,
    /var\s+\w+\s*=/,
    /def\s+\w+\s*\(/,
    /public\s+class/,
    /#include\s*</,
    /<\?php/,
    /console\.log/,
    /System\.out\.println/,
    /print\(/,
    /puts\s+/,
    /SELECT\s+.*\s+FROM/i,
    /<!DOCTYPE/i,
  ];

  const hasCodePattern = codePatterns.some((pattern) => pattern.test(trimmed));
  if (hasCodePattern) {
    // Try to detect language from keywords
    const detectedLanguage = detectLanguageFromKeywords(trimmed);
    return {
      isCode: true,
      language: detectedLanguage,
    };
  }

  return { isCode: false };
}

function detectLanguageFromKeywords(text: string): string | undefined {
  const scores: Record<string, number> = {};

  for (const [lang, keywords] of Object.entries(LANGUAGE_KEYWORDS)) {
    let score = 0;
    for (const keyword of keywords) {
      const regex = new RegExp(
        keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i",
      );
      if (regex.test(text)) {
        score++;
      }
    }
    if (score > 0) {
      scores[lang] = score;
    }
  }

  if (Object.keys(scores).length === 0) {
    return undefined;
  }

  // Return language with highest score
  const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  return sorted[0][0];
}
