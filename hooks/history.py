"""Display author names and the latest committed date, without exposing email."""
from html import escape
from pathlib import Path
import subprocess


def on_page_content(html, page, config, **kwargs):
    root = Path(config.config_file_path).resolve().parent
    path = Path(page.file.abs_src_path).relative_to(root).as_posix()
    try:
        result = subprocess.run(
            ["git", "log", "--follow", "--format=%cs%x09%aN", "--", path],
            cwd=root, capture_output=True, text=True, encoding="utf-8",
            errors="replace", check=True,
        )
    except (OSError, subprocess.CalledProcessError):
        return html
    rows = result.stdout.splitlines()
    if not rows:
        return html
    date = escape(rows[0].partition("\t")[0])
    authors = "、".join(dict.fromkeys(escape(row.partition("\t")[2]) for row in rows))
    return html + (
        '<footer class="guide-history">'
        f'<span>最后更新 <time datetime="{date}">{date}</time></span>'
        f'<span>贡献者 {authors}</span></footer>'
    )
