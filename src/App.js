import React from 'react';
import HomePage from './pages/HomePage';
import PoetryList from './pages/PoetryList';
import PoemPage from './pages/PoemPage';
import BlogList from './pages/BlogList';
import BlogPage from './pages/BlogPage';
import Topbar from './components/Topbar';
import MenuOverlay from './components/MenuOverlay';
import ProjectList from './pages/ProjectList';
import ProjectPage from './pages/ProjectPage';
import GalleryPage from './pages/GalleryPage';
import ChristmasPage from './pages/ChristmasPage';
import useSiteRoute from './hooks/useSiteRoute';

export default function App() {
  return /^\/christmas\/?$/.test(window.location.pathname) ? <ChristmasPage /> : <Site />;
}

function Site() {
  const route = useSiteRoute();
  const [menuOpen, setMenuOpen] = React.useState(false);

  const id = route.split('/')[2];
  let view = <HomePage />;
  if (route.startsWith('/poetry/')) view = <PoemPage id={id} />;
  else if (route === '/poetry') view = <PoetryList />;
  else if (route.startsWith('/blog/')) view = <BlogPage id={id} />;
  else if (route === '/blog') view = <BlogList />;
  else if (route.startsWith('/projects/')) view = <ProjectPage id={id} />;
  else if (route === '/projects') view = <ProjectList />;
  else if (route === '/gallery') view = <GalleryPage />;

  return (
    <>
      <Topbar onOpenMenu={() => setMenuOpen(true)} menuOpen={menuOpen} currentRoute={route} />
      <div className="topbar-offset" aria-hidden="true" />
      <React.Fragment key={route}>{view}</React.Fragment>
      <MenuOverlay
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        currentRoute={route}
      />
    </>
  );
}
