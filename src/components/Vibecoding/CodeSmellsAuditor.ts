export interface AuditFinding {
  id: string;
  type: 'accessibility' | 'performance' | 'security';
  title: string;
  detail: string;
  autoFixable: boolean;
}

export class CodeSmellsAuditor {
  public static auditProject(html: string, js: string): AuditFinding[] {
    const findings: AuditFinding[] = [];

    // 1. Accessibility Check: Missing aria-labels on buttons
    if (html.includes('<button') && !html.includes('aria-label=')) {
      findings.push({
        id: 'acc_btn_aria',
        type: 'accessibility',
        title: 'Missing WCAG Accessible Labels',
        detail: 'Buttons in index.html are missing aria-label attributes for screen readers.',
        autoFixable: true,
      });
    }

    // 2. Performance Check: requestAnimationFrame memory leak
    if (js.includes('requestAnimationFrame') && !js.includes('cancelAnimationFrame')) {
      findings.push({
        id: 'perf_raf_leak',
        type: 'performance',
        title: 'Canvas Animation Frame Cleanup',
        detail: 'requestAnimationFrame in app.js lacks cancelAnimationFrame on teardown.',
        autoFixable: true,
      });
    }

    // 3. Security Check: InnerHTML injection warning
    if (js.includes('.innerHTML =')) {
      findings.push({
        id: 'sec_inner_html',
        type: 'security',
        title: 'Potential DOM XSS via innerHTML',
        detail: 'Consider using textContent or sanitized DOM nodes for user input.',
        autoFixable: true,
      });
    }

    return findings;
  }
}
