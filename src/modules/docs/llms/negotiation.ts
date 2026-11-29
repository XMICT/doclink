import type { NextRequest } from 'next/server';
import { isMarkdownPreferred, rewritePath } from 'fumadocs-core/negotiation';
import { docsContentRoute, docsRoute } from '@/shared/config';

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
