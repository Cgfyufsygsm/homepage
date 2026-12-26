import { lazy, Suspense, useEffect, useState } from 'react';
import MainContent from './components/MainContent';
import Topbar from './components/Topbar';
import { getSections } from './constants/sections';
import './homepage.css';

const pathname = window.location.pathname.replace(/\/+$/, '');
const isGallery = pathname === '/gallery' || pathname === '/gallery-admin';
const GalleryPage = lazy(() => import('./components/GalleryPage'));
const GalleryAdminPage = import.meta.env.DEV
  ? lazy(() => import('./components/GalleryAdminPage'))
  : null;

async function loadContent(signal) {
  const load = (file) => fetch(`${import.meta.env.BASE_URL}${file}`, { cache: 'no-store', signal });
  const [content, manifest] = await Promise.all([
    load('content.json'),
    isGallery && load('gallery.json'),
  ]);
  if (!content.ok) throw new Error('Failed to load content.json');
  const data = await content.json();
  if (manifest?.ok) data.gallery = { ...data.gallery, ...await manifest.json() };
  return data;
}

function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [theme, setTheme] = useState(() => localStorage.getItem('theme')
    || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));

  useEffect(() => {
    const controller = new AbortController();
    loadContent(controller.signal).then(setData).catch((err) => {
      if (!controller.signal.aborted) setError(err.message);
    });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    document.body.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const onToggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', next);
    setTheme(next);
  };

  if (error) return <main className="container" role="alert">{error}</main>;
  const loading = <main className="container" role="status">Loading…</main>;
  if (!data) return loading;

  if (isGallery) {
    const Page = pathname === '/gallery' ? GalleryPage : GalleryAdminPage;
    if (!Page) return <main className="container">This page is available only in local development.</main>;
    return (
      <Suspense fallback={loading}>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;700&family=Outfit:wght@400;500;700&display=swap" />
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css" />
        <Page data={data} theme={theme} onToggleTheme={onToggleTheme} />
      </Suspense>
    );
  }

  const sections = getSections(data.sections);
  return (
    <div className="home" id="top">
      <Topbar data={data} sections={sections} theme={theme} onToggleTheme={onToggleTheme} />
      <MainContent data={data} sections={sections} />
      <footer>
        <span>{data.footer}</span>
        <a href="#top">Back to top ↑</a>
      </footer>
    </div>
  );
}

export default App;
