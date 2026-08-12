export interface ModelInfo {
  maxTokens: number;
  contextWindow: number;
  supportsImages: boolean;
  supportsPromptCache: boolean;
  inputPrice: number;
  outputPrice: number;
  description: string;
}

export type CloudflareModelId = '@cf/meta/llama-3.1-70b-instruct' | '@cf/deepseek-ai/deepseek-r1-distill-qwen-32b';

export const CLOUDFLARE_DEFAULT_MODEL_ID: CloudflareModelId = '@cf/meta/llama-3.1-70b-instruct';

export const CLOUDFLARE_MODELS: Record<string, ModelInfo> = {
  '@cf/meta/llama-3.1-70b-instruct': {
    maxTokens: 131072,
    contextWindow: 131072,
    supportsImages: false,
    supportsPromptCache: true,
    inputPrice: 0.2,
    outputPrice: 0.5,
    description: 'Llama 3.1 70B Instruct is a ultra-fast high performance model hosted on Cloudflare Workers AI.',
  },
  '@cf/deepseek-ai/deepseek-r1-distill-qwen-32b': {
    maxTokens: 131072,
    contextWindow: 131072,
    supportsImages: false,
    supportsPromptCache: false,
    inputPrice: 0.15,
    outputPrice: 0.4,
    description: 'DeepSeek R1 Distill Qwen 32B model hosted on Cloudflare Workers AI.',
  },
};

export interface CloudflareHandlerOptions {
  accountId?: string;
  apiToken?: string;
  modelId?: string;
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export class CloudflareHandler {
  private accountId?: string;
  private apiToken?: string;
  private modelId: string;

  constructor(options?: CloudflareHandlerOptions) {
    this.accountId =
      options?.accountId ||
      process.env.CLOUDFLARE_ACCOUNT_ID ||
      process.env.NEXT_PUBLIC_CLOUDFLARE_ACCOUNT_ID;
    this.apiToken =
      options?.apiToken ||
      process.env.CLOUDFLARE_API_TOKEN ||
      process.env.NEXT_PUBLIC_CLOUDFLARE_API_TOKEN;
    this.modelId =
      options?.modelId ||
      process.env.CLOUDFLARE_MODEL ||
      CLOUDFLARE_DEFAULT_MODEL_ID;
  }

  private initCredentials(): void {
    if (!this.accountId) {
      this.accountId =
        process.env.CLOUDFLARE_ACCOUNT_ID ||
        process.env.NEXT_PUBLIC_CLOUDFLARE_ACCOUNT_ID;
    }
    if (!this.apiToken) {
      this.apiToken =
        process.env.CLOUDFLARE_API_TOKEN ||
        process.env.NEXT_PUBLIC_CLOUDFLARE_API_TOKEN;
    }
    if (!this.modelId || this.modelId === CLOUDFLARE_DEFAULT_MODEL_ID) {
      this.modelId =
        process.env.CLOUDFLARE_MODEL ||
        CLOUDFLARE_DEFAULT_MODEL_ID;
    }
  }

  public isConfigured(): boolean {
    this.initCredentials();
    return Boolean(this.accountId && this.apiToken);
  }

  public getModel(): { id: string; info: ModelInfo } {
    this.initCredentials();
    const info = CLOUDFLARE_MODELS[this.modelId] || CLOUDFLARE_MODELS[CLOUDFLARE_DEFAULT_MODEL_ID];
    return {
      id: this.modelId,
      info,
    };
  }

  public getEndpointUrl(): string {
    this.initCredentials();
    if (!this.accountId) {
      return `https://api.cloudflare.com/client/v4/accounts/<account_id>/ai/v1`;
    }
    return `https://api.cloudflare.com/client/v4/accounts/${this.accountId}/ai/v1`;
  }

  public async generateChatCompletion(
    messages: ChatMessage[],
    temperature = 0.7
  ): Promise<string> {
    if (!this.isConfigured()) {
      throw new Error(
        'Cloudflare Workers AI credentials missing. Set CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN.'
      );
    }

    const url = `${this.getEndpointUrl()}/chat/completions`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 90000);

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.apiToken}`,
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: this.modelId,
          messages,
          temperature,
          max_tokens: 16384,
        }),
      });
      clearTimeout(timeoutId);

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Cloudflare AI API request failed (${response.status}): ${errText}`);
      }

      const data = await response.json();
      let content = data.choices?.[0]?.message?.content;
      if (!content) {
        throw new Error('Cloudflare AI API returned an empty response choices payload.');
      }
      // Sanitize internal model reasoning (<think>...</think>, <reasoning>...</reasoning>)
      content = content
        .replace(/<think>[\s\S]*?<\/think>/gi, '')
        .replace(/<reasoning>[\s\S]*?<\/reasoning>/gi, '')
        .replace(/<scratchpad>[\s\S]*?<\/scratchpad>/gi, '')
        .trim();
      return content;
    } catch (err: any) {
      clearTimeout(timeoutId);
      throw err;
    }
  }

  public static parseLumiJson(rawResponse: string): { html?: string; js?: string; css?: string; explanation?: string; roadmap?: string; wiki?: string; adr?: string } {
    let cleaned = rawResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      cleaned = cleaned.substring(firstBrace, lastBrace + 1);
    }

    // 1. Direct JSON.parse
    try {
      return JSON.parse(cleaned);
    } catch {
      // 2. Control character escape recovery
      try {
        const sanitized = cleaned.replace(/[\u0000-\u001F]/g, (ch) => {
          if (ch === '\n') return '\\n';
          if (ch === '\r') return '\\r';
          if (ch === '\t') return '\\t';
          return '';
        });
        return JSON.parse(sanitized);
      } catch {
        // 3. Regex field extractor recovery
        const extractField = (fieldName: string): string | undefined => {
          const regex = new RegExp(`"${fieldName}"\\s*:\\s*"([\\s\\S]*?)"(?=\\s*,\\s*"|\\s*})`, 'i');
          const match = cleaned.match(regex);
          if (match && match[1]) {
            return match[1]
              .replace(/\\n/g, '\n')
              .replace(/\\r/g, '\r')
              .replace(/\\t/g, '\t')
              .replace(/\\"/g, '"');
          }
          return undefined;
        };

        return {
          html: extractField('html'),
          js: extractField('js'),
          css: extractField('css'),
          explanation: extractField('explanation'),
          roadmap: extractField('roadmap'),
          wiki: extractField('wiki'),
          adr: extractField('adr'),
        };
      }
    }
  }

  public async generateAppCode(
    rawPrompt: string,
    existingCode?: { html: string; js: string; css: string }
  ): Promise<{ html: string; js: string; css: string; explanation?: string; roadmap?: string; wiki?: string; adr?: string }> {
    const { IncrementalCodeModifier } = await import('./incremental_modifier');
    const cleanPrompt = IncrementalCodeModifier.extractCleanPrompt(rawPrompt);

    // If existing code is complete, attempt single evolution pass or fallback to multi-pass
    if (existingCode?.html && existingCode?.js && existingCode?.css) {
      try {
        const systemPrompt = `You are LUMI, an expert web application developer. Evolve the existing HTML, JS, and CSS for prompt: "${cleanPrompt}".
Return a JSON object: { "html": "...", "js": "...", "css": "...", "explanation": "..." }`;
        const rawResp = await this.generateChatCompletion(
          [
            { role: 'system', content: systemPrompt },
            {
              role: 'user',
              content: `HTML:\n${existingCode.html}\n\nJS:\n${existingCode.js}\n\nCSS:\n${existingCode.css}`,
            },
          ],
          0.4
        );
        const parsed = CloudflareHandler.parseLumiJson(rawResp);
        if (parsed.html && parsed.js && parsed.css) {
          return {
            html: parsed.html,
            js: parsed.js,
            css: parsed.css,
            explanation: parsed.explanation || `Evolved app for prompt: "${cleanPrompt}"`,
          };
        }
      } catch (err) {
        console.warn('[CloudflareHandler] Evolution pass fallback to multi-pass generator:', err);
      }
    }

    // --- UNIVERSAL DYNAMIC FLUID MICRO-PASS PIPELINE ---
    // 1. Dynamic Plan Generation: Deconstruct app prompt into domain-specific execution steps
    let executionSteps: Array<{ id: string; targetFile: 'html' | 'css' | 'js'; instruction: string }> = [
      {
        id: 'html_blueprint',
        targetFile: 'html',
        instruction: `Design semantic HTML5 DOM structure, interactive control elements, headers, and display containers tailored to prompt: "${cleanPrompt}".`,
      },
      {
        id: 'css_theme',
        targetFile: 'css',
        instruction: `Design responsive CSS theme, glassmorphic styling, neon accents, and layout rules for prompt: "${cleanPrompt}".`,
      },
      {
        id: 'js_engine',
        targetFile: 'js',
        instruction: `Write complete, production-ready JavaScript logic, Web Audio/Canvas engines, state management, and event listeners for prompt: "${cleanPrompt}".`,
      },
    ];

    try {
      const plannerPrompt = `You are LUMI Strategic Build Planner (${this.modelId}).
Analyze the user application request: "${cleanPrompt}".
Break down code synthesis into 3 lightweight, highly focused execution steps specifically tailored for this app type.
Return a valid JSON object strictly matching this format without markdown code blocks:
{
  "steps": [
    { "id": "step_1", "targetFile": "html", "instruction": "specific HTML layout objective" },
    { "id": "step_2", "targetFile": "css", "instruction": "specific CSS visual theme objective" },
    { "id": "step_3", "targetFile": "js", "instruction": "specific JS logic & engine objective" }
  ]
}`;

      const plannerResponse = await this.generateChatCompletion(
        [{ role: 'system', content: plannerPrompt }, { role: 'user', content: `Plan execution steps for: "${cleanPrompt}"` }],
        0.2
      );
      const parsedPlan = CloudflareHandler.parseLumiJson(plannerResponse) as any;
      if (Array.isArray(parsedPlan?.steps) && parsedPlan.steps.length >= 2) {
        executionSteps = parsedPlan.steps;
      }
    } catch (err) {
      console.warn('[CloudflareHandler] Dynamic planner fallback to default fluid steps:', err);
    }

    // 2. Fluid Iterative Micro-Pass Execution Loop
    let currentHtml = '';
    let currentCss = '';
    let currentJs = '';
    const stepSummaries: string[] = [];

    for (let i = 0; i < executionSteps.length; i++) {
      const step = executionSteps[i];
      const stepNum = i + 1;

      const systemPrompt = `You are LUMI Execution Specialist (${this.modelId}).
Your goal for Step ${stepNum}/${executionSteps.length} (${step.id}) is: ${step.instruction}
User App Prompt: "${cleanPrompt}".
Target File: ${step.targetFile}.

IMPORTANT: Return a valid JSON object strictly matching:
{
  "${step.targetFile}": "full ${step.targetFile} content here",
  "explanation": "short summary of step ${stepNum} changes"
}`;

      const contextPayload = `Existing Code Context:
HTML: ${currentHtml || 'Not generated yet'}
CSS: ${currentCss || 'Not generated yet'}
JS: ${currentJs || 'Not generated yet'}

Execute Step ${stepNum}: ${step.instruction}`;

      const response = await this.generateChatCompletion(
        [{ role: 'system', content: systemPrompt }, { role: 'user', content: contextPayload }],
        0.4
      );

      const parsed = CloudflareHandler.parseLumiJson(response);
      if (step.targetFile === 'html' && parsed.html) {
        currentHtml = parsed.html;
      } else if (step.targetFile === 'css' && parsed.css) {
        currentCss = parsed.css;
      } else if (step.targetFile === 'js' && parsed.js) {
        currentJs = parsed.js;
      }
      if (parsed.explanation) {
        stepSummaries.push(`Step ${stepNum} (${step.targetFile}): ${parsed.explanation}`);
      }
    }

    // Fallbacks if any micro-pass returned empty content
    if (!currentHtml) {
      currentHtml = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"/><title>${cleanPrompt}</title><link rel="stylesheet" href="style.css"/></head><body><div class="app-card"><h1>${cleanPrompt}</h1></div><script src="app.js"></script></body></html>`;
    }
    if (!currentCss) {
      currentCss = `body { font-family: system-ui, sans-serif; background: #0a0e17; color: #00ffcc; padding: 2rem; } .app-card { background: #141a29; border: 1px solid #00ffcc; border-radius: 12px; padding: 2rem; }`;
    }
    if (!currentJs) {
      currentJs = `(function() { console.log('App initialized for: ${cleanPrompt}'); })();`;
    }

    const explanation = `Fluid Multi-Pass Execution Complete (${executionSteps.length} steps): ${stepSummaries.join(' | ')}`;

    return {
      html: currentHtml,
      js: currentJs,
      css: currentCss,
      explanation,
    };
  }

  public async generateAppCodeMultiTurn(
    messages: ChatMessage[],
    temperature = 0.4
  ): Promise<{ html: string; js: string; css: string; explanation?: string; roadmap?: string; wiki?: string; adr?: string }> {
    const rawResponse = await this.generateChatCompletion(messages, temperature);
    const parsed = CloudflareHandler.parseLumiJson(rawResponse);
    return {
      html: parsed.html || '',
      js: parsed.js || '',
      css: parsed.css || '',
      explanation: parsed.explanation || 'Multi-turn code generation completed',
      roadmap: parsed.roadmap,
      wiki: parsed.wiki,
      adr: parsed.adr,
    };
  }

  public async summarizeTranscript(
    messages: ChatMessage[]
  ): Promise<{ concept: string; confirmedRequirements: string[]; nonGoals: string[]; summary: string }> {
    const prompt = `Synthesize the following conversation history into a compact JSON memory object:
${messages.map((m) => `${m.role.toUpperCase()}: ${m.content}`).join('\n')}

Output MUST be valid JSON strictly matching:
{
  "concept": "Primary app concept",
  "confirmedRequirements": ["list", "of", "confirmed", "features"],
  "nonGoals": ["list", "of", "constraints"],
  "summary": "dense 2-sentence summary of overall progress"
}`;

    const rawResponse = await this.generateChatCompletion(
      [
        {
          role: 'system',
          content: 'You are an AI context compaction engine. Output valid JSON only without markdown code blocks.',
        },
        { role: 'user', content: prompt },
      ],
      0.2
    );

    try {
      const cleaned = rawResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const parsed = JSON.parse(cleaned);
      return {
        concept: parsed.concept || 'Web App',
        confirmedRequirements: parsed.confirmedRequirements || [],
        nonGoals: parsed.nonGoals || [],
        summary: parsed.summary || 'Condensed multi-turn dialogue session memory.',
      };
    } catch {
      return {
        concept: 'Web App',
        confirmedRequirements: [],
        nonGoals: [],
        summary: rawResponse.slice(0, 200),
      };
    }
  }
}

export const cloudflareHandler = new CloudflareHandler();


