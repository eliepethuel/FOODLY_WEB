#!/usr/bin/env python3
"""
django_static_injector
One-file utility to auto-adapt any HTML template to Django staticfiles.
python static_injector.py folder_or_file [--backup]
"""

import re
import argparse
from pathlib import Path

STATIC_TAGS = re.compile(
    r"""(?P<tag><(?:link|script|img|source)\b[^>]*?(?:href|src)=["'](?P<path>[^"']+))["']""",
    re.IGNORECASE,
)
EXCLUDE_PREFIX = ("http", "//", "data:", "{%", "{{")

def inject_static_line(content: str) -> str:
    """Add {% load static %} after <!DOCTYPE> or <html> if not present."""
    if "{% load static %}" in content:
        return content
    if "<!DOCTYPE" in content:
        return content.replace("<!DOCTYPE", "{% load static %}\n<!DOCTYPE", 1)
    if "<html" in content:
        return content.replace("<html", "{% load static %}\n<html", 1)
    return "{% load static %}\n" + content

def replace_static_path(match: re.Match) -> str:
    """Convert static path to {% static 'path' %}"""
    tag = match.group("tag")
    path = match.group("path")
    if path.lower().startswith(EXCLUDE_PREFIX):
        return match.group(0)
    new_path = "{% static '" + path + "' %}"
    return tag.replace(path, new_path, 1) + '"'

def process_file(file: Path, backup: bool = True):
    """Process single HTML file."""
    original = file.read_text(encoding="utf-8")
    injected = inject_static_line(original)
    replaced = STATIC_TAGS.sub(replace_static_path, injected)
    if replaced == original:
        return False
    if backup:
        file.with_suffix(file.suffix + ".bak").write_text(original, encoding="utf-8")
    file.write_text(replaced, encoding="utf-8")
    return True

def run(target: Path, backup: bool = True):
    files = [target] if target.is_file() else target.rglob("*.html")
    for f in files:
        try:
            ok = process_file(f, backup)
            print("✅" if ok else "➖", f)
        except Exception as e:
            print("❌", f, e)

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Auto-inject Django static tags into HTML templates.")
    parser.add_argument("target", type=Path, help="File or folder to process")
    parser.add_argument("--no-backup", action="store_true", help="Skip .bak files")
    args = parser.parse_args()
    if not args.target.exists():
        parser.error("Target does not exist")
    run(args.target, backup=not args.no_backup)