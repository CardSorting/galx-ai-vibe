export class CodeFormatter {
  public static formatCode(content: string, type: 'html' | 'js' | 'css'): string {
    if (!content) return content;
    try {
      const lines = content.split('\n');
      let indentLevel = 0;
      const formattedLines = lines.map((line) => {
        const trimmed = line.trim();
        if (!trimmed) return '';

        if (trimmed.startsWith('</') || trimmed.startsWith('}') || trimmed.startsWith(']')) {
          indentLevel = Math.max(0, indentLevel - 1);
        }

        const indented = '  '.repeat(indentLevel) + trimmed;

        if (
          (trimmed.includes('<') && !trimmed.includes('</') && !trimmed.endsWith('/>') && !trimmed.startsWith('<!')) ||
          trimmed.endsWith('{') ||
          trimmed.endsWith('[')
        ) {
          indentLevel++;
        }

        return indented;
      });

      return formattedLines.join('\n');
    } catch {
      return content;
    }
  }
}
