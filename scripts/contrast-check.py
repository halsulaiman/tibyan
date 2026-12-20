"""Optional independent color-palette-skill cross-check. Standard library only."""
import re, runpy, sys
from pathlib import Path
root=Path(__file__).resolve().parent.parent
check=runpy.run_path(str(root/'references/pals/scripts/check_contrast.py'))
roles=(root/'scripts/relations.js').read_text(encoding='utf-8').split('const R4={',1)[1].split('};',1)[0]
colors=re.findall(r"(\w+):'(#[a-fA-F0-9]{6})'",roles)
assert len(colors)==5
for role,c in colors:
    ratio=check['contrast_ratio'](c,'#FFFFFF')
    print(role,c,round(ratio,2))
    if not check['check_wcag_compliance'](ratio)['aa']:
        sys.exit('Insufficient white text contrast on '+role)

