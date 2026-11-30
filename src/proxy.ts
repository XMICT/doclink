import { NextRequest, NextResponse } from 'next/server';
import { rewriteToMarkdown } from '@/modules/docs/services/llms';

export default function proxy(request: NextRequest) {
  const markdownUrl = rewriteToMarkdown(request);
  if (markdownUrl) return NextResponse.rewrite(markdownUrl);

  return NextResponse.next();
}
