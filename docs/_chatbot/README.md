# Documentation assistant

Answers questions on `/docs` and its guides, as [issue #62](https://github.com/dieghernan/chulapa2/issues/62) describes. It belongs to the documentation site, not to the theme. To turn it off, empty `docs_chat.endpoint` in `docs/_config.yml`. Jekyll does not publish this folder.

| File | Purpose |
| --- | --- |
| `corpus.mjs` | Splits the published `llms-full.txt` into its Diátaxis pages |
| `sync.mjs` | Uploads the pages that changed to Cloudflare AI Search and removes the old copies |
| `worker.mjs` | Finds the passages, asks the model and streams the answer with its sources |
| `evaluate.mjs`, `evaluation-cases.json` | Questions to review before publishing |
| `../_includes/custom/custom_bottomscripts.html`, `../assets/js/docs-chat.js` | The panel, on Bootstrap's drawer |

Test it without a Cloudflare account:

```sh
npm run test:chatbot
node docs/_chatbot/sync.mjs --dry-run
```

## Set it up

1. Create an AI Search instance named `chulapa2-docs` in the `default` namespace, with built-in storage and hybrid search. Use the `@cf/qwen/qwen3-embedding-0.6b` embedding model, chunks of 1,024 tokens with 15% overlap, and no cache or query rewriting.
2. Create an API token with the AI Search Edit and Run permissions. Set `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN`, and run `node docs/_chatbot/sync.mjs`.
3. Deploy the Worker with `npx wrangler deploy` from this folder.
4. Run `node docs/_chatbot/evaluate.mjs` with the Worker's address and review every answer.
5. Set `docs_chat.endpoint`.

## Keep it current

The [Documentation assistant workflow](../../.github/workflows/docs-chatbot.yml) runs on `main`:

- After each publication of the site, it uploads the pages that changed. New pages in the documentation series enter on their own.
- When `worker.mjs` or `wrangler.jsonc` changes, it deploys the Worker.
- Run it by hand from the Actions tab to do both.

It needs two repository secrets, `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN`, and skips its work without them. Create the token for this account only, with the AI Search Edit and Run permissions and those of Cloudflare's "Edit Cloudflare Workers" template.

Run `evaluate.mjs` by hand after changing the instructions, the model or the search settings.

## Limits

- AI Search includes 1,000 semantic queries a month for the whole account. A first question uses one and a follow-up two. Workers AI includes 10,000 neurons a day. When either ends, the panel points to the site search.
- Gemma 4 answers. If it fails or takes more than ten seconds to start, Llama 3.3 does, which costs more neurons.
- The Worker accepts about five questions a minute per address. That limit is what protects the quota: the origin check keeps other sites out, but a script can send any origin.
- The panel loads Marked and DOMPurify from jsDelivr, at fixed versions, as the theme does with Bootstrap. DOMPurify cleans the answers, so review its releases when updating it.
- The panel links only to pages that the search returned. That does not make the answer correct.
- Questions go to Cloudflare. The Worker logs only the time of each step, and the browser keeps the conversation until the tab closes.
