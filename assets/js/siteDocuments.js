(function () {
  'use strict';

  async function fetchPublished(siteSlug, pageSlug) {
    const client = window.supabaseClient;
    if (!client || !siteSlug || !pageSlug) return null;

    const { data, error } = await client
      .from('site_documents')
      .select('title, file_url, file_type, doc_year, sort_order')
      .eq('site_slug', siteSlug)
      .eq('page_slug', pageSlug)
      .eq('is_published', true)
      .order('sort_order', { ascending: true });

    if (error) {
      console.warn('site_documents:', error.message);
      return null;
    }

    return data;
  }

  function toLocalDocs(rows) {
    return rows.map((row) => ({
      file: row.file_url,
      title: row.title,
      type: row.file_type || 'PDF',
      year: row.doc_year ?? undefined
    }));
  }

  function pickCenovnik2027(rows) {
    if (!rows?.length) return null;
    const isCenovnik = (title) => /ценовник/i.test(title || '');
    const matches = rows.filter((r) => isCenovnik(r.title) && /2027/.test(r.title || ''));
    if (!matches.length) return null;
    matches.sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
    return matches[0];
  }

  window.SiteDocuments = {
    async resolveDocs(pageSlug, fallbackDocs) {
      const slug = window.RECYCLE_SITE_SLUG;
      const rows = await fetchPublished(slug, pageSlug);
      if (rows && rows.length) return toLocalDocs(rows);
      return fallbackDocs;
    },

    async resolveHeroCenovnik() {
      const slug = window.RECYCLE_SITE_SLUG;
      const rows = await fetchPublished(slug, 'dokumenti');
      return pickCenovnik2027(rows);
    }
  };
})();