# Tibyan 4.1 • provenance and changes

This is a local composition of open GitHub projects. `SOURCES.md` links to exact revisions. The inventory covers 314 original files from 33 repositories. There are 22 upstream skill documents. Some are design or editorial guides. Others contribute code or data. They are not independent agents. The integration glue, JSON contracts, rendering adapters, editing controls, examples and tests are local. The upstream documents were renamed so that only one `SKILL.md` is active.

## Changes in 4.1

`scripts/explain.js` adds the shared choice of explanation to the HTML and PowerPoint renderers. It uses the existing pinned mind-map layout, cycle and staircase templates, projected slabs and the same live figures. It connects the editable nodes to the illustration, selects compact or live arrangements, and chooses the appropriate Arabic note. The version changes the local adapter and course instructions. The upstream list, versions and licenses stay unchanged. There is no new runtime dependency.

## How the components work together

| Original module | What runs or informs the result | Limits |
| --- | --- | --- |
| `0x-man/mindmap-skill` | `scripts/upstream.mjs` extracts buildLayout, edgePoint and toMarkmap. `relations.js` lays out visible branches, recomputes connectors, and builds the course view. | The local tree editor and layout extensions differ from the original UI. |
| `Program120/interactive-diagram` | Reads the graph configuration from its template and combines it with the Dagre bundle. The same edges drive the adapted network drawing and the XOR calculation. | Only the fixed teaching model exposes topology changes. |
| `jqu224/infographic-slides` | Loads 16 template render functions, shared vector helpers, sample schemas and nine palettes. Five families have simplified native slide paths. | The SVG gallery runs independently of the native object editor. |
| `MrBongoC/ai-iso-skill` | The projection code maps the corners of each data slab. The descent figure uses a separately calculated extrusion of the lecture curve. | Projected drawings, without a 3D camera. |
| `ongjin/handdrawn-diagrams` | Reads marker colors from the original template. Rough.js stroke operations apply the hand treatment in the local renderer. | Many labels and shapes are kept precise for study. |
| `sandi763009/lucide-icons-skill` | Loads 1,714 icon keyword entries. Local Lucide paths come from Iconify and Lucide. The browser searches every icon name. | Keyword coverage varies by icon. Search in English. |
| `nhatmobile1/color-palette-skill` | `contrast-check.py` calls its original contrast and compliance functions directly. Equivalent math in `visuals.js` ranks foreground choices in the extra palettes. | These checks concern specific foreground/background pairs. |
| `liu-anan/scientific-color-skill` | Reads the scientific palette reference for the Science style. Defined roles remain stable for network input, hidden and output. | Palette checks cannot evaluate subjective aesthetics. |

## Adapter corrections

- The trend template returned a scale function where tick coordinates were needed. The local build uses the first series scale to compute those coordinates and guards zero spread for the second series.
- The timeline uses alternating cards clear of the axis, the steps leave room for their label, and tree pills account for bold text. SVG export converts RGBA fills to separate opacity attributes and removes filter effects unsupported by some readers. The original files are unchanged.
- The EOT converter packages static Cairo faces from Google Fonts in PowerPoint. FontTools instantiated the 400 and 700 weights at zero slant for the bundled TTF and WOFF files. See `fonts/OFL.txt`. The original variable font stays under `references/cairo`.
- Diagram rendering, native edit history, theme presets, local explanatory graphics, Arabic typesetting guidance, source-based learning questions, fallback boards and the PowerPoint engine continue from v3. See the module paths in `SKILL.md`. The folder named `references/napkin` contains selected community notebook layout references. The runtime makes no service calls. Codex and Claude Code each use the model and permissions configured by the user.

## Reproducibility

Run `node scripts/self-test.mjs` from this folder. It recalculates Git blob IDs, exercises the three sample lessons, checks native slide parts, validates icon geometry and template coordinates, and checks the 256 numeric cases of the 2–2–1 XOR example. Run `python3 scripts/contrast-check.py` for the independent upstream check. This folder does not include the user's course or a private PDF. Re-export any saved lesson from Source JSON.
