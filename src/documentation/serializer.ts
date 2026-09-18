export async function copyMarkdownToClipboard(markdownText: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(markdownText);
    return true;
  } catch (err) {
    console.error('[Design System RE] Clipboard write failed:', err);
    // Fallback using textarea element
    try {
      const textarea = document.createElement('textarea');
      textarea.value = markdownText;
      document.body.appendChild(textarea);
      textarea.select();
      const success = document.execCommand('copy');
      document.body.removeChild(textarea);
      return success;
    } catch {
      return false;
    }
  }
}

export function splitMarkdown(markdownText: string): { design: string; colorToken: string } {
  const sections = markdownText.split(/(?=---\s*\n\n## \d+\.\s)/);

  const colorSection = sections.find((s) => /^---\s*\n\n## 2\. Color Palette & Tokens/.test(s));
  const designSections = sections.filter((s) => s !== colorSection);

  if (!colorSection) {
    return { design: markdownText.trim(), colorToken: '# Color Tokens\n\n*No color tokens detected.*\n' };
  }

  return {
    design: designSections.join('').trim(),
    colorToken: colorSection.trim()
  };
}

export function downloadMarkdownFile(markdownText: string, domain: string): void {
  const blob = new Blob([markdownText], { type: 'text/markdown;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', domain);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadSplitMarkdownFiles(markdownText: string, domain: string): void {
  const safeDomain = domain.replace(/[^a-z0-9]/gi, '-').toLowerCase() || 'website';
  const { design, colorToken } = splitMarkdown(markdownText);

  downloadMarkdownFile(design, `${safeDomain}-design.md`);
  downloadMarkdownFile(colorToken, `${safeDomain}-color-token.md`);
}
