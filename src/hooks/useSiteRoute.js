import { useEffect, useLayoutEffect, useRef, useState } from 'react';

const normalizePath = (path) => path.replace(/\/+$/, '') || '/';
const sitePath = /^\/(?:gallery\/?|(?:blog|poetry|projects)(?:\/[^/]+)?\/?)?$/;
const legacyRoute = () => {
  const { pathname, hash } = window.location;
  const path = hash.slice(1);
  return pathname === '/' && sitePath.test(path) ? normalizePath(path) : null;
};
const currentRoute = () => legacyRoute() || normalizePath(window.location.pathname);
let nextKey = 0;
const newKey = () => `page-${Date.now()}-${++nextKey}`;

export default function useSiteRoute() {
  const [route, setRoute] = useState(currentRoute);
  const pending = useRef(null);

  useEffect(() => {
    const previousRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    let key = newKey();
    const positions = new Map();
    const stamp = () => {
      const legacy = legacyRoute();
      const url = legacy ? legacy + window.location.search : undefined;
      window.history.replaceState({ ...window.history.state, pageKey: key }, '', url);
    };
    stamp();
    const save = () => positions.set(key, window.scrollY);
    const navigate = (restore = false) => {
      save();
      key = restore && window.history.state?.pageKey ? window.history.state.pageKey : newKey();
      stamp();
      pending.current = restore ? positions.get(key) || 0 : 0;
      setRoute(currentRoute());
    };
    const click = (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest?.('a[href]');
      if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
      const url = new URL(link.href);
      if (url.origin !== window.location.origin || !sitePath.test(url.pathname) || url.hash || url.search) return;
      if (url.href === window.location.href) return;
      event.preventDefault();
      window.history.pushState({}, '', url.pathname);
      navigate();
    };
    const pop = () => navigate(true);
    document.addEventListener('click', click);
    window.addEventListener('popstate', pop);
    window.addEventListener('scroll', save, { passive: true });
    return () => {
      window.history.scrollRestoration = previousRestoration;
      document.removeEventListener('click', click);
      window.removeEventListener('popstate', pop);
      window.removeEventListener('scroll', save);
    };
  }, []);

  useLayoutEffect(() => {
    if (pending.current === null) return undefined;
    const y = pending.current;
    pending.current = null;
    // Detail pages resolve their content in effects; focus after that render.
    const frame = requestAnimationFrame(() => {
      const heading = document.querySelector('main h1') || document.querySelector('main');
      heading?.setAttribute('tabindex', '-1');
      heading?.focus({ preventScroll: true });
      window.scrollTo({ top: y, left: 0, behavior: 'instant' });
    });
    return () => cancelAnimationFrame(frame);
  }, [route]);
  return route;
}
