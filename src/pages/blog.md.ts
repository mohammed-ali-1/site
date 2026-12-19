// /blog.md – the post list as Markdown, for AI agents
import { blogMarkdown, markdownResponse } from '../data/markdown';

export async function GET() {
  return markdownResponse(await blogMarkdown());
}
