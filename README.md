# Tibyan | تِبيان

**Turn a lecture into an editable visual study guide.** Tibyan works in Codex and Claude Code. It keeps technical terms in English, explains the idea in Arabic using Cairo, and gives you a question to check your understanding.

[العربية](README-AR.md) · [English guide](docs/USAGE.md) · [دليل الاستخدام](docs/USAGE-AR.md) · [Source inventory](SOURCES.md)

![A plain Word exercise becomes a four-step mind map and infographic with an Arabic explanation.](docs/mean-example.svg)

[Open the Word example](examples/lecture.docx) · [Inspect its prepared lesson](examples/mean.json) · [View at full size](docs/mean-example.svg)

[Downloadable interactive example](docs/demo.html) · [Offline handbook](Tibyan-Guide.html)  
Download the HTML files and open them in a browser.

## Start here

Download the ZIP, extract it, then open a terminal **inside the folder that contains `SKILL.md`**. Use [Node.js 24](https://nodejs.org/) and your usual Codex or Claude Code installation. No npm install is required.

| Where you want Tibyan | Run in the terminal |
| --- | --- |
| Codex and Claude Code | `node scripts/install.mjs both` |
| Codex only | `node scripts/install.mjs codex` |
| Claude Code only | `node scripts/install.mjs claude` |

Open the folder containing your own lecture in the agent. **Enter one of these prompts in the agent chat.** Replace the file name with yours.

### Codex CLI or IDE

```text
$tibyan Turn "lecture.pdf" into a visual review. Keep the English terms, explain in Arabic, and export interactive HTML and editable PowerPoint.
```

### Claude Code

```text
/tibyan Turn "lecture.pdf" into a visual review. Keep the English terms, explain in Arabic, and export interactive HTML and editable PowerPoint.
```

### Try the example without a model

```sh
node scripts/render.mjs --demo visuals/demo
```

Open `visuals/demo/lesson.html`. Try **Mind map**, **Infographic** and **Together** on the same idea. Edit the slide in `lesson.pptx` or revisit the structured source in `lesson.json`. Choose a new output directory for each run.

## What you can do

- Ask for a concept map, comparison, timeline or step-by-step explanation. Tibyan preserves links in network diagrams and combines a map with an infographic where both add meaning.
- Move elements, change colors, reorganize branches, take a recall quiz and save an edited copy. Export a selected slide, the full deck, SVG or PNG. Use the browser’s print dialog for PDF.
- Trace a figure back to a PDF page or a heading in the original notes. Recheck source references, text and calculations before relying on them.

The renderer includes 23 layout options across supported concepts, 19 styles, 16 SVG templates and a local catalog of 2,199 icons. Layout availability depends on the data. The Word example above uses one of the combined layouts.

## Privacy and limits

The chosen agent reads the material and prepares a lesson JSON. The bundled Node scripts render that JSON locally. The model provider and permissions of your agent still apply. Tibyan does not need a Napkin account, remote rendering service or extra API key. Keep lecture notes, generated files and quiz progress outside a public checkout.

[Installation, editing and troubleshooting](docs/USAGE.md) · [Architecture and limits](INTEGRATION.md) · [Contributing](CONTRIBUTING.md) · [MIT license](LICENSE) · [Third-party notices](THIRD_PARTY_NOTICES.md)
