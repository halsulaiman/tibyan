# Third-party notices

Tibyan’s [MIT license](LICENSE) covers its original integration, documentation and examples. Each bundled upstream component retains its own license, authors and notices. The links below open the local license texts. [Pinned sources](SOURCES.md) records the exact revisions. [Integration notes](INTEGRATION.md) describe which files contribute code, design guidance or data.

The diagram engine and optional Excalidraw board renderer both come from the licensed gskills selection. The independent sketchbook reference supplies local styles and navigation. It does not connect to a hosted service.

| Directory under references | Project | License and notices |
| --- | --- | --- |
| `antv` | antvis/Infographic | [LICENSE](references/antv/LICENSE) |
| `arabic-editorial` | elmarakpy/arabic-editorial-infographic | [LICENSE](references/arabic-editorial/LICENSE) |
| `baoyu` | JimLiu/baoyu-skills | [LICENSE](references/baoyu/LICENSE) |
| `cairo` | google/fonts | [OFL.txt](references/cairo/ofl/cairo/OFL.txt) |
| `dagSkill` | Program120/interactive-diagram | [LICENSE](references/dagSkill/LICENSE) |
| `dagre` | dagrejs/dagre | [LICENSE](references/dagre/LICENSE) |
| `data` | iconify/icon-sets | [LICENSE](references/lucide/LICENSE) |
| `diagram` | garrytan/gskills | [LICENSE](references/diagram/LICENSE) |
| `edit` | rossyao2022/editable-html-slides | [LICENSE](references/edit/LICENSE) |
| `eot` | fontello/ttf2eot | [LICENSE](references/eot/LICENSE) |
| `explainer` | overment/skills | [LICENSE](references/explainer/LICENSE) |
| `gLib` | dagrejs/graphlib | [LICENSE](references/gLib/LICENSE) |
| `hand` | ongjin/handdrawn-diagrams | [LICENSE](references/hand/LICENSE) |
| `ico` | lucide-icons/lucide | [LICENSE](references/ico/LICENSE) |
| `iso` | MrBongoC/ai-iso-skill | [LICENSE](references/iso/LICENSE) |
| `jszip` | Stuk/jszip | [LICENSE.markdown](references/jszip/LICENSE.markdown) |
| `layout` | luffy666code/diagram-design-skill | [LICENSE](references/layout/LICENSE) |
| `lo` | lodash/lodash | [LICENSE](references/lo/LICENSE) |
| `luc` | sandi763009/lucide-icons-skill | [LICENSE](references/luc/LICENSE) |
| `lucide` | lucide-icons/lucide | [LICENSE](references/lucide/LICENSE) |
| `m0` | 0x-man/mindmap-skill | [LICENSE](references/m0/LICENSE) |
| `met` | jqu224/infographic-slides | [LICENSE](references/met/LICENSE) |
| `napkin` | tunmin11/claude-plugin-napkin | [LICENSE](references/napkin/LICENSE) |
| `native` | JamieJustTang/svg2pptx-skill | [LICENSE](references/native/LICENSE) |
| `pako` | nodeca/pako | [LICENSE](references/pako/LICENSE) |
| `pals` | nhatmobile1/color-palette-skill | [LICENSE](references/pals/LICENSE) |
| `pptx` | gitbrent/PptxGenJS | [LICENSE](references/pptx/LICENSE) |
| `rough` | rough-stuff/rough | [LICENSE](references/rough/LICENSE) |
| `rtl` | ibadwi/arabic-rtl-fixer-ai-skill | [LICENSE](references/rtl/LICENSE) · [THIRD_PARTY_LICENSE.md](references/rtl/THIRD_PARTY_LICENSE.md) |
| `schematic` | lgwrightlab/schematic-figure | [LICENSE](references/schematic/LICENSE) |
| `scient` | liu-anan/scientific-color-skill | [LICENSE](references/scient/LICENSE) |
| `spath` | fontello/svgpath | [LICENSE](references/spath/LICENSE) |
| `studyforge` | zeta-loop/studyforge | [LICENSE](references/studyforge/LICENSE) |
| `styles` | Rich627/slides-skill | [LICENSE](references/styles/LICENSE) |

## Assets and distribution

- The Lucide data in `references/data/json/lucide.json` identifies Lucide and its ISC license in `info.license`. The bundled Lucide notice also preserves the Feather license. The interface uses the Lucide git-branch icon.
- The static Cairo font files under `fonts/` are regular and bold instances derived from the included Google Fonts source. See [Cairo OFL](fonts/OFL.txt).
- The JSZip dependency is used under the MIT option in its dual license. Its full upstream notice is included.
- The original sources are byte-checked against [the inventory](references/SOURCES.json). Upstream skill files use the local filename `UPSTREAM.md` so clients only discover Tibyan. The local package marker for the schematic engine sets ES module loading. It is integration metadata.
- Preserve the relevant notices when redistributing files. Course notes, lecture slides and other user inputs retain their existing rights.
