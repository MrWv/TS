import { useState } from 'react';
import { trpc } from '@/providers/trpc';
import Layout from '@/components/Layout';

const faqs = [
  { q: '如何开始一个技术博客？', a: '开始技术博客最重要的是迈出第一步。选择一个你熟悉的技术主题，用简洁的语言记录你的学习过程和心得。真诚和持续输出才是关键。' },
  { q: '你使用什么技术栈搭建这个博客？', a: '前端使用 React + TypeScript + Tailwind CSS，后端使用 tRPC + Drizzle ORM + Hono + MySQL。' },
  { q: '如何保持持续写作的动力？', a: "不要把写作当成任务，而是当成学习过程的副产品。当你解决了一个技术难题、读完了一本好书，自然就产生了写作的素材。" },
  { q: '可以转载你的文章吗？', a: '可以，但需要注明出处和作者信息。商业用途请联系我获取授权。' },
  { q: '如何联系你进行合作或咨询？', a: '你可以通过本页面的表单发送消息，或者直接发送邮件到 hello@kairo.blog。' },
  { q: '你接受 guest post 吗？', a: '接受，但需要内容质量过关且与博客主题相关。' },
];

function AccordionItem({ faq, index }: { faq: typeof faqs[0]; index: number }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-t border-kairo-border-gray">
      <button onClick={() => setOpen(!open)} className="w-full flex items-start gap-4 md:gap-8 py-6 md:py-8 text-left group">
        <span className="font-mono text-[0.75rem] text-kairo-mid-gray tracking-[0.05em] flex-shrink-0 mt-1">Q{String(index + 1).padStart(2, '0')}</span>
        <h3 className="flex-1 font-prata text-[1.25rem] md:text-h2-medium text-white group-hover:text-kairo-warm-gray transition-colors duration-300 pr-4">{faq.q}</h3>
        <span className="flex-shrink-0 text-kairo-mid-gray group-hover:text-white transition-all duration-300 text-[1.25rem]" style={{ transform: open ? 'rotate(45deg)' : 'rotate(0deg)' }}>+</span>
      </button>
      <div className="overflow-hidden transition-all duration-500" style={{ maxHeight: open ? '300px' : '0px', opacity: open ? 1 : 0 }}>
        <div className="flex items-start gap-4 md:gap-8 pb-8">
          <span className="font-mono text-[0.75rem] text-kairo-red-accent tracking-[0.05em] flex-shrink-0">A</span>
          <p className="font-dm text-[1rem] text-kairo-warm-gray leading-[1.7] flex-1">{faq.a}</p>
        </div>
      </div>
    </div>
  );
}

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const createContact = trpc.contact.create.useMutation({
    onSuccess: () => {
      setSubmitted(true);
      setForm({ name: '', email: '', message: '' });
      setTimeout(() => setSubmitted(false), 5000);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createContact.mutate(form);
  };

  return (
    <Layout>
      <section className="pt-32 pb-16">
        <div className="container-kairo">
          <p className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] mb-4">( 联系 )</p>
          <h1 className="font-prata text-display-xl text-white mb-6">取得联系</h1>
          <p className="font-dm text-[1rem] text-kairo-warm-gray max-w-xl leading-relaxed">
            无论是技术交流、合作机会，还是单纯想打个招呼，都欢迎随时联系。
          </p>
        </div>
      </section>

      <section className="pb-16">
        <div className="container-kairo">
          <p className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] mb-4">( 常见问题 )</p>
          <h2 className="font-prata text-h2-large text-white mb-8">FAQ</h2>
          <div className="border-b border-kairo-border-gray">
            {faqs.map((faq, i) => <AccordionItem key={i} faq={faq} index={i} />)}
          </div>
        </div>
      </section>

      <section className="section-padding border-t border-kairo-border-gray">
        <div className="container-kairo max-w-3xl">
          <p className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] mb-4">( 发消息 )</p>
          <h2 className="font-prata text-h2-large text-white mb-10">发送消息</h2>

          {submitted ? (
            <div className="bg-kairo-card-gray rounded-[0.75rem] p-8 text-center">
              <p className="font-prata text-h3 text-white mb-2">消息已发送</p>
              <p className="font-dm text-[0.875rem] text-kairo-warm-gray">感谢你的留言，我会尽快回复！</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] mb-2 block">姓名</label>
                  <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full bg-kairo-card-gray border border-kairo-border-gray rounded-[0.75rem] px-4 py-3 font-dm text-[1rem] text-white placeholder-kairo-mid-gray focus:border-white focus:outline-none transition-colors" placeholder="你的名字" />
                </div>
                <div>
                  <label className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] mb-2 block">邮箱</label>
                  <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full bg-kairo-card-gray border border-kairo-border-gray rounded-[0.75rem] px-4 py-3 font-dm text-[1rem] text-white placeholder-kairo-mid-gray focus:border-white focus:outline-none transition-colors" placeholder="your@email.com" />
                </div>
              </div>
              <div>
                <label className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] mb-2 block">消息</label>
                <textarea required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} rows={6}
                  className="w-full bg-kairo-card-gray border border-kairo-border-gray rounded-[0.75rem] px-4 py-3 font-dm text-[1rem] text-white placeholder-kairo-mid-gray focus:border-white focus:outline-none transition-colors resize-y" placeholder="想说什么..." style={{ minHeight: '10rem' }} />
              </div>
              <button type="submit" disabled={createContact.isPending}
                className="bg-white text-kairo-black font-prata text-[0.875rem] font-medium px-8 py-3 rounded-[1.25rem] hover:bg-kairo-warm-gray transition-colors disabled:opacity-50">
                {createContact.isPending ? '发送中...' : '发送消息'}
              </button>
            </form>
          )}
        </div>
      </section>
    </Layout>
  );
}
