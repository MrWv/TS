import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router';
import { trpc } from '@/providers/trpc';
import Layout from '@/components/Layout';

export default function Blog() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeCategory, setActiveCategory] = useState(searchParams.get('category') || '');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: articles, isLoading } = trpc.article.list.useQuery({
    category: activeCategory || undefined,
    search: searchQuery || undefined,
  });
  const { data: categories } = trpc.article.categories.useQuery();

  useEffect(() => {
    const cat = searchParams.get('category') || '';
    setActiveCategory(cat);
  }, [searchParams]);

  const handleCategory = (cat: string) => {
    setActiveCategory(cat);
    if (cat) setSearchParams({ category: cat });
    else setSearchParams({});
  };

  return (
    <Layout>
      <section className="pt-32 pb-16">
        <div className="container-kairo">
          <p className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] mb-4">( 博客 )</p>
          <h1 className="font-prata text-display-xl text-white mb-6">所有文章</h1>
          <p className="font-dm text-[1rem] text-kairo-warm-gray max-w-xl">记录技术思考、项目实践和生活感悟，持续更新中。</p>
        </div>
      </section>

      <section className="pb-12">
        <div className="container-kairo">
          <div className="flex flex-col md:flex-row md:items-center gap-6 mb-8">
            <div className="relative flex-shrink-0 md:w-80">
              <input type="text" placeholder="搜索文章..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-kairo-card-gray border border-kairo-border-gray rounded-[0.75rem] px-4 py-3 pl-10 font-dm text-[0.875rem] text-white placeholder-kairo-mid-gray focus:border-white focus:outline-none transition-colors duration-300" />
              <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 text-kairo-mid-gray" width="16" height="16" viewBox="0 0 16 16" fill="none">
                <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.5" />
                <path d="M11 11L14.5 14.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => handleCategory('')}
                className={`font-mono text-[0.75rem] uppercase tracking-[0.05em] px-3 py-1.5 rounded-[0.25rem] transition-all duration-300 ${!activeCategory ? 'bg-kairo-red-accent text-white' : 'bg-kairo-card-gray text-kairo-mid-gray hover:text-white'}`}>
                全部
              </button>
              {categories?.map((cat) => (
                <button key={cat.id} onClick={() => handleCategory(cat.name)}
                  className={`font-mono text-[0.75rem] uppercase tracking-[0.05em] px-3 py-1.5 rounded-[0.25rem] transition-all duration-300 ${activeCategory === cat.name ? 'bg-kairo-red-accent text-white' : 'bg-kairo-card-gray text-kairo-mid-gray hover:text-white'}`}>
                  {cat.name} ({cat.articleCount})
                </button>
              ))}
            </div>
          </div>
          <p className="font-mono text-[0.75rem] text-kairo-mid-gray tracking-[0.05em]">共 {articles?.length ?? 0} 篇文章</p>
        </div>
      </section>

      <section className="pb-24">
        <div className="container-kairo">
          {isLoading ? (
            <div className="text-center py-20"><div className="w-8 h-8 border border-kairo-mid-gray border-t-transparent rounded-full animate-spin mx-auto" /></div>
          ) : articles && articles.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {articles.map((article) => (
                <Link key={article.id} to={`/blog/${article.id}`} className="group block">
                  <div className="relative overflow-hidden rounded-[0.75rem]" style={{ aspectRatio: '4/5' }}>
                    <img src={article.image || '/images/article-1.jpg'} alt={article.title} className="w-full h-full object-cover transition-transform duration-[600ms] group-hover:scale-105" loading="lazy" />
                  </div>
                  <div className="pt-4">
                    <div className="flex flex-wrap items-center gap-3 mb-2">
                      <span className="font-mono text-[0.75rem] text-kairo-mid-gray tracking-[0.05em]">[{article.number}]</span>
                      <span className="font-mono text-[0.75rem] text-kairo-mid-gray tracking-[0.05em]">{article.date}</span>
                      <span className="text-[0.75rem] text-kairo-warm-gray"><span className="text-kairo-mid-gray">( </span>{article.category?.name}<span className="text-kairo-mid-gray"> )</span></span>
                      <span className="font-mono text-[0.75rem] text-kairo-mid-gray tracking-[0.05em]">{article.readTime}</span>
                    </div>
                    <h3 className="font-prata text-[1.25rem] text-white tracking-[-0.01em] leading-[1.3] group-hover:text-kairo-warm-gray transition-colors duration-300">{article.title}</h3>
                    {article.description && <p className="font-dm text-[0.875rem] text-kairo-warm-gray leading-[1.5] line-clamp-2 mt-1">{article.description}</p>}
                    <div className="flex flex-wrap gap-2 mt-3">
                      {article.tags?.map((tag) => (
                        <span key={tag} className="bg-kairo-card-gray rounded-[0.25rem] px-3 py-1 font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em]">{tag}</span>
                      ))}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <p className="font-prata text-h3 text-kairo-mid-gray mb-4">没有找到相关文章</p>
              <p className="font-dm text-[0.875rem] text-kairo-mid-gray">试试其他关键词或分类</p>
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}
