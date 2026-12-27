import { ArrowRight, BookOpen, Calendar } from 'lucide-react';
import type { ArticleItem } from '../types';

interface InsightsSectionProps {
  articles: ArticleItem[];
  onReadArticle: (article: ArticleItem) => void;
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function InsightsSection({ articles, onReadArticle }: InsightsSectionProps) {
  return (
    <section id="insights" className="py-14 sm:py-20 lg:py-24 bg-[#FDFCF9] border-t border-[#E5DFD3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-9 sm:mb-12">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#A67F28]">
              Insights &amp; Legal Updates
            </p>
            <h2 className="font-serif font-semibold text-3xl sm:text-5xl text-[#0B1D35] mt-2">
              Compliance Briefings &amp; Guides
            </h2>
          </div>
          <p className="text-sm text-[#546070] max-w-md">
            Practical briefings on GST reconciliation, statutory timelines under the NI Act,
            business structuring, and financial governance.
          </p>
        </div>

        <div id="insights-content" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {articles.map((article) => (
            <article
              key={article.slug}
              className="group rounded-xl border border-[#E5DFD3] bg-white p-5 hover:border-[#C9A24B] hover:shadow-[0_14px_30px_-20px_rgba(11,29,53,0.22)] transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[0.7rem] font-semibold uppercase tracking-wider text-[#A67F28]">
                  <span>{article.category}</span>
                  <span className="text-[#7D8794] font-medium normal-case tracking-normal">
                    {article.readTime}
                  </span>
                </div>

                <h3 className="font-serif font-semibold text-xl text-[#0B1D35] mt-3 leading-snug group-hover:text-[#132C4F]">
                  {article.title}
                </h3>
                <p className="text-sm text-[#546070] mt-2.5 leading-relaxed line-clamp-3">
                  {article.excerpt}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-[#F0EAE0] flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs text-[#6E7A8A]">
                  <Calendar className="w-3.5 h-3.5 text-[#C9A24B]" />
                  {formatDate(article.publishedAt)}
                </span>
                <button
                  type="button"
                  onClick={() => onReadArticle(article)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B1D35] group-hover:text-[#A67F28] transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Read</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
