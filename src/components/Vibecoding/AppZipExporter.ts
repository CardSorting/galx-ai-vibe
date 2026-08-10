import { VfsEntry } from './VfsFileTree';

export class AppZipExporter {
  public static async exportProjectBundle(entries: VfsEntry[], getFileContent: (path: string) => Promise<string | null>): Promise<void> {
    if (entries.length === 0 || typeof window === 'undefined') return;

    try {
      const files: Record<string, string> = {};
      for (const entry of entries) {
        const content = await getFileContent(entry.path);
        if (content) {
          files[entry.path] = content;
        }
      }

      // Format clean bundled HTML containing inline CSS & JS for 1-click standalone execution
      const htmlContent = files['/index.html'] || '<h1>LUMI Vibecoded App</h1>';
      const cssContent = files['/style.css'] || '';
      const jsContent = files['/app.js'] || '';

      let standaloneHtml = htmlContent;
      if (cssContent && !standaloneHtml.includes(cssContent)) {
        standaloneHtml = standaloneHtml.replace('</head>', `<style>${cssContent}</style></head>`);
      }
      if (jsContent && !standaloneHtml.includes(jsContent)) {
        standaloneHtml = standaloneHtml.replace('</body>', `<script>${jsContent}</script></body>`);
      }

      const blob = new Blob([standaloneHtml], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `lumi_app_bundle_${Date.now()}.html`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('[AppZipExporter] Failed exporting bundle:', err);
    }
  }
}
