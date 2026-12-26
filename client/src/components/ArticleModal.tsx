import { useEffect } from 'react';
import { X, Calendar, User, Clock } from 'lucide-react';
import type { ArticleItem } from '../types';

interface ArticleModalProps {
  article: ArticleItem | null;
  onClose: () => void;
}

export default function ArticleModal({ article, onClose }: ArticleModalProps) {
  useEffect(() => {
    if (!article) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [article, onClose]);

  if (!article) return null;

  const paragraphs = article.content.split('\n\n').filter(Boolean);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#071324]/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="article-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-xl overflow-hidden bg-white shadow-2xl border border-[#E5DFD3] animate-modal-in max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#0B1D35] px-4 sm:px-6 py-4 sm:py-5 text-white flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-[#DFC06E]">
              {article.category}
            </p>
            <h3 id="article-modal-title" className="font-serif font-semibold text-2xl sm:text-3xl mt-1 leading-snug">
              {article.title}
            </h3>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-3 text-xs text-white/75">
              <span className="inline-flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#C9A24B]" /> {article.author}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#C9A24B]" /> {article.readTime}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#C9A24B]" /> {article.publishedAt}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-md text-white/75 hover:text-white hover:bg-white/10 transition-colors shrink-0"
            aria-label="Close article"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-8 overflow-y-auto space-y-4">
          {paragraphs.map((block, idx) => {
            if (block.startsWith('- ') || block.includes('\n- ')) {
              const lines = block.split('\n').map((l) => l.replace(/^- /, ''));
              return (
                <ul key={idx} className="space-y-2 pl-5 list-disc text-sm sm:text-base text-[#324052] leading-relaxed">
                  {lines.map((line, i) => (
                    <li key={i} dangerouslySetInnerHTML={{ __html: renderBold(line) }} />
                  ))}
                </ul>
              );
            }
            if (/^\d+\.\s/.test(block)) {
              const lines = block.split('\n').map((l) => l.replace(/^\d+\.\s*/, ''));
              return (
                <ol key={idx} className="space-y-2 pl-5 list-decimal text-sm sm:text-base text-[#324052] leading-relaxed">
                  {lines.map((line, i) => (
                    <li key={i} dangerouslySetInnerHTML={{ __html: renderBold(line) }} />
                  ))}
                </ol>
              );
            }
            return (
              <p
                key={idx}
                className="text-sm sm:text-base text-[#324052] leading-relaxed"
                dangerouslySetInnerHTML={{ __html: renderBold(block) }}
              />
            );
          })}

          <div className="mt-6 pt-4 border-t border-[#E5DFD3] text-xs text-[#6E7A8A]">
            <strong>Note:</strong> This briefing is for general informational purposes only and does
            not constitute formal legal or tax advice tailored to specific facts. Please consult our
            team for matter-specific guidance.
          </div>
        </div>
      </div>
    </div>
  );
}

function renderBold(text: string): string {
  const escaped = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return escaped.replace(/\*\*([^*]+)\*\*/g, '<strong class="text-[#0B1D35] font-semibold">$1</strong>');
}
