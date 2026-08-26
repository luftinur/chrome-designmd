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

export function downloadMarkdownFile(markdownText: string, domain: string): void {
  const safeDomain = domain.replace(/[^a-z0-9]/gi, '-').toLowerCase() || 'website';
  const filename = `${safeDomain}-design-system.md`;

  const blob = new Blob([markdownText], { type: 'text/markdown;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
