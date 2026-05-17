import { useState } from 'react';
import { trpc } from '@/providers/trpc';
import Layout from '@/components/Layout';

export default function Works() {
  const { data: works, isLoading } = trpc.work.list.useQuery();
  const [flipped, setFlipped] = useState<number | null>(null);

  return (
    <Layout>
      <section className="pt-32 pb-16">
        <div className="container-kairo">
          <p className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] mb-4">( 作品 )</p>
          <h1 className="font-prata text-display-xl text-white mb-6">项目展示</h1>
          <p className="font-dm text-[1rem] text-kairo-warm-gray max-w-xl">一些做过的项目和实验性作品。悬停卡片可查看详情。</p>
        </div>
      </section>

      <section className="pb-24">
        <div className="container-kairo">
          {isLoading ? (
            <div className="text-center py-20"><div className="w-8 h-8 border border-kairo-mid-gray border-t-transparent rounded-full animate-spin mx-auto" /></div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {works?.map((work) => (
                <div key={work.id} className="group relative" style={{ perspective: '1000px' }}
                  onMouseEnter={() => setFlipped(work.id)} onMouseLeave={() => setFlipped(null)}>
                  <div className="relative w-full transition-transform duration-700" style={{ transformStyle: 'preserve-3d', transform: flipped === work.id ? 'rotateY(180deg)' : 'rotateY(0deg)' }}>
                    {/* Front */}
                    <div className="relative rounded-[0.75rem] overflow-hidden" style={{ aspectRatio: '4/5', backfaceVisibility: 'hidden' }}>
                      <img src={work.image || '/images/article-1.jpg'} alt={work.title} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-kairo-black/90 via-kairo-black/30 to-transparent" />
                      <div className="absolute bottom-0 left-0 right-0 p-6">
                        <span className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] mb-2 block">{work.category}</span>
                        <h3 className="font-prata text-h3 text-white mb-2">{work.title}</h3>
                        {work.tech && (
                          <div className="flex flex-wrap gap-2">
                            {work.tech.split(',').map((t) => (
                              <span key={t} className="bg-kairo-card-gray/80 rounded-[0.25rem] px-2 py-0.5 font-mono text-[0.65rem] uppercase text-kairo-mid-gray tracking-[0.05em]">{t}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    {/* Back */}
                    <div className="absolute inset-0 bg-kairo-card-gray rounded-[0.75rem] p-6 md:p-8 flex flex-col justify-center" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
                      <span className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] mb-3">{work.category}</span>
                      <h3 className="font-prata text-h3 text-white mb-4">{work.title}</h3>
                      <p className="font-dm text-[0.875rem] text-kairo-warm-gray leading-[1.6] mb-6">{work.description}</p>
                      {work.tech && (
                        <div className="flex flex-wrap gap-2 mb-6">
                          {work.tech.split(',').map((t) => (
                            <span key={t} className="bg-kairo-black rounded-[0.25rem] px-3 py-1 font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em]">{t}</span>
                          ))}
                        </div>
                      )}
                      {work.link && (
                        <a href={work.link} className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray hover:text-white transition-colors tracking-[0.05em]">查看项目 &rarr;</a>
                      )}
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
