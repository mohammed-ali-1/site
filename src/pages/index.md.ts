// /index.md – the home page as Markdown, for AI agents
import { homeMarkdown, markdownResponse } from '../data/markdown';

export async function GET() {
  return markdownResponse(await homeMarkdown());
}
