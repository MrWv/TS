import { useState } from 'react';
import { Link } from 'react-router';
import { trpc } from '@/providers/trpc';
import Layout from '@/components/Layout';

export default function Archive() {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const { data: archive, isLoading } = trpc.article.archive.useQuery();

  const sortedMonths = archive ? Object.keys(archive).sort().reverse() : [];
  const totalArticles = archive ? Object.values(archive).reduce((acc, arr) => acc + arr.length, 0) : 0;

  return (
    <Layout>
      <section className="pt-32 pb-12">
        <div className="container-kairo">
          <p className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] mb-4">( 归档 )</p>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <h1 className="font-prata text-display-xl text-white mb-4">文章归档</h1>
              <p className="font-dm text-[1rem] text-kairo-warm-gray max-w-xl">按时间顺序浏览所有文章，共 {totalArticles} 篇。</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setViewMode('grid')} className={`p-2 rounded-[0.25rem] transition-colors ${viewMode === 'grid' ? 'bg-kairo-card-gray text-white' : 'text-kairo-mid-gray hover:text-white'}`}>
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="1" y="1" width="6" height="6" rx="1" /><rect x="11" y="1" width="6" height="6" rx="1" /><rect x="1" y="11" width="6" height="6" rx="1" /><rect x="11" y="11" width="6" height="6" rx="1" /></svg>
              </button>
              <button onClick={() => setViewMode('list')} className={`p-2 rounded-[0.25rem] transition-colors ${viewMode === 'list' ? 'bg-kairo-card-gray text-white' : 'text-kairo-mid-gray hover:text-white'}`}>
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5"><line x1="2" y1="4" x2="16" y2="4" /><line x1="2" y1="9" x2="16" y2="9" /><line x1="2" y1="14" x2="16" y2="14" /></svg>
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-24">
        <div className="container-kairo">
          {isLoading ? (
            <div className="text-center py-20"><div className="w-8 h-8 border border-kairo-mid-gray border-t-transparent rounded-full animate-spin mx-auto" /></div>
          ) : (
            sortedMonths.map((month) => (
              <div key={month} className="mb-16">
                <div className="flex items-baseline gap-4 mb-8 border-b border-kairo-border-gray pb-4">
                  <span className="font-cormorant italic text-mono-data text-kairo-warm-gray">{month.replace('.', '/')}</span>
                  <span className="font-mono text-[0.75rem] text-kairo-mid-gray tracking-[0.05em]">{archive![month].length} 篇</span>
                </div>
                {viewMode === 'grid' ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {archive![month].map((a) => (
                      <Link key={a.id} to={`/blog/${a.id}`} className="group">
                        <div className="relative overflow-hidden rounded-[0.5rem] mb-3" style={{ aspectRatio: '4/5' }}>
                          <img src={a.image || '/images/article-1.jpg'} alt={a.title} className="w-full h-full object-cover transition-transform duration-[600ms] group-hover:scale-105" loading="lazy" />
                        </div>
                        <h3 className="font-prata text-[0.875rem] text-white group-hover:text-kairo-warm-gray transition-colors line-clamp-2 leading-[1.4]">{a.title}</h3>
                        <p className="font-mono text-[0.65rem] text-kairo-mid-gray tracking-[0.05em] mt-1">{a.date}</p>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div>
                    {archive![month].map((a) => (
                      <Link key={a.id} to={`/blog/${a.id}`} className="group flex items-center gap-6 py-5 border-t border-kairo-border-gray first:border-t-0">
                        <span className="font-mono text-[0.75rem] text-kairo-mid-gray tracking-[0.05em] flex-shrink-0 w-24">{a.date}</span>
                        <span className="text-[0.75rem] text-kairo-warm-gray flex-shrink-0"><span className="text-kairo-mid-gray">( </span>{a.category?.name}<span className="text-kairo-mid-gray"> )</span></span>
                        <h3 className="font-prata text-[1rem] text-white group-hover:text-kairo-warm-gray transition-colors flex-1">{a.title}</h3>
                        <span className="font-mono text-[0.75rem] text-kairo-mid-gray tracking-[0.05em] flex-shrink-0 hidden md:block">{a.readTime}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </section>

      <section className="pb-24 border-t border-kairo-border-gray pt-16">
        <div className="container-kairo">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { label: '文章总数', value: String(totalArticles) },
              { label: '分类数量', value: '5' },
              { label: '评论数', value: '--' },
              { label: '阅读量', value: '--' },
            ].map((s) => (
              <div key={s.label}>
                <p className="font-cormorant italic text-[2.5rem] md:text-[3.5rem] text-white leading-none mb-2">{s.value}</p>
                <p className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em]">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
}
