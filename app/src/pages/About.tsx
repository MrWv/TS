import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Layout from '@/components/Layout';

gsap.registerPlugin(ScrollTrigger);

const skills = [
  { category: '后端', items: ['Java', 'Spring Boot', 'MySQL', 'Redis', 'RabbitMQ'] },
  { category: '前端', items: ['React', 'TypeScript', 'Tailwind CSS', 'Vue'] },
  { category: '安全', items: ['渗透测试', '漏洞分析', '安全架构', '代码审计'] },
  { category: '运维', items: ['Docker', 'Kubernetes', 'Linux', 'Nginx'] },
];

const timeline = [
  { year: '2018', title: '开始编程之旅', description: '在大学期间第一次接触编程，从此踏上了技术之路。' },
  { year: '2019', title: '第一份实习', description: '在一家互联网公司担任后端开发实习生，第一次参与真实的项目开发。' },
  { year: '2020', title: '全栈转型', description: '开始系统学习前端技术，从 Vue 到 React，逐渐成为全栈开发者。' },
  { year: '2021', title: '安全领域深耕', description: '转入 Web 安全领域，开始研究渗透测试和安全防御。' },
  { year: '2022', title: '开源贡献', description: '开始为开源项目贡献代码，并维护了几个个人开源项目。' },
  { year: '2023', title: '技术博客创立', description: '创建了个人技术博客，开始系统性地输出技术文章。' },
  { year: '2024', title: '独立产品开发', description: '尝试独立开发产品，从想法到上线，体验了完整的产品周期。' },
  { year: '2025', title: '持续进化', description: '继续探索技术和设计的交叉点，追求更高的技术深度和更广的视野。' },
];

export default function About() {
  const timelineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (timelineRef.current) {
        gsap.fromTo(timelineRef.current.querySelectorAll('.timeline-item'), { x: -30, opacity: 0 }, {
          x: 0, opacity: 1, duration: 0.7, stagger: 0.12, ease: 'power3.out',
          scrollTrigger: { trigger: timelineRef.current, start: 'top 75%' },
        });
      }
    });
    return () => ctx.revert();
  }, []);

  return (
    <Layout>
      <section className="pt-32 pb-16">
        <div className="container-kairo">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
            <div>
              <p className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] mb-4">( 关于 )</p>
              <h1 className="font-prata text-display-xl text-white mb-8">关于我</h1>
              <div className="space-y-4">
                <p className="font-dm text-[1rem] text-kairo-warm-gray leading-[1.7]">我是一名全栈开发者，同时也是 Web 安全工程师。热爱用代码解决问题，用镜头记录生活。</p>
                <p className="font-dm text-[1rem] text-kairo-warm-gray leading-[1.7]">从 Java 后端到 React 前端，从渗透测试到安全架构，我享受在不同技术领域之间穿梭的过程。</p>
                <p className="font-dm text-[1rem] text-kairo-warm-gray leading-[1.7]">这个博客是我数字生活的延伸——技术文章记录专业成长，摄影作品捕捉生活瞬间，读书笔记沉淀思想精华。</p>
              </div>
            </div>
            <div className="rounded-[0.75rem] overflow-hidden bg-kairo-card-gray flex items-center justify-center" style={{ aspectRatio: '3/4' }}>
              <span className="font-prata text-[6rem] text-kairo-border-gray">?</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section-padding border-t border-kairo-border-gray">
        <div className="container-kairo">
          <p className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] mb-4">( 技能栈 )</p>
          <h2 className="font-prata text-h2-large text-white mb-12">技术能力</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {skills.map((group) => (
              <div key={group.category}>
                <h3 className="font-prata text-h4 text-white mb-4">{group.category}</h3>
                <ul className="space-y-2">
                  {group.items.map((item) => <li key={item} className="font-dm text-[0.875rem] text-kairo-warm-gray">{item}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding border-t border-kairo-border-gray" ref={timelineRef}>
        <div className="container-kairo">
          <p className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] mb-4">( 经历 )</p>
          <h2 className="font-prata text-h2-large text-white mb-12">时间轴</h2>
          <div>
            {timeline.map((item) => (
              <div key={item.year} className="timeline-item flex gap-6 md:gap-12 py-8 border-t border-kairo-border-gray group">
                <div className="flex-shrink-0 w-20 md:w-28">
                  <span className="font-cormorant italic text-[1.5rem] md:text-[2rem] text-kairo-warm-gray group-hover:text-white transition-colors duration-300">{item.year}</span>
                </div>
                <div className="flex-1">
                  <h3 className="font-prata text-h4 text-white mb-2 group-hover:text-kairo-warm-gray transition-colors duration-300">{item.title}</h3>
                  <p className="font-dm text-[0.875rem] text-kairo-warm-gray leading-[1.6]">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
}
