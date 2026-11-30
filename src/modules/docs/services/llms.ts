import type { NextRequest } from 'next/server';
import { isMarkdownPreferred, rewritePath } from 'fumadocs-core/negotiation';
import { docsContentRoute, docsRoute } from '@/shared/config/app';
import type { source } from './source';

export function getPageMarkdownUrl(page: (typeof source)['$inferPage']) {
  const segments = [...page.slugs, 'content.md'];
  return {
    segments,
    url: `${docsContentRoute}/${segments.join('/')}`,
  };
}

export async function getLLMText(page: (typeof source)['$inferPage']) {
  const data = page.data as any;
  if (typeof data.getText === 'function') {
    const processed = await data.getText('processed');
    return `# ${page.data.title} (${page.url})\n\n${processed}`;
  }
  // OpenAPI virtual page: use description as content
  return `# ${page.data.title} (${page.url})\n\n${page.data.description ?? ''}`;
}

const { rewrite: rewriteDocs } = rewritePath(
  `${docsRoute}{/*path}`,
  `${docsContentRoute}{/*path}/content.md`,
);
const { rewrite: rewriteSuffix } = rewritePath(
  `${docsRoute}{/*path}.md`,
  `${docsContentRoute}{/*path}/content.md`,
);

// Devuelve la URL de la versión Markdown de la página pedida (sufijo .md o
// cabecera Accept: text/markdown), o null si la petición no la pide.
export function rewriteToMarkdown(request: NextRequest): URL | null {
  const bySuffix = rewriteSuffix(request.nextUrl.pathname);
  if (bySuffix) return new URL(bySuffix, request.nextUrl);

  if (isMarkdownPreferred(request)) {
    const byAccept = rewriteDocs(request.nextUrl.pathname);
    if (byAccept) return new URL(byAccept, request.nextUrl);
  }

  return null;
}
