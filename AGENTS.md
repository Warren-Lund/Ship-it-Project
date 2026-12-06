<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- AI calls live only in `src/lib/study.server.ts` and go through `@lovable.dev/ai-gateway` streaming; why: one place for prompts, model choice and error mapping.
- Server functions return `ActionResult` (`{ ok, error }`) for recoverable failures instead of throwing; why: the UI shows the message as a toast.
- Uploaded files are turned into text in the browser (`src/lib/extract-file.ts`), and only text is sent and stored; why: keeps uploads small and the server free of file parsers.
- A reloaded question is kept with `replaced = true`, never deleted, answered or not; why: the session score must count every answer and new versions must avoid every earlier wording.
- Maths is stored as LaTeX in `\( \)` / `\[ \]` inside question text and shown through `MathText` (KaTeX); why: one renderer, and dollar signs stay usable as currency.
- Reads use the browser Lovable Cloud client via `src/lib/study-queries.ts`; writes that need AI use server functions in `src/lib/study.functions.ts`.
- Signed-in pages live under `src/routes/_authenticated/`; the signed-in home is `/dashboard`.
