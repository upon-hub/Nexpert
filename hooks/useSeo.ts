import { useEffect } from 'react';

interface SeoProps {
  title: string;
  description: string;
  path: string;
  jsonLd?: object;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

/**
 * Client-side SEO head manager. Since the app is a client-rendered SPA (no SSR),
 * this sets document.title + meta description + Open Graph + canonical on every
 * route change. Google's crawler executes JS, so these dynamic tags ARE indexed.
 */
export function useSeo({ title, description, path, jsonLd }: SeoProps) {
  useEffect(() => {
    const base = 'https://nexpert.co.nz';
    const fullTitle = title.includes('Nexpert') ? title : `${title} | Nexpert`;

    document.title = fullTitle;
    upsertMeta('name', 'description', description);
    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:type', 'website');
    upsertMeta('property', 'og:url', `${base}${path}`);
    upsertMeta('name', 'twitter:card', 'summary');

    // Canonical
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', `${base}${path}`);

    // JSON-LD structured data
    const id = 'seo-jsonld';
    let script = document.getElementById(id) as HTMLScriptElement | null;
    if (jsonLd) {
      if (!script) {
        script = document.createElement('script');
        script.id = id;
        script.type = 'application/ld+json';
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify(jsonLd);
    } else if (script) {
      script.remove();
    }
  }, [title, description, path, JSON.stringify(jsonLd)]);
}
