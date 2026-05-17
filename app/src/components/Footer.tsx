import { Link } from 'react-router';

const footerLinks = {
  blog: [
    { label: '最新', path: '/blog' },
    { label: '归档', path: '/archive' },
  ],
  info: [
    { label: '关于', path: '/about' },
    { label: '联系', path: '/contact' },
  ],
  favorites: [
    { label: '作品', path: '/works' },
    { label: '读书清单', path: '/reading' },
  ],
};

const socialLinks = [
  { label: 'GitHub', href: '#' },
  { label: 'LinkedIn', href: '#' },
  { label: 'Twitter/X', href: '#' },
  { label: 'Email', href: 'mailto:hello@kairo.blog' },
];

export default function Footer() {
  return (
    <footer className="relative z-[1] pt-24 pb-12">
      <div className="container-kairo">
        <div className="mb-16">
          <Link to="/" className="font-prata text-display-xl text-white block hover:text-kairo-warm-gray transition-colors duration-300">
            Kairos.
          </Link>
          <p className="font-dm text-[1rem] text-kairo-mid-gray mt-4 max-w-lg">
            A collection of thoughts, projects, and everything in between.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 mb-12">
          <div>
            <h4 className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray mb-4 tracking-[0.05em]">博客</h4>
            <ul className="space-y-2">
              {footerLinks.blog.map((l) => (
                <li key={l.label}><Link to={l.path} className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray hover:text-white transition-colors tracking-[0.05em]">{l.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray mb-4 tracking-[0.05em]">信息</h4>
            <ul className="space-y-2">
              {footerLinks.info.map((l) => (
                <li key={l.label}><Link to={l.path} className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray hover:text-white transition-colors tracking-[0.05em]">{l.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray mb-4 tracking-[0.05em]">收藏</h4>
            <ul className="space-y-2">
              {footerLinks.favorites.map((l) => (
                <li key={l.label}><Link to={l.path} className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray hover:text-white transition-colors tracking-[0.05em]">{l.label}</Link></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="flex flex-wrap gap-6 mb-12">
          {socialLinks.map((l) => (
            <a key={l.label} href={l.href} target={l.href.startsWith('mailto') ? undefined : '_blank'} rel="noopener noreferrer"
              className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray hover:text-white transition-colors tracking-[0.05em]">{l.label}</a>
          ))}
        </div>
        <div className="pt-8 border-t border-kairo-border-gray">
          <p className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em]">
            &copy; 2025 Kairos. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
