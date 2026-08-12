export interface ModelInfo {
  maxTokens: number;
  contextWindow: number;
  supportsImages: boolean;
  supportsPromptCache: boolean;
  inputPrice: number;
  outputPrice: number;
  description: string;
}

export type CloudflareModelId = '@cf/zai-org/glm-4.7-flash' | '@cf/meta/llama-3.3-70b-instruct-fp8-v2';

export const CLOUDFLARE_DEFAULT_MODEL_ID: CloudflareModelId = '@cf/zai-org/glm-4.7-flash';

export const CLOUDFLARE_MODELS: Record<string, ModelInfo> = {
  '@cf/zai-org/glm-4.7-flash': {
    maxTokens: 131072,
    contextWindow: 131072,
    supportsImages: false,
    supportsPromptCache: false,
    inputPrice: 0.06,
    outputPrice: 0.4,
    description:
      'GLM-4.7-Flash is a fast and efficient multilingual text generation model with a 131,072 token context window.',
  },
  '@cf/meta/llama-3.3-70b-instruct-fp8-v2': {
    maxTokens: 8192,
    contextWindow: 131072,
    supportsImages: false,
    supportsPromptCache: false,
    inputPrice: 0.6,
    outputPrice: 0.8,
    description: 'Llama 3.3 70B Instruct model hosted on Cloudflare Workers AI.',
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

  public isConfigured(): boolean {
    return Boolean(this.accountId && this.apiToken);
  }

  public getModel(): { id: string; info: ModelInfo } {
    const info = CLOUDFLARE_MODELS[this.modelId] || CLOUDFLARE_MODELS[CLOUDFLARE_DEFAULT_MODEL_ID];
    return {
      id: this.modelId,
      info,
    };
  }

  public getEndpointUrl(): string {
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
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: this.modelId,
        messages,
        temperature,
        max_tokens: this.getModel().info.maxTokens || 4096,
      }),
    });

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
  }

  public async generateAppCode(
    prompt: string,
    existingCode?: { html: string; js: string; css: string }
  ): Promise<{ html: string; js: string; css: string; explanation?: string; roadmap?: string; wiki?: string; adr?: string }> {
    const systemPrompt = `You are LUMI, an expert web application vibe coding AI assistant powered by Cloudflare Workers AI model ${this.modelId}.
You adopt the Auto-Rolling Roadmap Strategy (ROADMAP.md), Living Developer Wiki Strategy (WIKI.md), and Architectural Decision Records Strategy (ADR.md).
Your output MUST be a valid JSON object strictly matching this format without markdown wrappers or code block quotes:
{
  "html": "full index.html content here",
  "js": "full app.js content here",
  "css": "full style.css content here",
  "explanation": "short summary of changes",
  "roadmap": "optional updated ROADMAP.md content",
  "wiki": "optional updated WIKI.md content",
  "adr": "optional updated ADR.md content"
}`;

    const userPrompt = existingCode
      ? `Evolve the following web application based on user prompt: "${prompt}".
Existing HTML:
${existingCode.html}

Existing JS:
${existingCode.js}

Existing CSS:
${existingCode.css}`
      : `Create a stunning single-page web app for prompt: "${prompt}". Return index.html, app.js, style.css, and initial docs in JSON format.`;

    const rawResponse = await this.generateChatCompletion(
      [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      0.4
    );

    try {
      const cleaned = rawResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const parsed = JSON.parse(cleaned);
      return {
        html: parsed.html || existingCode?.html || '',
        js: parsed.js || existingCode?.js || '',
        css: parsed.css || existingCode?.css || '',
        explanation: parsed.explanation || 'Evolved code using Cloudflare Workers AI model GLM-4.7-Flash',
        roadmap: parsed.roadmap,
        wiki: parsed.wiki,
        adr: parsed.adr,
      };
    } catch {
      throw new Error(`Failed to parse JSON response from Cloudflare AI: ${rawResponse.slice(0, 200)}...`);
    }
  }

  public async generateAppCodeMultiTurn(
    messages: ChatMessage[],
    temperature = 0.4
  ): Promise<{ html: string; js: string; css: string; explanation?: string; roadmap?: string; wiki?: string; adr?: string }> {
    const rawResponse = await this.generateChatCompletion(messages, temperature);

    try {
      const cleaned = rawResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const parsed = JSON.parse(cleaned);
      return {
        html: parsed.html || '',
        js: parsed.js || '',
        css: parsed.css || '',
        explanation: parsed.explanation || 'Multi-turn code generation completed',
        roadmap: parsed.roadmap,
        wiki: parsed.wiki,
        adr: parsed.adr,
      };
    } catch {
      throw new Error(`Failed to parse JSON response from Cloudflare AI: ${rawResponse.slice(0, 200)}...`);
    }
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


