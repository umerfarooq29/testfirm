import { useState, useEffect, useRef } from 'react';
import founderImg from './assets/founder.jpg';

/* ------------------------------------------------------------------ */
/*  Particle Canvas — soft navy dots with champagne-gold connections    */
/* ------------------------------------------------------------------ */
function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let particles: { x: number; y: number; vx: number; vy: number; size: number; alpha: number }[] = [];

    const initParticles = () => {
      particles = [];
      const count = Math.min(90, Math.floor((canvas.width * canvas.height) / 18000));
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.45,
          vy: (Math.random() - 0.5) * 0.45,
          size: Math.random() * 2.2 + 0.6,
          alpha: Math.random() * 0.25 + 0.08,
        });
      }
    };

    const resize = () => {
      const parent = canvas.parentElement;
      canvas.width = parent ? parent.offsetWidth : window.innerWidth;
      canvas.height = parent ? parent.offsetHeight : window.innerHeight;
      initParticles();
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(10, 31, 68, ${p.alpha})`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const dx = p.x - particles[j].x;
          const dy = p.y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(176, 141, 61, ${0.16 * (1 - dist / 130)})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }
      animId = requestAnimationFrame(animate);
    };

    resize();
    window.addEventListener('resize', resize);
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 z-0 h-full w-full" />;
}

/* ------------------------------------------------------------------ */
/*  Reveal on scroll                                                    */
/* ------------------------------------------------------------------ */
function Reveal({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShow(true);
          io.unobserve(e.target);
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-[900ms] ease-out ${
        show ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
      } ${className}`}
    >
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Animated counter                                                    */
/* ------------------------------------------------------------------ */
function StatCounter({
  end,
  suffix,
  label,
  inView,
}: {
  end: number;
  suffix: string;
  label: string;
  inView: boolean;
}) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let frame = 0;
    const total = 100;
    const timer = setInterval(() => {
      frame++;
      const progress = 1 - Math.pow(1 - frame / total, 3);
      setCount(Math.round(end * progress));
      if (frame >= total) clearInterval(timer);
    }, 16);
    return () => clearInterval(timer);
  }, [end, inView]);

  return (
    <div className="group text-center">
      <div className="font-['Orbitron'] text-4xl font-bold tracking-tight text-[#0A1F44] md:text-5xl">
        {count}
        <span className="bg-gradient-to-r from-[#B08D3D] to-[#D9BC72] bg-clip-text text-transparent">{suffix}</span>
      </div>
      <div className="mx-auto mt-3 h-px w-10 bg-gradient-to-r from-transparent via-[#C9A227] to-transparent transition-all duration-500 group-hover:w-20" />
      <div className="mt-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[#6B7280]">{label}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Tilt wrapper                                                        */
/* ------------------------------------------------------------------ */
function TiltCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  const onMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el || window.innerWidth < 1024) return;
    const r = el.getBoundingClientRect();
    const rx = (e.clientY - r.top - r.height / 2) / 22;
    const ry = (r.width / 2 - (e.clientX - r.left)) / 22;
    el.style.transform = `perspective(1100px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px)`;
  };

  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = 'perspective(1100px) rotateX(0) rotateY(0) translateY(0)';
  };

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={`h-full transition-transform duration-300 ease-out ${className}`}
    >
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Section heading                                                     */
/* ------------------------------------------------------------------ */
function SectionTag({ icon, text }: { icon: string; text: string }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-[#E6E0D4] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#8A6D26] shadow-[0_2px_12px_-4px_rgba(10,31,68,0.12)]">
      <i className={`fas ${icon} text-[#C9A227]`} />
      {text}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  App                                                                 */
/* ------------------------------------------------------------------ */
export default function App() {
  const [mobileMenu, setMobileMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [statsInView, setStatsInView] = useState(false);
  const [sent, setSent] = useState(false);
  const statsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setStatsInView(true), { threshold: 0.3 });
    if (statsRef.current) io.observe(statsRef.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
      const ids = ['home', 'about', 'services', 'process', 'portfolio', 'contact'];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el) {
          const r = el.getBoundingClientRect();
          if (r.top <= 160 && r.bottom >= 160) {
            setActiveSection(id);
            break;
          }
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const move = (e: MouseEvent) => {
      const glow = document.getElementById('cursor-glow');
      if (glow) {
        glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      }
    };
    window.addEventListener('mousemove', move);
    return () => window.removeEventListener('mousemove', move);
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    setMobileMenu(false);
  };

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'services', label: 'Services' },
    { id: 'process', label: 'Process' },
    { id: 'portfolio', label: 'Work' },
    { id: 'contact', label: 'Contact' },
  ];

  const services = [
    {
      icon: 'fa-brain',
      title: 'AI Solutions Expert',
      desc: 'Harness artificial intelligence to automate, predict and scale. Custom ML models, LLM integrations, intelligent chatbots and analytics engineered around your workflow.',
      tone: 'from-[#4F46E5] to-[#7C3AED]',
      soft: 'bg-[#EEF0FF]',
      features: ['Machine Learning', 'LLM / ChatGPT', 'Predictive Analytics', 'Computer Vision'],
    },
    {
      icon: 'fa-bullhorn',
      title: 'Digital Marketing',
      desc: 'Data-driven campaigns that convert. SEO, paid media, social strategy and lifecycle marketing built on measurable ROI — not guesswork.',
      tone: 'from-[#0EA5E9] to-[#0369A1]',
      soft: 'bg-[#E8F6FE]',
      features: ['SEO & SEM', 'Paid Social', 'Email Funnels', 'Analytics'],
    },
    {
      icon: 'fa-palette',
      title: 'Graphic Designing',
      desc: 'Identity that commands attention. Logos, brand systems, packaging, social creatives and motion graphics crafted with obsessive detail.',
      tone: 'from-[#C9A227] to-[#E0B94A]',
      soft: 'bg-[#FBF6E8]',
      features: ['Brand Identity', 'UI / UX Design', 'Motion Graphics', 'Print & Digital'],
    },
    {
      icon: 'fa-code',
      title: 'Web & App Development',
      desc: 'Fast, scalable and beautiful. From marketing sites and storefronts to complex dashboards and native mobile apps — engineered to perform.',
      tone: 'from-[#059669] to-[#047857]',
      soft: 'bg-[#E7F7F1]',
      features: ['React & Next.js', 'Mobile Apps', 'E-Commerce', 'API & Backend'],
    },
  ];

  const process = [
    { n: '01', icon: 'fa-comments', t: 'Discover', d: 'We listen first — goals, audience, competitors and the metric that actually matters.' },
    { n: '02', icon: 'fa-pen-ruler', t: 'Design', d: 'Wireframes to polished UI. Every pixel serves clarity, trust and conversion.' },
    { n: '03', icon: 'fa-rocket', t: 'Build', d: 'Clean, scalable code shipped in agile sprints with weekly demos and full transparency.' },
    { n: '04', icon: 'fa-chart-line', t: 'Grow', d: 'Launch is the start. We measure, iterate and optimise for compounding results.' },
  ];

  const portfolio = [
    { title: 'Luxe Commerce Platform', cat: 'Web Development', icon: 'fa-bag-shopping', tone: 'from-[#059669] to-[#047857]' },
    { title: 'Neural Support Assistant', cat: 'AI Solutions', icon: 'fa-robot', tone: 'from-[#4F46E5] to-[#7C3AED]' },
    { title: 'Heritage Brand System', cat: 'Graphic Design', icon: 'fa-swatchbook', tone: 'from-[#C9A227] to-[#E0B94A]' },
    { title: 'Growth Intelligence Suite', cat: 'Digital Marketing', icon: 'fa-chart-pie', tone: 'from-[#0EA5E9] to-[#0369A1]' },
    { title: 'FinEdge Mobile Banking', cat: 'App Development', icon: 'fa-mobile-screen', tone: 'from-[#0A1F44] to-[#1E3A8A]' },
    { title: 'Velocity Ad Campaign', cat: 'Digital Marketing', icon: 'fa-bullseye', tone: 'from-[#E11D48] to-[#9F1239]' },
  ];

  const testimonials = [
    {
      q: 'Signals rebuilt our platform and our conversion rate climbed 68% in one quarter. Umer’s team communicates like partners, not vendors.',
      n: 'Ayesha Rahman',
      r: 'Founder, Nova Retail',
    },
    {
      q: 'The AI assistant they deployed handles 70% of our support tickets. Genuinely the best technical investment we made this year.',
      n: 'Daniel Okoye',
      r: 'COO, Brightline SaaS',
    },
    {
      q: 'Beautiful brand work paired with real strategy. They understood our market better than agencies charging three times more.',
      n: 'Hassan Malik',
      r: 'Director, Meridian Group',
    },
  ];

  return (
    <div className="min-h-screen bg-[#FBFAF8] font-['Poppins'] text-[#0A1F44] antialiased">
      {/* Cursor glow */}
      <div className="pointer-events-none fixed inset-0 z-[60] hidden overflow-hidden md:block">
        <div
          id="cursor-glow"
          className="absolute -ml-40 -mt-40 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(201,162,39,0.16),transparent_65%)] blur-2xl transition-transform duration-200 ease-out"
        />
      </div>

      {/* ============================== NAV ============================== */}
      <nav
        className={`fixed top-0 z-50 w-full transition-all duration-500 ${
          scrolled
            ? 'border-b border-[#EAE5DA] bg-white/85 shadow-[0_6px_30px_-18px_rgba(10,31,68,0.35)] backdrop-blur-xl'
            : 'border-b border-transparent bg-transparent'
        }`}
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="flex h-[70px] items-center justify-between lg:h-20">
            {/* Logo */}
            <button onClick={() => scrollTo('home')} className="group flex items-center gap-3">
              <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#0A1F44] to-[#1E3A8A] shadow-[0_8px_24px_-10px_rgba(10,31,68,0.7)] transition-transform duration-300 group-hover:scale-105">
                <i className="fas fa-signal text-sm text-[#E3C77B]" />
                <span className="absolute -inset-px rounded-xl ring-1 ring-inset ring-white/20" />
              </div>
              <span className="text-left leading-none">
                <span className="block font-['Orbitron'] text-[15px] font-bold tracking-[0.12em] text-[#0A1F44]">
                  SIGNALS
                </span>
                <span className="mt-1 block text-[9px] font-semibold tracking-[0.34em] text-[#B08D3D]">
                  DIGITAL SOLUTION
                </span>
              </span>
            </button>

            {/* Desktop links */}
            <div className="hidden items-center gap-1 rounded-full border border-[#EDE8DE] bg-white/70 p-1.5 shadow-[0_4px_20px_-12px_rgba(10,31,68,0.3)] backdrop-blur lg:flex">
              {navLinks.map((l) => (
                <button
                  key={l.id}
                  onClick={() => scrollTo(l.id)}
                  className={`rounded-full px-4 py-2 text-[13px] font-medium transition-all duration-300 ${
                    activeSection === l.id
                      ? 'bg-[#0A1F44] text-white shadow-[0_6px_18px_-8px_rgba(10,31,68,0.8)]'
                      : 'text-[#4B5563] hover:bg-[#F5F2EA] hover:text-[#0A1F44]'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>

            {/* CTA */}
            <button
              onClick={() => scrollTo('contact')}
              className="group hidden items-center gap-2 rounded-full bg-gradient-to-r from-[#C9A227] to-[#E0B94A] px-6 py-3 text-[13px] font-bold tracking-wide text-[#0A1F44] shadow-[0_10px_28px_-12px_rgba(201,162,39,0.9)] transition-all duration-300 hover:shadow-[0_14px_34px_-10px_rgba(201,162,39,1)] lg:inline-flex"
            >
              Get a Quote
              <i className="fas fa-arrow-right text-[11px] transition-transform duration-300 group-hover:translate-x-1" />
            </button>

            {/* Mobile toggle */}
            <button
              onClick={() => setMobileMenu(!mobileMenu)}
              aria-label="Menu"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#EAE5DA] bg-white text-[#0A1F44] shadow-sm lg:hidden"
            >
              <i className={`fas ${mobileMenu ? 'fa-xmark' : 'fa-bars'}`} />
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        <div
          className={`overflow-hidden border-t border-[#EAE5DA] bg-white/95 backdrop-blur-xl transition-all duration-500 lg:hidden ${
            mobileMenu ? 'max-h-[420px]' : 'max-h-0 border-transparent'
          }`}
        >
          <div className="space-y-1 px-5 py-4">
            {navLinks.map((l) => (
              <button
                key={l.id}
                onClick={() => scrollTo(l.id)}
                className={`block w-full rounded-xl px-4 py-3 text-left text-sm font-medium transition-colors ${
                  activeSection === l.id ? 'bg-[#F5F2EA] text-[#0A1F44]' : 'text-[#4B5563] hover:bg-[#F8F6F1]'
                }`}
              >
                {l.label}
              </button>
            ))}
            <button
              onClick={() => scrollTo('contact')}
              className="mt-2 w-full rounded-xl bg-gradient-to-r from-[#C9A227] to-[#E0B94A] px-4 py-3.5 text-sm font-bold text-[#0A1F44]"
            >
              Get a Quote <i className="fas fa-arrow-right ml-1 text-xs" />
            </button>
          </div>
        </div>
      </nav>

      {/* ============================== HERO ============================== */}
      <section id="home" className="relative flex min-h-screen items-center overflow-hidden pt-24 pb-16">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#FFFFFF_0%,#FBFAF8_45%,#F6F3EC_100%)]" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:linear-gradient(rgba(10,31,68,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(10,31,68,0.05)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
        <ParticleCanvas />
        <div className="pointer-events-none absolute -left-32 top-24 h-[420px] w-[420px] rounded-full bg-[#C9A227]/10 blur-[110px]" />
        <div className="pointer-events-none absolute -right-24 bottom-0 h-[460px] w-[460px] rounded-full bg-[#1E3A8A]/10 blur-[120px]" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
            {/* Copy */}
            <div className="space-y-8">
              <Reveal>
                <div className="inline-flex items-center gap-2.5 rounded-full border border-[#EAE3D4] bg-white px-4 py-2 text-xs font-semibold tracking-wide text-[#0A1F44] shadow-[0_4px_18px_-10px_rgba(10,31,68,0.4)]">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#059669] opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#059669]" />
                  </span>
                  Available for new projects · 2026
                </div>
              </Reveal>

              <Reveal delay={100}>
                <h1 className="text-[2.6rem] font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-[4.4rem]">
                  <span className="block text-[#0A1F44]">Signals that</span>
                  <span className="block bg-gradient-to-r from-[#9A7B1E] via-[#D9B84F] to-[#8A6D26] bg-clip-text font-['Orbitron'] text-transparent">
                    move markets.
                  </span>
                </h1>
              </Reveal>

              <Reveal delay={200}>
                <p className="max-w-xl text-[17px] leading-relaxed text-[#5A6473]">
                  <span className="font-semibold text-[#0A1F44]">Signals Digital Solution</span> is a premium studio
                  building AI-powered products, high-performance websites, precision marketing and brand identities
                  that make ambitious companies impossible to ignore.
                </p>
              </Reveal>

              <Reveal delay={300}>
                <div className="flex flex-wrap items-center gap-4">
                  <button
                    onClick={() => scrollTo('services')}
                    className="group inline-flex items-center gap-3 rounded-full bg-[#0A1F44] px-8 py-4 text-[15px] font-semibold text-white shadow-[0_18px_40px_-18px_rgba(10,31,68,0.9)] transition-all duration-300 hover:bg-[#0d2a5c] hover:shadow-[0_22px_48px_-16px_rgba(10,31,68,0.95)]"
                  >
                    Explore Services
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#C9A227] text-[#0A1F44] transition-transform duration-300 group-hover:translate-x-1">
                      <i className="fas fa-arrow-right text-[11px]" />
                    </span>
                  </button>
                  <button
                    onClick={() => scrollTo('about')}
                    className="inline-flex items-center gap-2.5 rounded-full border border-[#DFD8C8] bg-white px-7 py-4 text-[15px] font-semibold text-[#0A1F44] shadow-[0_8px_24px_-16px_rgba(10,31,68,0.5)] transition-all duration-300 hover:border-[#C9A227] hover:bg-[#FDFBF6]"
                  >
                    <i className="fas fa-circle-play text-[#C9A227]" />
                    Meet the Founder
                  </button>
                </div>
              </Reveal>

              <Reveal delay={400}>
                <div className="flex flex-wrap items-center gap-6 border-t border-[#EBE6DB] pt-7">
                  <div className="flex -space-x-3">
                    {['A', 'M', 'S', 'K'].map((c, i) => (
                      <div
                        key={i}
                        className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-[#0A1F44] to-[#2A4C8F] text-xs font-bold text-white shadow-sm"
                      >
                        {c}
                      </div>
                    ))}
                    <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-[#C9A227] text-[10px] font-bold text-[#0A1F44] shadow-sm">
                      50+
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-[#C9A227]">★★★★★</div>
                    <div className="text-xs font-medium text-[#6B7280]">Trusted by 50+ brands worldwide</div>
                  </div>
                </div>
              </Reveal>
            </div>

            {/* Visual card */}
            <Reveal delay={250} className="hidden justify-center lg:flex">
              <div className="relative">
                <div className="animate-float relative w-[360px] rounded-[28px] border border-[#EFE9DC] bg-white/80 p-7 shadow-[0_40px_90px_-40px_rgba(10,31,68,0.45)] backdrop-blur-xl">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#0A1F44] to-[#1E3A8A]">
                        <i className="fas fa-signal text-[#E3C77B]" />
                      </div>
                      <div>
                        <div className="font-['Orbitron'] text-[11px] font-bold tracking-[0.16em] text-[#0A1F44]">
                          SIGNALS
                        </div>
                        <div className="text-[9px] tracking-[0.2em] text-[#B08D3D]">DIGITAL SOLUTION</div>
                      </div>
                    </div>
                    <span className="rounded-full bg-[#E7F7F1] px-2.5 py-1 text-[10px] font-bold text-[#047857]">
                      LIVE
                    </span>
                  </div>

                  <div className="mt-7 space-y-3">
                    {[
                      { l: 'AI Solutions', v: 96, c: 'from-[#4F46E5] to-[#7C3AED]' },
                      { l: 'Digital Marketing', v: 91, c: 'from-[#0EA5E9] to-[#0369A1]' },
                      { l: 'Graphic Design', v: 94, c: 'from-[#C9A227] to-[#E0B94A]' },
                      { l: 'Web & App Dev', v: 98, c: 'from-[#059669] to-[#047857]' },
                    ].map((s, i) => (
                      <div key={i}>
                        <div className="mb-1.5 flex items-center justify-between text-[11px]">
                          <span className="font-medium text-[#374151]">{s.l}</span>
                          <span className="font-semibold text-[#0A1F44]">{s.v}%</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F0EDE5]">
                          <div
                            className={`h-full rounded-full bg-gradient-to-r ${s.c} animate-grow`}
                            style={{ width: `${s.v}%`, animationDelay: `${i * 150}ms` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-7 rounded-2xl border border-[#F0EBE0] bg-[#FBF9F4] p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-[11px] font-medium text-[#6B7280]">Monthly Delivery</span>
                      <span className="text-[11px] font-bold text-[#047857]">+24%</span>
                    </div>
                    <div className="flex h-16 items-end gap-1.5">
                      {[42, 58, 36, 72, 54, 88, 66, 96].map((h, i) => (
                        <div
                          key={i}
                          className="flex-1 rounded-t bg-gradient-to-t from-[#0A1F44] to-[#4C6DB5] opacity-90"
                          style={{ height: `${h}%` }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* floating chips */}
                <div
                  className="animate-float absolute -left-10 top-16 rounded-2xl border border-[#EFE9DC] bg-white px-4 py-3 shadow-[0_20px_40px_-24px_rgba(10,31,68,0.5)]"
                  style={{ animationDelay: '1.2s' }}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF0FF] text-[#4F46E5]">
                      <i className="fas fa-brain text-xs" />
                    </span>
                    <div>
                      <div className="text-[11px] font-bold text-[#0A1F44]">AI Powered</div>
                      <div className="text-[9px] text-[#6B7280]">Automation ready</div>
                    </div>
                  </div>
                </div>

                <div
                  className="animate-float absolute -right-8 bottom-16 rounded-2xl border border-[#EFE9DC] bg-white px-4 py-3 shadow-[0_20px_40px_-24px_rgba(10,31,68,0.5)]"
                  style={{ animationDelay: '2.2s' }}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FBF6E8] text-[#B08D3D]">
                      <i className="fas fa-award text-xs" />
                    </span>
                    <div>
                      <div className="text-[11px] font-bold text-[#0A1F44]">99% Success</div>
                      <div className="text-[9px] text-[#6B7280]">Client rated</div>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        <button
          onClick={() => scrollTo('about')}
          className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2"
          aria-label="Scroll"
        >
          <div className="flex h-10 w-6 items-start justify-center rounded-full border-2 border-[#0A1F44]/20 p-1">
            <div className="animate-scrollDot h-2 w-1.5 rounded-full bg-[#C9A227]" />
          </div>
        </button>
      </section>

      {/* ============================== STATS ============================== */}
      <section ref={statsRef} className="relative border-y border-[#EEE9DE] bg-white py-14">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-10 md:grid-cols-4">
            <StatCounter end={50} suffix="+" label="Projects Delivered" inView={statsInView} />
            <StatCounter end={99} suffix="%" label="Success Rate" inView={statsInView} />
            <StatCounter end={5} suffix="+" label="Years Experience" inView={statsInView} />
            <StatCounter end={40} suffix="+" label="Happy Clients" inView={statsInView} />
          </div>
        </div>
      </section>

      {/* ============================== ABOUT ============================== */}
      <section id="about" className="relative overflow-hidden py-24 lg:py-32">
        <div className="pointer-events-none absolute right-0 top-1/4 h-[400px] w-[400px] rounded-full bg-[#C9A227]/8 blur-[120px]" />

        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="grid items-center gap-16 lg:grid-cols-2">
            {/* Portrait */}
            <Reveal>
              <div className="relative mx-auto w-full max-w-[420px]">
                <div className="absolute -left-5 -top-5 h-28 w-28 rounded-tl-[28px] border-l-2 border-t-2 border-[#C9A227]/50" />
                <div className="absolute -bottom-5 -right-5 h-28 w-28 rounded-br-[28px] border-b-2 border-r-2 border-[#0A1F44]/25" />

                <div className="relative overflow-hidden rounded-[24px] bg-white p-2.5 shadow-[0_40px_90px_-45px_rgba(10,31,68,0.6)]">
                  <div className="relative overflow-hidden rounded-[18px]">
                    <img
                      src={founderImg}
                      alt="Umer Farooq Popalzai — CEO & Founder of Signals Digital Solution"
                      className="aspect-[4/5] w-full object-cover object-top transition-transform duration-700 hover:scale-[1.04]"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0A1F44] via-[#0A1F44]/75 to-transparent p-6 pt-16">
                      <div className="text-lg font-bold text-white">Umer Farooq Popalzai</div>
                      <div className="mt-0.5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E3C77B]">
                        <span className="h-px w-6 bg-[#C9A227]" />
                        CEO &amp; Founder
                      </div>
                    </div>
                  </div>
                </div>

                <div className="animate-float absolute -bottom-8 -left-6 rounded-2xl border border-[#EFE9DC] bg-white px-5 py-4 shadow-[0_24px_50px_-28px_rgba(10,31,68,0.6)]">
                  <div className="font-['Orbitron'] text-2xl font-bold text-[#0A1F44]">5+</div>
                  <div className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#6B7280]">
                    Years Experience
                  </div>
                </div>
              </div>
            </Reveal>

            {/* Copy */}
            <Reveal delay={150}>
              <div className="space-y-6">
                <SectionTag icon="fa-user-tie" text="About the Founder" />

                <h2 className="text-4xl font-bold leading-tight tracking-tight sm:text-[2.9rem]">
                  Led by{' '}
                  <span className="bg-gradient-to-r from-[#9A7B1E] via-[#D9B84F] to-[#8A6D26] bg-clip-text text-transparent">
                    Umer Farooq
                  </span>
                </h2>

                <p className="leading-relaxed text-[#5A6473]">
                  A <span className="font-semibold text-[#0A1F44]">Full Stack Developer</span> and digital solutions
                  strategist with 5+ years building responsive, mobile-first experiences. Deeply proficient in HTML,
                  CSS, JavaScript, Bootstrap, PHP and MySQL — with modern expertise across React, Node.js and AI
                  integration.
                </p>

                <p className="leading-relaxed text-[#5A6473]">
                  As founder of <span className="font-semibold text-[#0A1F44]">Signals Digital Solution</span>, Umer has
                  shipped 50+ projects at a 99% success rate, pairing engineering rigour with design taste to build
                  scalable products that businesses actually grow on.
                </p>

                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    { i: 'fa-layer-group', l: 'Full Stack Development', v: 'Expert Level' },
                    { i: 'fa-microchip', l: 'AI Integration', v: 'Advanced' },
                    { i: 'fa-users', l: 'Team Leadership', v: '5+ Years' },
                    { i: 'fa-heart', l: 'Client Satisfaction', v: '99% Rated' },
                  ].map((it, i) => (
                    <div
                      key={i}
                      className="group flex items-center gap-3 rounded-2xl border border-[#EEE9DE] bg-white p-4 shadow-[0_6px_20px_-16px_rgba(10,31,68,0.5)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#E0D3AE] hover:shadow-[0_14px_30px_-18px_rgba(10,31,68,0.5)]"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F7F3E9] text-[#B08D3D] transition-colors group-hover:bg-[#C9A227] group-hover:text-white">
                        <i className={`fas ${it.i} text-sm`} />
                      </span>
                      <div>
                        <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8A94A6]">
                          {it.l}
                        </div>
                        <div className="text-sm font-semibold text-[#0A1F44]">{it.v}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <a
                    href="https://umerfarooq29.github.io/Resume2.0/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2.5 rounded-full bg-[#0A1F44] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_16px_34px_-18px_rgba(10,31,68,0.9)] transition-all hover:bg-[#0d2a5c]"
                  >
                    <i className="fas fa-file-lines text-[#C9A227]" />
                    View Full Resume
                    <i className="fas fa-arrow-up-right-from-square text-[10px] opacity-70 transition-transform group-hover:translate-x-0.5" />
                  </a>
                  <button
                    onClick={() => scrollTo('contact')}
                    className="inline-flex items-center gap-2 rounded-full border border-[#DFD8C8] bg-white px-6 py-3.5 text-sm font-semibold text-[#0A1F44] transition-all hover:border-[#C9A227] hover:bg-[#FDFBF6]"
                  >
                    <i className="fas fa-paper-plane text-[#C9A227]" />
                    Work With Us
                  </button>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ============================== SERVICES ============================== */}
      <section id="services" className="relative overflow-hidden border-y border-[#EEE9DE] bg-white py-24 lg:py-32">
        <div className="pointer-events-none absolute left-1/2 top-0 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-[#1E3A8A]/5 blur-[130px]" />

        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <Reveal>
            <div className="mx-auto mb-16 max-w-2xl space-y-5 text-center">
              <SectionTag icon="fa-layer-group" text="What We Do" />
              <h2 className="text-4xl font-bold leading-tight tracking-tight sm:text-[2.9rem]">
                Premium{' '}
                <span className="bg-gradient-to-r from-[#9A7B1E] via-[#D9B84F] to-[#8A6D26] bg-clip-text text-transparent">
                  Services
                </span>
              </h2>
              <p className="text-[17px] leading-relaxed text-[#5A6473]">
                Four disciplines, one standard — work that looks exceptional and performs even better.
              </p>
            </div>
          </Reveal>

          <div className="grid gap-6 md:grid-cols-2">
            {services.map((s, i) => (
              <Reveal key={i} delay={i * 100}>
                <TiltCard>
                  <div className="group relative h-full overflow-hidden rounded-[26px] border border-[#EEE9DE] bg-white p-8 shadow-[0_10px_40px_-28px_rgba(10,31,68,0.45)] transition-all duration-500 hover:border-[#E2D8BE] hover:shadow-[0_30px_60px_-30px_rgba(10,31,68,0.4)]">
                    <div
                      className={`pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gradient-to-br ${s.tone} opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-15`}
                    />

                    <div className="relative z-10 flex items-start justify-between">
                      <div
                        className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${s.tone} shadow-[0_16px_32px_-16px_rgba(10,31,68,0.6)] transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-105`}
                      >
                        <i className={`fas ${s.icon} text-xl text-white`} />
                      </div>
                      <span className="font-['Orbitron'] text-4xl font-bold text-[#F1EDE3] transition-colors duration-500 group-hover:text-[#F7EFD8]">
                        0{i + 1}
                      </span>
                    </div>

                    <h3 className="relative z-10 mt-6 text-[22px] font-bold tracking-tight text-[#0A1F44]">
                      {s.title}
                    </h3>
                    <p className="relative z-10 mt-3 text-[15px] leading-relaxed text-[#5A6473]">{s.desc}</p>

                    <div className="relative z-10 mt-6 flex flex-wrap gap-2">
                      {s.features.map((f, j) => (
                        <span
                          key={j}
                          className={`rounded-full ${s.soft} px-3.5 py-1.5 text-[11px] font-semibold text-[#3B4657]`}
                        >
                          {f}
                        </span>
                      ))}
                    </div>

                    <button
                      onClick={() => scrollTo('contact')}
                      className="relative z-10 mt-7 inline-flex items-center gap-2 text-sm font-semibold text-[#0A1F44] transition-colors hover:text-[#B08D3D]"
                    >
                      Start a project
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F5F2EA] transition-all duration-300 group-hover:bg-[#C9A227] group-hover:text-white">
                        <i className="fas fa-arrow-right text-[10px]" />
                      </span>
                    </button>
                  </div>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============================== PROCESS ============================== */}
      <section id="process" className="relative py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <Reveal>
            <div className="mx-auto mb-16 max-w-2xl space-y-5 text-center">
              <SectionTag icon="fa-route" text="How We Work" />
              <h2 className="text-4xl font-bold leading-tight tracking-tight sm:text-[2.9rem]">
                A Proven{' '}
                <span className="bg-gradient-to-r from-[#9A7B1E] via-[#D9B84F] to-[#8A6D26] bg-clip-text text-transparent">
                  Process
                </span>
              </h2>
              <p className="text-[17px] leading-relaxed text-[#5A6473]">
                Transparent, collaborative and relentlessly focused on outcomes.
              </p>
            </div>
          </Reveal>

          <div className="relative grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div className="pointer-events-none absolute left-0 right-0 top-[70px] hidden h-px bg-gradient-to-r from-transparent via-[#E0D3AE] to-transparent lg:block" />
            {process.map((p, i) => (
              <Reveal key={i} delay={i * 120}>
                <div className="group relative h-full rounded-[24px] border border-[#EEE9DE] bg-white p-7 text-center shadow-[0_10px_36px_-28px_rgba(10,31,68,0.5)] transition-all duration-500 hover:-translate-y-2 hover:border-[#E0D3AE] hover:shadow-[0_28px_56px_-30px_rgba(10,31,68,0.45)]">
                  <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#EFE9DC] bg-[#FBF9F4] text-[#0A1F44] transition-all duration-500 group-hover:border-transparent group-hover:bg-gradient-to-br group-hover:from-[#0A1F44] group-hover:to-[#1E3A8A] group-hover:text-[#E3C77B]">
                    <i className={`fas ${p.icon} text-lg`} />
                    <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#C9A227] font-['Orbitron'] text-[10px] font-bold text-[#0A1F44]">
                      {p.n}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-[#0A1F44]">{p.t}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#5A6473]">{p.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============================== PORTFOLIO ============================== */}
      <section id="portfolio" className="relative border-y border-[#EEE9DE] bg-white py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <Reveal>
            <div className="mb-14 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-xl space-y-5">
                <SectionTag icon="fa-briefcase" text="Selected Work" />
                <h2 className="text-4xl font-bold leading-tight tracking-tight sm:text-[2.9rem]">
                  Featured{' '}
                  <span className="bg-gradient-to-r from-[#9A7B1E] via-[#D9B84F] to-[#8A6D26] bg-clip-text text-transparent">
                    Portfolio
                  </span>
                </h2>
              </div>
              <p className="max-w-sm text-[15px] leading-relaxed text-[#5A6473]">
                A snapshot of products, brands and campaigns we've shipped across industries.
              </p>
            </div>
          </Reveal>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {portfolio.map((p, i) => (
              <Reveal key={i} delay={(i % 3) * 100}>
                <div className="group relative h-full cursor-pointer overflow-hidden rounded-[24px] border border-[#EEE9DE] bg-[#FBFAF8] p-7 transition-all duration-500 hover:-translate-y-2 hover:border-transparent hover:bg-white hover:shadow-[0_30px_60px_-30px_rgba(10,31,68,0.4)]">
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${p.tone} shadow-[0_14px_28px_-14px_rgba(10,31,68,0.6)] transition-transform duration-500 group-hover:scale-110`}
                  >
                    <i className={`fas ${p.icon} text-lg text-white`} />
                  </div>

                  <h3 className="mt-6 text-[17px] font-bold text-[#0A1F44]">{p.title}</h3>
                  <p className="mt-1.5 text-[13px] font-medium text-[#B08D3D]">{p.cat}</p>

                  <div className="mt-6 flex items-center gap-2 text-[13px] font-semibold text-[#8A94A6] transition-colors group-hover:text-[#0A1F44]">
                    View case study
                    <i className="fas fa-arrow-right text-[10px] transition-transform duration-300 group-hover:translate-x-1" />
                  </div>

                  <div
                    className={`absolute bottom-0 left-0 h-1 w-0 bg-gradient-to-r ${p.tone} transition-all duration-500 group-hover:w-full`}
                  />
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============================== TESTIMONIALS ============================== */}
      <section className="relative py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <Reveal>
            <div className="mx-auto mb-14 max-w-2xl space-y-5 text-center">
              <SectionTag icon="fa-quote-left" text="Client Voices" />
              <h2 className="text-4xl font-bold leading-tight tracking-tight sm:text-[2.9rem]">
                Words That{' '}
                <span className="bg-gradient-to-r from-[#9A7B1E] via-[#D9B84F] to-[#8A6D26] bg-clip-text text-transparent">
                  Matter
                </span>
              </h2>
            </div>
          </Reveal>

          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((t, i) => (
              <Reveal key={i} delay={i * 120}>
                <div className="relative h-full rounded-[24px] border border-[#EEE9DE] bg-white p-8 shadow-[0_10px_36px_-28px_rgba(10,31,68,0.5)] transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_28px_56px_-30px_rgba(10,31,68,0.4)]">
                  <i className="fas fa-quote-left text-2xl text-[#EFE6CC]" />
                  <p className="mt-4 text-[15px] leading-relaxed text-[#4B5563]">{t.q}</p>
                  <div className="mt-6 flex items-center gap-3 border-t border-[#F1ECE1] pt-5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#0A1F44] to-[#2A4C8F] text-sm font-bold text-white">
                      {t.n.charAt(0)}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-[#0A1F44]">{t.n}</div>
                      <div className="text-xs text-[#8A94A6]">{t.r}</div>
                    </div>
                    <div className="ml-auto text-xs text-[#C9A227]">★★★★★</div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============================== CTA ============================== */}
      <section className="relative pb-8">
        <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
          <Reveal>
            <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#0A1F44] via-[#102A55] to-[#1E3A8A] px-8 py-16 text-center shadow-[0_50px_100px_-50px_rgba(10,31,68,0.9)] md:px-16">
              <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#C9A227]/25 blur-[90px]" />
              <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-[#4F46E5]/25 blur-[90px]" />
              <div className="pointer-events-none absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(255,255,255,0.07)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.07)_1px,transparent_1px)] [background-size:48px_48px]" />

              <div className="relative z-10 space-y-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E3C77B] backdrop-blur">
                  <i className="fas fa-wand-magic-sparkles" /> Let's Build Something
                </div>
                <h2 className="text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
                  Ready to send the right{' '}
                  <span className="bg-gradient-to-r from-[#E3C77B] to-[#C9A227] bg-clip-text text-transparent">
                    signal?
                  </span>
                </h2>
                <p className="mx-auto max-w-2xl text-[17px] leading-relaxed text-white/70">
                  Book a free 30-minute consultation. We'll map your goals, scope the work and show you exactly what's
                  possible — no obligations.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                  <button
                    onClick={() => scrollTo('contact')}
                    className="group inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-[#C9A227] to-[#E0B94A] px-8 py-4 text-[15px] font-bold text-[#0A1F44] shadow-[0_18px_40px_-16px_rgba(201,162,39,0.8)] transition-all duration-300 hover:scale-[1.03]"
                  >
                    Start Your Project
                    <i className="fas fa-rocket text-sm transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </button>
                  <a
                    href="https://umerfarooq29.github.io/Resume2.0/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/5 px-7 py-4 text-[15px] font-semibold text-white backdrop-blur transition-all hover:bg-white/10"
                  >
                    <i className="fas fa-user text-[#E3C77B]" /> Founder's Resume
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============================== CONTACT ============================== */}
      <section id="contact" className="relative py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr]">
            {/* Info */}
            <Reveal>
              <div className="space-y-8">
                <div className="space-y-5">
                  <SectionTag icon="fa-envelope-open-text" text="Get in Touch" />
                  <h2 className="text-4xl font-bold leading-tight tracking-tight sm:text-[2.9rem]">
                    Let's{' '}
                    <span className="bg-gradient-to-r from-[#9A7B1E] via-[#D9B84F] to-[#8A6D26] bg-clip-text text-transparent">
                      Connect
                    </span>
                  </h2>
                  <p className="max-w-md text-[17px] leading-relaxed text-[#5A6473]">
                    Tell us about your idea. We reply to every enquiry within 24 hours.
                  </p>
                </div>

                <div className="space-y-3">
                  {[
                    { i: 'fa-envelope', l: 'Email', v: 'hello@signalsdigital.com' },
                    { i: 'fa-phone', l: 'Phone', v: '+92 300 1234567' },
                    { i: 'fa-location-dot', l: 'Location', v: 'Peshawar, Pakistan' },
                    { i: 'fa-clock', l: 'Response Time', v: 'Within 24 hours' },
                  ].map((c, i) => (
                    <div
                      key={i}
                      className="group flex items-center gap-4 rounded-2xl border border-[#EEE9DE] bg-white p-4 shadow-[0_6px_20px_-16px_rgba(10,31,68,0.5)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#E0D3AE]"
                    >
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F7F3E9] text-[#B08D3D] transition-colors duration-300 group-hover:bg-[#0A1F44] group-hover:text-[#E3C77B]">
                        <i className={`fas ${c.i}`} />
                      </span>
                      <div>
                        <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8A94A6]">
                          {c.l}
                        </div>
                        <div className="text-[15px] font-semibold text-[#0A1F44]">{c.v}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div>
                  <div className="mb-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8A94A6]">
                    Follow Us
                  </div>
                  <div className="flex gap-3">
                    {[
                      { i: 'fa-github', h: 'https://github.com/umerfarooq29' },
                      { i: 'fa-linkedin-in', h: '#' },
                      { i: 'fa-x-twitter', h: '#' },
                      { i: 'fa-instagram', h: '#' },
                      { i: 'fa-whatsapp', h: '#' },
                    ].map((s, i) => (
                      <a
                        key={i}
                        href={s.h}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#EEE9DE] bg-white text-[#5A6473] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-transparent hover:bg-[#0A1F44] hover:text-[#E3C77B]"
                      >
                        <i className={`fab ${s.i}`} />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>

            {/* Form */}
            <Reveal delay={150}>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSent(true);
                  setTimeout(() => setSent(false), 4000);
                }}
                className="relative overflow-hidden rounded-[28px] border border-[#EEE9DE] bg-white p-8 shadow-[0_30px_70px_-45px_rgba(10,31,68,0.6)] sm:p-10"
              >
                <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-[#C9A227]/10 blur-[70px]" />

                <div className="relative z-10">
                  <h3 className="text-2xl font-bold tracking-tight text-[#0A1F44]">Send us a message</h3>
                  <p className="mt-1.5 text-sm text-[#8A94A6]">Fields marked with * are required.</p>

                  <div className="mt-7 space-y-5">
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5A6473]">
                          Full Name *
                        </label>
                        <input
                          required
                          type="text"
                          placeholder="John Doe"
                          className="w-full rounded-xl border border-[#E7E1D4] bg-[#FBFAF8] px-4 py-3.5 text-[15px] text-[#0A1F44] outline-none transition-all placeholder:text-[#A9B0BC] focus:border-[#C9A227] focus:bg-white focus:ring-4 focus:ring-[#C9A227]/12"
                        />
                      </div>
                      <div>
                        <label className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5A6473]">
                          Email Address *
                        </label>
                        <input
                          required
                          type="email"
                          placeholder="john@company.com"
                          className="w-full rounded-xl border border-[#E7E1D4] bg-[#FBFAF8] px-4 py-3.5 text-[15px] text-[#0A1F44] outline-none transition-all placeholder:text-[#A9B0BC] focus:border-[#C9A227] focus:bg-white focus:ring-4 focus:ring-[#C9A227]/12"
                        />
                      </div>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5A6473]">
                          Service Needed
                        </label>
                        <select className="w-full cursor-pointer appearance-none rounded-xl border border-[#E7E1D4] bg-[#FBFAF8] bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 fill=%22none%22 stroke=%22%235A6473%22 stroke-width=%222%22 viewBox=%220 0 24 24%22><path d=%22M6 9l6 6 6-6%22/></svg>')] bg-[length:18px] bg-[right_1rem_center] bg-no-repeat px-4 py-3.5 text-[15px] text-[#0A1F44] outline-none transition-all focus:border-[#C9A227] focus:bg-white focus:ring-4 focus:ring-[#C9A227]/12">
                          <option>AI Solutions Expert</option>
                          <option>Digital Marketing</option>
                          <option>Graphic Designing</option>
                          <option>Web &amp; App Development</option>
                          <option>Something else</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5A6473]">
                          Budget Range
                        </label>
                        <select className="w-full cursor-pointer appearance-none rounded-xl border border-[#E7E1D4] bg-[#FBFAF8] bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 fill=%22none%22 stroke=%22%235A6473%22 stroke-width=%222%22 viewBox=%220 0 24 24%22><path d=%22M6 9l6 6 6-6%22/></svg>')] bg-[length:18px] bg-[right_1rem_center] bg-no-repeat px-4 py-3.5 text-[15px] text-[#0A1F44] outline-none transition-all focus:border-[#C9A227] focus:bg-white focus:ring-4 focus:ring-[#C9A227]/12">
                          <option>$500 – $2,000</option>
                          <option>$2,000 – $5,000</option>
                          <option>$5,000 – $15,000</option>
                          <option>$15,000+</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5A6473]">
                        Project Details *
                      </label>
                      <textarea
                        required
                        rows={5}
                        placeholder="Tell us about your goals, timeline and anything else we should know..."
                        className="w-full resize-none rounded-xl border border-[#E7E1D4] bg-[#FBFAF8] px-4 py-3.5 text-[15px] text-[#0A1F44] outline-none transition-all placeholder:text-[#A9B0BC] focus:border-[#C9A227] focus:bg-white focus:ring-4 focus:ring-[#C9A227]/12"
                      />
                    </div>

                    <button
                      type="submit"
                      className={`group flex w-full items-center justify-center gap-3 rounded-xl py-4 text-[15px] font-bold transition-all duration-300 ${
                        sent
                          ? 'bg-[#059669] text-white'
                          : 'bg-[#0A1F44] text-white shadow-[0_18px_40px_-18px_rgba(10,31,68,0.9)] hover:bg-[#0d2a5c]'
                      }`}
                    >
                      {sent ? (
                        <>
                          <i className="fas fa-circle-check" /> Message Sent Successfully
                        </>
                      ) : (
                        <>
                          Send Message
                          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#C9A227] text-[#0A1F44] transition-transform duration-300 group-hover:translate-x-1">
                            <i className="fas fa-paper-plane text-[10px]" />
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ============================== FOOTER ============================== */}
      <footer className="border-t border-[#EEE9DE] bg-white pt-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="grid gap-10 pb-12 md:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#0A1F44] to-[#1E3A8A]">
                  <i className="fas fa-signal text-sm text-[#E3C77B]" />
                </div>
                <span className="leading-none">
                  <span className="block font-['Orbitron'] text-[15px] font-bold tracking-[0.12em] text-[#0A1F44]">
                    SIGNALS
                  </span>
                  <span className="mt-1 block text-[9px] font-semibold tracking-[0.34em] text-[#B08D3D]">
                    DIGITAL SOLUTION
                  </span>
                </span>
              </div>
              <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-[#5A6473]">
                A premium digital studio delivering AI solutions, marketing, design and development for brands that
                refuse to blend in.
              </p>
              <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#EEE9DE] bg-[#FBFAF8] px-4 py-2 text-xs font-medium text-[#5A6473]">
                <span className="h-2 w-2 rounded-full bg-[#059669]" />
                Currently accepting new clients
              </div>
            </div>

            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A1F44]">Navigate</h4>
              <div className="mt-5 space-y-3">
                {navLinks.map((l) => (
                  <button
                    key={l.id}
                    onClick={() => scrollTo(l.id)}
                    className="group flex items-center gap-2 text-[14px] text-[#5A6473] transition-colors hover:text-[#0A1F44]"
                  >
                    <span className="h-px w-0 bg-[#C9A227] transition-all duration-300 group-hover:w-4" />
                    {l.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0A1F44]">Services</h4>
              <div className="mt-5 space-y-3">
                {['AI Solutions Expert', 'Digital Marketing', 'Graphic Designing', 'Web & App Development'].map(
                  (s, i) => (
                    <button
                      key={i}
                      onClick={() => scrollTo('services')}
                      className="group flex items-center gap-2 text-left text-[14px] text-[#5A6473] transition-colors hover:text-[#0A1F44]"
                    >
                      <span className="h-px w-0 bg-[#C9A227] transition-all duration-300 group-hover:w-4" />
                      {s}
                    </button>
                  ),
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-4 border-t border-[#F1ECE1] py-7 sm:flex-row">
            <p className="text-[13px] text-[#8A94A6]">
              © 2026 <span className="font-semibold text-[#0A1F44]">Signals Digital Solution</span>. All rights
              reserved.
            </p>
            <p className="text-[13px] text-[#8A94A6]">
              Founded &amp; led by{' '}
              <a
                href="https://umerfarooq29.github.io/Resume2.0/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#B08D3D] transition-colors hover:text-[#0A1F44]"
              >
                Umer Farooq Popalzai
              </a>
            </p>
          </div>
        </div>
      </footer>

      {/* Back to top */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className={`fixed bottom-6 right-6 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#0A1F44] text-[#E3C77B] shadow-[0_16px_32px_-14px_rgba(10,31,68,0.8)] transition-all duration-500 hover:bg-[#0d2a5c] ${
          scrolled ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-6 opacity-0'
        }`}
        aria-label="Back to top"
      >
        <i className="fas fa-arrow-up text-sm" />
      </button>
    </div>
  );
}
