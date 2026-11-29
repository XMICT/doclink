import { getLLMText } from '@/modules/docs/llms/markdown';
import { source } from '@/modules/docs/source';

export const revalidate = false;

export async function GET() {
  const scan = source.getPages().map(getLLMText);
  const scanned = await Promise.all(scan);

  return new Response(scanned.join('\n\n'));
}
