import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { useAuth } from '@/hooks/useAuth';

const navLinks = [
  { path: '/blog', label: '博客', num: '01' },
  { path: '/about', label: '关于', num: '02' },
  { path: '/contact', label: '联系', num: '03' },
  { path: '/archive', label: '归档', num: '04' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 100);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    document.body.style.overflow = '';
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  const isActive = (path: string) => location.pathname === path;

  return (
    <>
      <nav
        className="fixed top-0 left-0 right-0 z-[900] h-[4.5rem] flex items-center transition-all duration-300"
        style={{
          backgroundColor: scrolled ? 'rgba(17,17,17,0.95)' : 'transparent',
          backdropFilter: scrolled ? 'blur(10px)' : 'none',
        }}
      >
        <div className="container-kairo w-full flex items-center justify-between">
          <Link to="/" className="font-prata text-[1.25rem] font-medium text-white tracking-[-0.02em] z-10">
            Kairos.
          </Link>
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link key={link.path} to={link.path}
                className={`font-prata text-[0.875rem] font-medium transition-opacity duration-300 ${isActive(link.path) ? 'opacity-100' : 'opacity-65 hover:opacity-100'}`}>
                <span className="font-mono text-[0.65rem] mr-1.5 opacity-50">{link.num}</span>
                {link.label}
              </Link>
            ))}
            {isAuthenticated ? (
              <div className="flex items-center gap-3 ml-2">
                <Link to="/profile" className="font-prata text-[0.8rem] text-kairo-warm-gray hover:text-white transition-colors">
                  {user?.name}
                </Link>
                {isAdmin && (
                  <Link to="/admin" className="font-mono text-[0.7rem] uppercase bg-kairo-red-accent text-white px-2 py-1 rounded-[0.25rem] tracking-[0.05em]">
                    管理
                  </Link>
                )}
                <button onClick={logout} className="font-mono text-[0.7rem] uppercase text-kairo-mid-gray hover:text-white transition-colors tracking-[0.05em]">
                  退出
                </button>
              </div>
            ) : (
              <Link to="/login" className="font-prata text-[0.875rem] font-medium opacity-65 hover:opacity-100 transition-opacity duration-300">
                登录
              </Link>
            )}
          </div>
          <button className="md:hidden z-10 w-6 h-5 flex flex-col justify-between relative" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
            <span className="block w-5 h-[0.125rem] bg-white transition-transform duration-300 origin-center" style={{ transform: menuOpen ? 'translateY(9px) rotate(-45deg)' : 'translateY(0) rotate(0)' }} />
            <span className="block w-5 h-[0.125rem] bg-white transition-transform duration-300 origin-center" style={{ transform: menuOpen ? 'translateY(-9px) rotate(45deg)' : 'translateY(0) rotate(0)' }} />
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      <div className="fixed inset-0 z-[999] bg-kairo-black flex flex-col items-center justify-center transition-all duration-500 md:hidden"
        style={{ opacity: menuOpen ? 1 : 0, pointerEvents: menuOpen ? 'auto' : 'none' }}>
        <button className="absolute top-6 right-6 w-8 h-8 rounded-full bg-kairo-red-accent flex items-center justify-center" onClick={() => setMenuOpen(false)}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M1 1L13 13M13 1L1 13" stroke="white" strokeWidth="1.5" /></svg>
        </button>
        <div className="flex flex-col items-center gap-6">
          {navLinks.map((link, i) => (
            <Link key={link.path} to={link.path} className="font-prata text-[1.5rem] text-white"
              style={{ opacity: menuOpen ? 1 : 0, transform: menuOpen ? 'translateY(0)' : 'translateY(20px)', transition: `all 0.4s ${i * 0.1}s` }}>
              <span className="font-mono text-[0.75rem] mr-2 opacity-50">{link.num}</span>{link.label}
            </Link>
          ))}
          {isAuthenticated ? (
            <>
              {isAdmin && <Link to="/admin" className="font-prata text-[1.5rem] text-kairo-red-accent">管理后台</Link>}
              <button onClick={logout} className="font-prata text-[1.5rem] text-kairo-mid-gray">退出登录</button>
            </>
          ) : (
            <Link to="/login" className="font-prata text-[1.5rem] text-white">登录 / 注册</Link>
          )}
        </div>
      </div>
    </>
  );
}
