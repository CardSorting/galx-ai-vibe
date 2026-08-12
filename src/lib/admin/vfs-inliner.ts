/**
 * VFS Inliner & Bundle Compiler
 * Compiles a virtual file system (dictionary of filename -> content) into a single
 * self-contained, zero-egress HTML bundle for native sandbox execution.
 */

export interface VfsFileMap {
  [filename: string]: string;
}

export function compileVfsBundle(files: VfsFileMap): string {
  if (!files || Object.keys(files).length === 0) {
    return '';
  }

  // 1. Find entry point HTML file
  const entryHtmlKey = Object.keys(files).find(
    (key) => key.toLowerCase() === 'index.html' || key.toLowerCase().endsWith('.html')
  );

  if (!entryHtmlKey) {
    // If no HTML file is provided, look for JS or CSS to construct a default HTML scaffold
    const jsKey = Object.keys(files).find((key) => key.endsWith('.js') || key.endsWith('.ts'));
    const cssKey = Object.keys(files).find((key) => key.endsWith('.css'));

    let html = `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1.0">\n`;
    if (cssKey && files[cssKey]) {
      html += `<style>\n${files[cssKey]}\n</style>\n`;
    }
    html += `</head>\n<body>\n<div id="root"></div>\n<div id="app"></div>\n`;
    if (jsKey && files[jsKey]) {
      html += `<script>\n${files[jsKey]}\n</script>\n`;
    }
    html += `</body>\n</html>`;
    return html;
  }

  let htmlContent = files[entryHtmlKey];

  // 2. Inline CSS references (<link rel="stylesheet" href="filename.css">)
  htmlContent = htmlContent.replace(/<link\s+[^>]*href=["']([^"']+)["'][^>]*>/gi, (match, href) => {
    const cleanPath = href.replace(/^\.\//, '');
    if (files[cleanPath]) {
      return `<style>\n/* Inlined from ${cleanPath} */\n${files[cleanPath]}\n</style>`;
    }
    return match;
  });

  // 3. Inline JS script references (<script src="filename.js"></script>)
  htmlContent = htmlContent.replace(/<script\s+[^>]*src=["']([^"']+)["'][^>]*>\s*<\/script>/gi, (match, src) => {
    const cleanPath = src.replace(/^\.\//, '');
    if (files[cleanPath]) {
      return `<script>\n/* Inlined from ${cleanPath} */\n${files[cleanPath]}\n</script>`;
    }
    return match;
  });

  return htmlContent;
}
