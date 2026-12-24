/// <reference types="vite/client" />
import panel from './workspace.html?raw'

// Keep gui.py as argv[0]. Only this process serves the temporary UI.
// No changes to the checkout, user settings or installed Python packages.
const bootstrap = `
import os, runpy, shutil, sys, tempfile
from pathlib import Path
sys.argv.pop(0)
root = Path(sys.argv[0]).resolve().parent
sys.path.insert(0, str(root))
def launch():
    runpy.run_path(sys.argv[0], run_name="__main__")
def prepare(target):
    source = root / "frontend" / "dist"
    html = (source / "index.html").read_text(encoding="utf-8")
    if "</head>" not in html:
        raise ValueError("unsupported Next Trainer HTML")
    def ignore(folder, names):
        return [n for n in names if (Path(folder) / n).is_symlink()]
    shutil.copytree(source, target, ignore=ignore)
    (target / "index.html").write_text(html.replace("</head>", ${JSON.stringify(panel)} + "</head>", 1), encoding="utf-8")
    os.environ["MIKAZUKI_FRONTEND_DIST"] = str(target)
if os.environ.get("MIKAZUKI_FRONTEND_DIST"):
    launch()
else:
    try:
        temp = tempfile.TemporaryDirectory(prefix="kano-next-", ignore_cleanup_errors=True)
        prepare(Path(temp.name) / "dist")
    except (OSError, ValueError) as error:
        print("[Kano] Using original UI:", error, flush=True)
    launch()
`

export function prelude(ctx?: { params: Record<string, unknown> }) {
  return ctx?.params?.kanoEmbed === false ? ['-u'] : ['-u', '-c', bootstrap]
}
