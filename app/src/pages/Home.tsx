import { Link } from 'react-router';
import { trpc } from '@/providers/trpc';
import Layout from '@/components/Layout';

export default function Home() {
  const { data: featured } = trpc.article.list.useQuery({ featured: true });
  const { data: allCategories } = trpc.article.categories.useQuery();

  return (
    <Layout>
      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img src="/images/hero-landscape.jpg" alt="Hero" className="w-full h-full object-cover" />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(17,17,17,0.6), rgba(17,17,17,0.85))' }} />
        </div>
        <div className="relative z-10 text-center px-6">
          <h1 className="font-prata text-display-xl text-white mb-6">Kairos.</h1>
          <p className="font-dm text-[1rem] md:text-[1.125rem] text-kairo-warm-gray max-w-lg mx-auto leading-relaxed">
            一个技术宅的数字花园 —— 代码、摄影、思考与生活
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link to="/blog" className="inline-block bg-white text-kairo-black font-prata text-[0.875rem] font-medium px-6 py-3 rounded-[1.25rem] hover:bg-kairo-warm-gray transition-colors duration-300">
              浏览文章
            </Link>
            <Link to="/about" className="inline-block bg-transparent text-white font-prata text-[0.875rem] font-medium px-6 py-3 rounded-[1.25rem] border border-kairo-border-gray hover:bg-kairo-card-gray hover:border-kairo-mid-gray transition-all duration-300">
              了解更多
            </Link>
          </div>
        </div>
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10">
          <div className="animate-[scroll-float_2s_ease-in-out_infinite]">
            <svg width="24" height="40" viewBox="0 0 24 40" fill="none" className="opacity-50">
              <rect x="1" y="1" width="22" height="38" rx="11" stroke="#999999" strokeWidth="1.5" />
              <rect x="10" y="10" width="4" height="8" rx="2" fill="#999999" />
            </svg>
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="section-padding">
        <div className="container-kairo">
          <div className="flex items-center justify-between mb-12">
            <h2 className="font-prata text-h2-large text-white">精选文章</h2>
            <Link to="/blog" className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray hover:text-white transition-colors tracking-[0.05em]">查看全部 &rarr;</Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featured?.map((article) => (
              <Link key={article.id} to={`/blog/${article.id}`} className="group block">
                <div className="relative overflow-hidden rounded-[0.75rem]" style={{ aspectRatio: '4/5' }}>
                  <img src={article.image || '/images/article-1.jpg'} alt={article.title} className="w-full h-full object-cover transition-transform duration-[600ms] group-hover:scale-105" loading="lazy" />
                </div>
                <div className="pt-4">
                  <div className="flex flex-wrap items-center gap-3 mb-2">
                    <span className="font-mono text-[0.75rem] text-kairo-mid-gray tracking-[0.05em]">[{article.number}]</span>
                    <span className="font-mono text-[0.75rem] text-kairo-mid-gray tracking-[0.05em]">{article.date}</span>
                    <span className="text-[0.75rem] text-kairo-warm-gray"><span className="text-kairo-mid-gray">( </span>{article.category?.name}<span className="text-kairo-mid-gray"> )</span></span>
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
        </div>
      </section>

      {/* Categories */}
      <section className="pb-24 border-t border-kairo-border-gray pt-16">
        <div className="container-kairo">
          <p className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] mb-4">( 分类 )</p>
          <h2 className="font-prata text-h2-large text-white mb-10">探索分类</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {allCategories?.map((cat) => (
              <Link key={cat.id} to={`/blog?category=${cat.name}`} className="group bg-kairo-card-gray rounded-[0.75rem] p-6 hover:bg-kairo-border-gray transition-colors duration-300">
                <h3 className="font-prata text-h4 text-white mb-1">{cat.name}</h3>
                <p className="font-mono text-[0.75rem] text-kairo-mid-gray tracking-[0.05em]">{cat.articleCount} 篇文章</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section-padding border-t border-kairo-border-gray">
        <div className="container-kairo text-center">
          <p className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] mb-4">( 联系方式 )</p>
          <h2 className="font-prata text-h2-large text-white mb-6">想聊聊技术，或者只是打个招呼？</h2>
          <p className="font-dm text-[1rem] text-kairo-warm-gray max-w-md mx-auto mb-10">
            无论是技术交流、合作机会，还是单纯想认识一下，都欢迎随时联系。
          </p>
          <Link to="/contact" className="inline-flex items-center justify-center w-[7.5rem] h-[7.5rem] rounded-full border border-kairo-mid-gray font-prata text-[1.125rem] text-white hover:bg-white hover:text-kairo-black transition-all duration-[400ms]">
            联系我
          </Link>
        </div>
      </section>
    </Layout>
  );
}
