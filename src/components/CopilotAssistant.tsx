/** @module components/CopilotAssistant — Language-aware clinical Q&A assistant backed by /api/copilot. */
import { FormEvent, useRef, useState } from 'react';
import { MessageSquareHeart, Send, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';
import { API_CONFIG, INPUT_LIMITS } from '../constants/config';
import { AppLanguage, ChatMessage } from '../types/vayu';
import { UI_TRANSLATIONS } from '../i18n/translations';
import { sanitizeTextInput } from '../utils/security';

interface CopilotAssistantProps {
  cityName: string;
  aqi: number;
  categoryName: string;
  pm25: number;
  pm10: number;
  profileLabel: string;
  safestWindowLabel: string;
  language: AppLanguage;
}

function renderFormattedInline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-slate-900 dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function FormattedReply({ content }: { content: string }) {
  const lines = content.split('\n');
  return (
    <div className="space-y-1.5 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-200">
      {lines.map((line, index) => {
        const trimmed = line.trim();
        if (!trimmed) return null;
        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          return (
            <div key={index} className="flex items-start gap-2 pl-1">
              <span
                className="mt-2 h-1 w-1 rounded-full bg-teal-600 dark:bg-teal-400 shrink-0"
                aria-hidden="true"
              />
              <span>{renderFormattedInline(trimmed.slice(2))}</span>
            </div>
          );
        }
        return <p key={index}>{renderFormattedInline(trimmed)}</p>;
      })}
    </div>
  );
}

/**
 * Interactive "Ask VayuShield" clinical Q&A assistant backed by `/api/copilot`.
 * Sanitizes questions locally, maintains context-aware history, and responds in the active language.
 */
export function CopilotAssistant({
  cityName,
  aqi,
  categoryName,
  pm25,
  pm10,
  profileLabel,
  safestWindowLabel,
  language,
}: CopilotAssistantProps) {
  const t = UI_TRANSLATIONS[language].copilot;
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  async function sendQuestion(questionText: string) {
    const trimmed = sanitizeTextInput(questionText, INPUT_LIMITS.maxCopilotMessageLength);
    if (!trimmed || isSending) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setIsSending(true);

    setTimeout(() => {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 50);

    try {
      const response = await fetch(API_CONFIG.copilotEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          language,
          history: messages.filter((m) => !m.error).map((m) => ({
            role: m.role,
            content: m.content,
          })),
          context: {
            cityName,
            aqi,
            categoryName,
            pm25,
            pm10,
            profileLabel,
            safestWindowLabel,
          },
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to get response from VayuShield AI.');
      }

      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.reply,
        timestamp: data.timestamp || new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      const errMessage =
        err instanceof Error ? err.message : 'Unable to reach VayuShield Copilot.';
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: errMessage,
          timestamp: new Date().toISOString(),
          error: true,
        },
      ]);
    } finally {
      setIsSending(false);
      setTimeout(() => {
        scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 60);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void sendQuestion(input);
  }

  return (
    <section
      id="copilot"
      aria-label={t.heading}
      className="flex-1 flex flex-col justify-between rounded-xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-7"
    >
      <div>
        <div className="flex items-start justify-between gap-3 border-b border-[#E2E8F0] dark:border-slate-800 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <MessageSquareHeart
                className="h-5 w-5 text-[#0D9488] dark:text-teal-400 shrink-0"
                aria-hidden="true"
              />
              <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-slate-50">
                {t.heading}
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#475569] dark:text-slate-400">
              {t.subtitlePrefix} {cityName} (AQI {aqi}) {t.andWord} {profileLabel}
            </p>
          </div>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => setMessages([])}
              aria-label={t.clearBtn}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-[#475569] dark:text-slate-300 hover:text-[#0F172A] hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.clearBtn}</span>
            </button>
          )}
        </div>

        {/* Smart Quick-Prompt Chips */}
        <div className="mt-5">
          <div className="text-[11px] font-semibold text-[#475569] dark:text-slate-400 mb-2.5">
            {t.quickHeading}
          </div>
          <div className="flex flex-wrap gap-2">
            {t.quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={isSending}
                aria-label={prompt}
                onClick={() => void sendQuestion(prompt)}
                className="min-h-9 rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-950/60 px-3.5 py-2 text-left text-xs font-medium text-[#0F172A] dark:text-slate-200 hover:border-[#0D9488] dark:hover:border-teal-400 hover:bg-[#F0FDFA] dark:hover:bg-teal-950/40 disabled:opacity-50 active:scale-[0.98] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        {/* Conversation Thread */}
        <div
          data-testid="copilot-thread"
          role="status"
          aria-live="polite"
          className="mt-5 max-h-[340px] min-h-[180px] overflow-y-auto space-y-3 rounded-lg border border-[#E2E8F0] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/40 p-4"
        >
          {messages.length === 0 ? (
            <div className="flex h-full min-h-[140px] flex-col items-center justify-center text-center px-4">
              <p className="text-xs sm:text-sm font-medium text-[#0F172A] dark:text-slate-300">
                {t.emptyTitle}
              </p>
              <p className="mt-1.5 text-xs text-[#475569] dark:text-slate-400">
                {t.emptySubtitle}
              </p>
            </div>
          ) : (
            messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[92%] rounded-lg px-4 py-3 ${
                    msg.role === 'user'
                      ? 'bg-[#0D9488] text-white text-xs sm:text-sm'
                      : msg.error
                        ? 'border border-[#FECDD3] dark:border-rose-800 bg-[#FFF1F2] dark:bg-rose-950/60 text-[#9F1239] dark:text-rose-200 text-xs sm:text-sm'
                        : 'border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900'
                  }`}
                >
                  {msg.role === 'user' ? (
                    <p>{msg.content}</p>
                  ) : msg.error ? (
                    <p>{msg.content}</p>
                  ) : (
                    <FormattedReply content={msg.content} />
                  )}
                </div>
              </motion.div>
            ))
          )}

          {isSending && (
            <div data-testid="copilot-skeleton" className="flex items-start" aria-busy="true">
              <div className="w-full max-w-[85%] rounded-lg border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 space-y-2.5">
                <div className="text-[11px] font-medium text-[#475569] dark:text-slate-400">
                  {t.thinkingPrefix} {profileLabel}...
                </div>
                <div className="space-y-1.5">
                  <div className="h-2.5 w-11/12 rounded vayu-skeleton" />
                  <div className="h-2.5 w-4/5 rounded vayu-skeleton" />
                  <div className="h-2.5 w-2/3 rounded vayu-skeleton" />
                </div>
              </div>
            </div>
          )}
          <div ref={scrollEndRef} />
        </div>
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="mt-4 flex items-center gap-2.5">
        <label htmlFor="copilot-input" className="sr-only">
          {t.inputLabel}
        </label>
        <input
          id="copilot-input"
          type="text"
          maxLength={INPUT_LIMITS.maxCopilotMessageLength}
          aria-label={t.inputLabel}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`${t.inputPlaceholderPrefix} ${cityName} ${t.orWord} ${profileLabel}...`}
          disabled={isSending}
          className="min-h-11 flex-1 rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-950 px-3.5 py-2 text-xs sm:text-sm text-[#0F172A] dark:text-slate-100 placeholder:text-slate-400 focus:border-[#0D9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20"
        />
        <button
          type="submit"
          disabled={isSending || !input.trim()}
          aria-label={t.askBtn}
          className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg bg-[#0D9488] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F766E] disabled:opacity-50 active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
        >
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.askBtn}</span>
        </button>
      </form>
    </section>
  );
}
