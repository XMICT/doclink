import { docs } from 'collections/server';
import fs from 'fs';
import path from 'path';
import { loader } from 'fumadocs-core/source';
import { lucideIconsPlugin } from 'fumadocs-core/source/lucide-icons';
import { docsRoute } from '@/shared/config/app';
import { openapi } from '@/modules/openapi/services/openapi';
import { apiFiles } from '@/modules/openapi/services/virtual-pages';

const docsSource = docs.toFumadocsSource();

const navCachePath = path.join(process.cwd(), '.generated', 'openapi', 'nav.json');
const pageTitles: Record<string, string> = fs.existsSync(navCachePath)
  ? (JSON.parse(fs.readFileSync(navCachePath, 'utf-8')).pageTitles ?? {})
  : {};

export const source = loader({
  baseUrl: docsRoute,
  source: { files: [...docsSource.files, ...apiFiles] },
  plugins: [lucideIconsPlugin(), openapi.loaderPlugin()],
  pageTree: {
    transformers: [{
      file(node, filePath) {
        if (!filePath) return node;
        const key = path.posix.normalize(filePath.replace(/\\/g, '/')).replace(/\.(md|mdx)$/, '');
        const title = pageTitles[key];
        return title ? { ...node, name: title } : node;
      },
    }],
  },
});
