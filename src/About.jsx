import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { siSpringboot, siFastapi, siQdrant, siRedis, siMinio, siMysql, siReact, siTailwindcss } from 'simple-icons';
import logo from './assets/rag-logo.svg';
import groqLogo from './assets/groq-logo.svg';
import Footer from './Footer';

const sectionHeadingClass = 'text-[27px] font-bold tracking-tight sm:text-[31px]';

const developers = [
  {
    name: 'Karthik Nandeti',
    role: 'Backend & Cloud Engineer',
    image: '/profile1.jpg',
    github: 'https://github.com/karthhik09',
    email: 'karthiknandeti@gmail.com',
    bio: 'I enjoy building Java backends, cloud architectures, and clear interfaces that feel effortless to use. I’m curious about how things work and like exploring different fields. In my free time, I work on small projects and tinker with whatever has caught my interest.'
  },
  {
    name: 'Vamsi Praneeth',
    role: 'AI Engineer',
    image: '/profile2.jpeg',
    github: 'https://github.com/Vamsi419-cell/',
    email: 'vamsipraneeth098@gmail.com',
    bio: 'I’m interested in building AI agents that can work together to solve useful problems. I’m exploring multi agent orchestration with LangChain and LangGraph, designing agents, tools, and handoffs that fit into real world applications.'
  }
];

const tools = [
  {
    name: 'Spring Boot (Java)',
    icon: siSpringboot
  },
  {
    name: 'FastAPI (Python)',
    icon: siFastapi
  },
  {
    name: 'Qdrant',
    icon: siQdrant
  },
  {
    name: 'Redis',
    icon: siRedis
  },
  {
    name: 'MinIO',
    icon: siMinio
  },
  {
    name: 'MySQL',
    icon: siMysql
  },
  {
    name: 'React',
    icon: siReact
  },
  {
    name: 'Tailwind CSS',
    icon: siTailwindcss
  },
  {
    name: 'Groq',
    logo: groqLogo
  }
];

export function AboutSections() {
  return (
    <>
      <section className="max-w-[760px]">
        <p className="mb-2 text-[14px] sm:text-[15px] font-semibold tracking-wide text-[#007AFF]">ABOUT DOCLENS</p>
        <h1 className="text-[34px] sm:text-[46px] md:text-[50px] font-bold leading-[1.1] tracking-[-.035em]">
          A simpler way to work with your documents.
        </h1>
        <p className="mt-3.5 sm:mt-4 max-w-[700px] text-justify text-[16.5px] sm:text-[18px] leading-[1.55] text-[#6E6E73]">
          DocLens is a document grounded Retrieval Augmented Generation (RAG) platform built from the ground up. It answers questions using your uploaded documents and cites the exact pages, so you can check where each answer comes from.
        </p>
      </section>

      <div className="my-8 sm:my-10 h-[1px] w-full bg-[#D2D2D7]/80" />

      <section className="max-w-[820px]">
        <h2 className={sectionHeadingClass}>How We Built It</h2>
        <p className="mt-3.5 sm:mt-4 max-w-[700px] text-justify text-[16.5px] sm:text-[18px] leading-[1.55] text-[#6E6E73]">
          We split DocLens into two services so heavy document processing never gets in the way of a fast app. A Java Spring Boot backend takes care of accounts, JWT auth, strict PDF validation, and chat history in Relational DB (MySQL) while storing uploaded files in file storage (MinIO). Instead of making you stare at a loading spinner while a massive report gets parsed, Spring Boot drops the job into async queues (Redis) for our Python FastAPI workers to handle it in the background. Those workers extract the text, kick in OCR for complex pages, and index vectors into vector DB (Qdrant). When you ask a question from the React frontend, search stays locked to that exact document and returns an answer with page citations.
        </p>
      </section>

      <div className="my-8 sm:my-10 h-[1px] w-full bg-[#D2D2D7]/80" />

      <section>
        <div className="mb-4 sm:mb-5">
          <h2 className={sectionHeadingClass}>The people behind it</h2>
          <p className="mt-1 text-[14px] sm:text-[15px] text-[#6E6E73]">A small team building a more useful way to work with documents.</p>
        </div>
        <div className="grid gap-4 sm:gap-5 md:grid-cols-2">
          {developers.map((developer) => (
            <article key={developer.name} className="flex flex-col justify-between rounded-[24px] border border-[#D2D2D7] bg-white p-6 shadow-[0_8px_28px_rgba(0,0,0,.05)] transition duration-200 hover:-translate-y-0.5 hover:border-[#007AFF]/30 hover:shadow-[0_12px_32px_rgba(0,122,255,0.08)] sm:p-7 h-full">
              <div className="mb-4 sm:mb-5 flex items-center gap-4">
                <img src={developer.image} alt={developer.name} className="h-14 w-14 rounded-full object-cover shadow-sm border-2 border-[#E5E5EA]" />
                <div>
                  <h3 className="text-[19px] font-semibold tracking-tight">{developer.name}</h3>
                  <p className="mt-0.5 text-[14px] font-medium text-[#6E6E73]">{developer.role}</p>
                </div>
              </div>
              <p className="flex-1 text-justify text-[15px] leading-7 text-[#424245] mb-4 sm:mb-5">{developer.bio}</p>
              <div className="mt-auto flex flex-wrap gap-x-5 gap-y-2 border-t border-[#E5E5EA] pt-4">
                <a href={developer.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-[13px] font-medium text-[#505055] transition hover:text-[#007AFF]">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.55.1.76-.24.76-.53v-2.08c-3.1.67-3.76-1.32-3.76-1.32-.5-1.28-1.24-1.62-1.24-1.62-1.01-.69.08-.68.08-.68 1.12.08 1.7 1.15 1.7 1.15 1 1.7 2.62 1.21 3.26.92.1-.72.39-1.21.71-1.49-2.48-.28-5.09-1.24-5.09-5.53 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.43.11-2.98 0 0 .94-.3 3.06 1.15a10.6 10.6 0 0 1 5.57 0c2.12-1.45 3.06-1.15 3.06-1.15.61 1.55.23 2.7.11 2.98.72.78 1.15 1.78 1.15 3 0 4.3-2.62 5.25-5.11 5.52.4.35.76 1.03.76 2.08V22c0 .3.2.64.77.53A11.1 11.1 0 0 0 12 .9Z" /></svg>
                  GitHub
                </a>
                <a href={`mailto:${developer.email}`} className="inline-flex items-center gap-2 text-[13px] font-medium text-[#505055] transition hover:text-[#007AFF]">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
                  {developer.email}
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <div className="my-8 sm:my-10 h-[1px] w-full bg-[#D2D2D7]/80" />

      <section className="mb-10 sm:mb-12">
        <div className="mb-4 sm:mb-5">
          <h2 className={sectionHeadingClass}>Tech Stack</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => (
            <article key={tool.name} className="flex min-h-[92px] items-center gap-4 rounded-[20px] border border-[#D2D2D7] bg-white p-5 shadow-[0_4px_16px_rgba(0,0,0,.04)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_22px_rgba(0,0,0,.07)] sm:p-6">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#F5F5F7]" aria-hidden="true">
                {tool.icon ? (
                  <svg width="25" height="25" viewBox="0 0 24 24" fill={`#${tool.icon.hex}`} role="img" aria-label={`${tool.name} logo`}><path d={tool.icon.path} /></svg>
                ) : (
                  <img src={tool.logo} alt={`${tool.name} logo`} className="h-6 w-9 object-contain" />
                )}
              </span>
              <h3 className="text-[16px] font-semibold tracking-tight">{tool.name}</h3>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

export default function About() {
  const workspacePath = localStorage.getItem('token') ? '/chat' : '/';
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F] selection:bg-[#007AFF] selection:text-white antialiased flex flex-col">
      <header className="w-full flex items-center justify-between px-6 pt-6 pb-2 bg-[#F5F5F7] sticky top-0 z-10">
        <Link to={workspacePath} className="flex items-center rounded-full focus:outline-none [-webkit-tap-highlight-color:transparent]">
          <img src={logo} alt="DocLens logo" className="h-8 w-8 sm:h-9 sm:w-9 object-contain shrink-0 -mr-1" />
          <span className="text-[21px] sm:text-[22px] font-semibold text-[#1D1D1F] tracking-tight leading-none">DocLens</span>
        </Link>
        <Link
          to={workspacePath}
          className={`h-9 px-4 inline-flex items-center gap-1.5 rounded-full bg-[#007AFF] text-[13.5px] sm:text-[14px] font-semibold text-white shadow-[0_2px_8px_rgba(0,122,255,.22)] transition-all duration-300 hover:bg-[#0069D9] active:scale-[.98] ${
            scrolled ? 'opacity-0 pointer-events-none -translate-y-2' : 'opacity-100 translate-y-0'
          }`}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
          Workspace
        </Link>
      </header>

      <main className="mx-auto max-w-[1000px] px-5 sm:px-8 pb-12 sm:pb-16 pt-4 sm:pt-6 flex-1">
        <AboutSections />

        <footer className="flex flex-col items-start justify-between gap-4 border-t border-[#D2D2D7] pt-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-[17px] font-semibold">Ready to try DocLens?</h2>
            <p className="mt-1 text-[14px] text-[#6E6E73]">Bring a PDF and start asking questions.</p>
          </div>
          <Link to={workspacePath} className="h-10 px-5 inline-flex items-center gap-2 rounded-full bg-[#007AFF] text-[14px] font-semibold text-white shadow-[0_4px_14px_rgba(0,122,255,.22)] transition hover:bg-[#0069D9] active:scale-[.98]">
            Open workspace
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
          </Link>
        </footer>
      </main>
      <Footer className="border-t border-[#E5E5EA] mt-auto py-4 text-center text-[12px] text-[#86868B] bg-[#F5F5F7]" />
    </div>
  );
}
