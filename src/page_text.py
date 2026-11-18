#!/usr/bin/env python
"""Print the readable text of a saved HTML page (no request is sent).

  python src/page_text.py data/raw/platforms/qingyue/phase2/001_3249a4e8.html [start] [length]
"""
import html
import re
import sys


def text_of(path):
    s = open(path, encoding="utf-8", errors="replace").read()
    s = re.sub(r"<script.*?</script>|<style.*?</style>|<!--.*?-->", "", s, flags=re.S)
    s = re.sub(r"</(td|th)>", " | ", s)
    s = re.sub(r"<[^>]+>", "\n", s)
    s = html.unescape(s)
    s = re.sub(r"[ \t\r]+", " ", s)
    s = re.sub(r"\n\s*\n+", "\n", s)
    return re.sub(r"\n \| ", " | ", s)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    t = text_of(sys.argv[1])
    a = int(sys.argv[2]) if len(sys.argv) > 2 else 0
    n = int(sys.argv[3]) if len(sys.argv) > 3 else 6000
    print(t[a:a + n])
