import { trpc } from '@/providers/trpc';
import Layout from '@/components/Layout';

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <svg key={s} width="12" height="12" viewBox="0 0 12 12" fill={s <= rating ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1"
          className={s <= rating ? 'text-kairo-warm-gray' : 'text-kairo-border-gray'}>
          <path d="M6 0.5L7.35 4.15L11.5 4.4L8.2 6.85L9.3 10.8L6 8.7L2.7 10.8L3.8 6.85L0.5 4.4L4.65 4.15L6 0.5Z" />
        </svg>
      ))}
    </div>
  );
}

export default function Reading() {
  const { data: books, isLoading } = trpc.book.list.useQuery();
  const { data: stats } = trpc.book.stats.useQuery();

  return (
    <Layout>
      <section className="pt-32 pb-16">
        <div className="container-kairo">
          <p className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] mb-4">( 读书 )</p>
          <h1 className="font-prata text-display-xl text-white mb-6">读书清单</h1>
          <p className="font-dm text-[1rem] text-kairo-warm-gray max-w-xl">阅读是性价比最高的自我投资。</p>
        </div>
      </section>

      <section className="pb-16 border-t border-kairo-border-gray pt-12">
        <div className="container-kairo">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { label: '本年度阅读', value: String(stats?.total ?? 0) },
              { label: '平均评分', value: stats?.avgRating ?? '0' },
              { label: '五星推荐', value: String(stats?.fiveStar ?? 0) },
              { label: '完成率', value: '100%' },
            ].map((s) => (
              <div key={s.label}>
                <p className="font-cormorant italic text-[2.5rem] md:text-[3.5rem] text-white leading-none mb-2">{s.value}</p>
                <p className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em]">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-24">
        <div className="container-kairo">
          {isLoading ? (
            <div className="text-center py-20"><div className="w-8 h-8 border border-kairo-mid-gray border-t-transparent rounded-full animate-spin mx-auto" /></div>
          ) : (
            <div className="space-y-0">
              {books?.map((book, index) => (
                <div key={book.id} className="flex items-start gap-4 md:gap-6 py-6 border-t border-kairo-border-gray group">
                  <span className="font-mono text-[0.75rem] text-kairo-mid-gray tracking-[0.05em] flex-shrink-0 w-8 mt-1">{String(index + 1).padStart(2, '0')}</span>
                  <div className="flex-shrink-0 w-16 md:w-20">
                    <div className="rounded-[0.25rem] overflow-hidden" style={{ aspectRatio: '3/4' }}>
                      <img src={book.cover || '/images/article-1.jpg'} alt={book.title} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity duration-300" loading="lazy" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-prata text-[1.125rem] text-white group-hover:text-kairo-warm-gray transition-colors truncate">{book.title}</h3>
                    <p className="font-dm text-[0.875rem] text-kairo-warm-gray mb-2">{book.author}</p>
                    <div className="flex items-center gap-3">
                      <StarRating rating={book.rating} />
                      <span className="font-mono text-[0.65rem] text-kairo-mid-gray tracking-[0.05em]">{book.readDate}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}
