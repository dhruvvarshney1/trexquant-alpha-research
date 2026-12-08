"""Convert the Trexsim alpha Markdown export to a readable PDF.

Usage:
    python markdown_to_pdf.py
    python markdown_to_pdf.py input.md -o output.pdf
"""

from __future__ import annotations

import argparse
import html
import re
import tempfile
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (
    HRFlowable,
    Paragraph,
    Preformatted,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)


def paragraph_text(value: str) -> str:
    """Escape Markdown table/code text for ReportLab's XML parser."""
    value = re.sub(r"<br\s*/?>", "<br/>", value)
    value = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", value)
    return html.escape(value, quote=False).replace("&lt;br/&gt;", "<br/>")


def wrap_code(lines: list[str], width: int = 110) -> str:
    """Keep unusually long expressions within the printable page width."""
    wrapped: list[str] = []
    for line in lines:
        if len(line) <= width:
            wrapped.append(line)
            continue
        while len(line) > width:
            wrapped.append(line[:width] + " ->")
            line = "    " + line[width:]
        wrapped.append(line)
    return "\n".join(wrapped)


def markdown_table(lines: list[str], styles: dict[str, ParagraphStyle]) -> Table:
    rows: list[list[Paragraph]] = []
    for line in lines:
        cells = [cell.strip() for cell in line.strip().strip("|").split("|")]
        if all(re.fullmatch(r":?-{3,}:?", cell) for cell in cells):
            continue
        rows.append(
            [
                Paragraph(paragraph_text(cell), styles["Table"])
                for cell in cells
            ]
        )

    column_count = max((len(row) for row in rows), default=1)
    for row in rows:
        row.extend([Paragraph("", styles["Table"])] * (column_count - len(row)))

    table = Table(rows, repeatRows=1, hAlign="LEFT")
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#e8eef7")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.HexColor("#1f2937")),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("GRID", (0, 0), (-1, -1), 0.35, colors.HexColor("#b8c2cc")),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 4),
                ("RIGHTPADDING", (0, 0), (-1, -1), 4),
                ("TOPPADDING", (0, 0), (-1, -1), 4),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
            ]
        )
    )
    return table


def markdown_story(markdown: str) -> list[object]:
    styles = getSampleStyleSheet()
    styles.add(
        ParagraphStyle(
            name="DocumentTitle",
            parent=styles["Title"],
            fontName="Helvetica-Bold",
            fontSize=19,
            leading=23,
            alignment=TA_CENTER,
            spaceAfter=8,
        )
    )
    styles.add(
        ParagraphStyle(
            name="AlphaHeading",
            parent=styles["Heading2"],
            fontName="Helvetica-Bold",
            fontSize=13,
            leading=16,
            textColor=colors.HexColor("#174a7c"),
            spaceBefore=8,
            spaceAfter=5,
        )
    )
    styles.add(
        ParagraphStyle(
            name="BodyTextCompact",
            parent=styles["BodyText"],
            fontSize=9,
            leading=12,
            spaceAfter=5,
        )
    )
    styles.add(
        ParagraphStyle(
            name="CodeBlock",
            fontName="Courier",
            fontSize=6.8,
            leading=8.2,
            leftIndent=5,
            rightIndent=5,
            backColor=colors.HexColor("#f5f7fa"),
            borderColor=colors.HexColor("#d5dbe3"),
            borderWidth=0.5,
            borderPadding=5,
            spaceBefore=3,
            spaceAfter=7,
        )
    )
    styles.add(
        ParagraphStyle(
            name="Table",
            parent=styles["BodyText"],
            fontSize=7.2,
            leading=9,
            alignment=TA_LEFT,
        )
    )

    story: list[object] = []
    lines = markdown.replace("\r\n", "\n").splitlines()
    i = 0
    while i < len(lines):
        line = lines[i]
        stripped = line.strip()

        if not stripped or stripped in {"</details>", "<details>"}:
            i += 1
            continue
        if stripped.startswith("<!--"):
            i += 1
            continue
        if stripped == "---":
            story.append(HRFlowable(width="100%", thickness=0.6, color=colors.grey))
            story.append(Spacer(1, 5))
            i += 1
            continue
        if stripped.startswith("# "):
            story.append(Paragraph(paragraph_text(stripped[2:]), styles["DocumentTitle"]))
            i += 1
            continue
        if stripped.startswith("## "):
            story.append(Paragraph(paragraph_text(stripped[3:]), styles["AlphaHeading"]))
            i += 1
            continue
        if stripped.startswith("<summary>"):
            i += 1
            continue
        if stripped.startswith("```"):
            code: list[str] = []
            i += 1
            while i < len(lines) and not lines[i].strip().startswith("```"):
                code.append(lines[i])
                i += 1
            story.append(Preformatted(wrap_code(code), styles["CodeBlock"]))
            i += 1
            continue
        if stripped.startswith("|") and i + 1 < len(lines) and lines[i + 1].strip().startswith("|"):
            table_lines = [stripped]
            i += 1
            while i < len(lines) and lines[i].strip().startswith("|"):
                table_lines.append(lines[i].strip())
                i += 1
            story.append(markdown_table(table_lines, styles))
            story.append(Spacer(1, 7))
            continue

        text = re.sub(r"<[^>]+>", "", stripped)
        if text:
            story.append(Paragraph(paragraph_text(text), styles["BodyTextCompact"]))
        i += 1

    return story


def build_pdf(input_path: Path, output_path: Path) -> None:
    markdown = input_path.read_text(encoding="utf-8")
    document = SimpleDocTemplate(
        str(output_path),
        pagesize=A4,
        rightMargin=14 * mm,
        leftMargin=14 * mm,
        topMargin=14 * mm,
        bottomMargin=14 * mm,
        title=input_path.stem,
    )
    document.build(markdown_story(markdown))


def convert(input_path: Path, output_path: Path, max_pages: int | None = None) -> None:
    """Create a PDF, optionally retaining only its first ``max_pages`` pages."""
    if max_pages is None:
        build_pdf(input_path, output_path)
        return
    if max_pages < 1:
        raise ValueError("max_pages must be at least 1")

    from pypdf import PdfReader, PdfWriter

    with tempfile.NamedTemporaryFile(
        prefix="trexsim-full-",
        suffix=".pdf",
        dir=output_path.parent,
        delete=False,
    ) as temporary:
        temporary_path = Path(temporary.name)
    try:
        build_pdf(input_path, temporary_path)
        reader = PdfReader(str(temporary_path))
        writer = PdfWriter()
        for page in reader.pages[:max_pages]:
            writer.add_page(page)
        with output_path.open("wb") as output_file:
            writer.write(output_file)
    finally:
        temporary_path.unlink(missing_ok=True)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "input",
        nargs="?",
        type=Path,
        default=Path(__file__).with_name("trexsim-alphas-scraped.md"),
    )
    parser.add_argument("-o", "--output", type=Path)
    parser.add_argument(
        "--max-pages",
        type=int,
        default=90,
        help="Maximum number of pages in the output PDF (default: 90).",
    )
    args = parser.parse_args()
    output = args.output or args.input.with_name(f"{args.input.stem}-90-pages.pdf")
    convert(args.input, output, args.max_pages)
    print(f"Created {output}")


if __name__ == "__main__":
    main()
