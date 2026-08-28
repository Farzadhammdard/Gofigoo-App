export class AIService {
  public static async translate(text: string, targetLang: string = 'Persian / Dari (دری / فارسی)'): Promise<string> {
    try {
      const res = await fetch('/api/ai/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, targetLang }),
      });
      if (!res.ok) throw new Error('Translation failed');
      const data = await res.json();
      return data.translatedText || text;
    } catch (e) {
      console.warn('AI translate fallback:', e);
      return `[ترجمه]: ${text}`;
    }
  }

  public static async processText(
    action: 'summarize' | 'rewrite_professional' | 'rewrite_friendly' | 'rewrite_concise' | 'smart_replies',
    text: string
  ): Promise<any> {
    try {
      const res = await fetch('/api/ai/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, text }),
      });
      if (!res.ok) throw new Error('AI process failed');
      const data = await res.json();
      return action === 'smart_replies' ? data.suggestions || [] : data.result || text;
    } catch (e) {
      console.warn('AI process fallback:', e);
      if (action === 'smart_replies') {
        return ['تشکر و درود', 'بله، حتماً', 'در اولین فرصت هماهنگ می‌کنیم'];
      }
      return text;
    }
  }
}
