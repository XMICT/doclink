import path from 'path';
import type { docs } from 'collections/server';
import { openapiByModule, apiNodes, type ApiNode } from './openapi';

type SourceFile = ReturnType<(typeof docs)['toFumadocsSource']>['files'][number];

function slugify(s: string): string {
  return s.toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

// Construye los archivos virtuales para un api manual. Las páginas permanecen
// en rutas planas (base/op.mdx → URL plana) y cada grupo recibe su meta.json.
function buildManualApiFiles(srcFiles: SourceFile[], node: ApiNode): SourceFile[] {
  const base = node.baseDir;
  const files: SourceFile[] = [...srcFiles]; // páginas no se remapean → URLs planas

  function addMeta(title: string, content: NonNullable<ApiNode['content']>, dir: string) {
    const pages: string[] = [];

    for (const item of content) {
      if (item.type === 'page') {
        pages.push(path.posix.relative(dir, path.posix.join(base, item.op)));
      } else {
        const slug = slugify(item.title);
        addMeta(item.title, item.content, path.posix.join(dir, slug));
        pages.push(slug);
      }
    }

    files.push({
      type: 'meta',
      path: path.posix.join(dir, 'meta.json'),
      data: { title, pages },
    } as unknown as SourceFile);
  }

  addMeta(node.title, node.content!, base);

  return files;
}

export const apiFiles: SourceFile[] = [];
for (const node of apiNodes) {
  const inst = openapiByModule[node.id];
  if (!inst) continue;

  const src = await inst.staticSource({ baseDir: node.baseDir, meta: node.mode === 'auto' });

  if (node.mode === 'manual' && node.content) {
    apiFiles.push(...buildManualApiFiles(src.files as SourceFile[], node));
  } else {
    apiFiles.push(...(src.files as SourceFile[]));
  }
}
