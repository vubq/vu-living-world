---
name: "pdf"
description: "Use when tasks involve reading, creating, or reviewing PDF files where rendering and layout matter; prefer visual checks by rendering pages (Poppler) and use Python tools such as `reportlab`, `pdfplumber`, and `pypdf` for generation and extraction."
---


# PDF Skill

## When to use
- Read or review PDF content where layout and visuals matter.
- Create PDFs programmatically with reliable formatting.
- Validate final rendering before delivery.

<!-- Adapted for VuLivingWorld. Local handbook paths and existing system tools. -->
## Kiểm tra sổ tay VuLivingWorld

Nguồn là [README](../../README.md), docs và GDD. Khi cập nhật sổ tay, làm theo quy trình xuất HTML và in PDF của dự án. Chỉ kiểm tra thì xuất bản thử ở thư mục tạm. Dùng Poppler kiểm tra số trang, văn bản tiếng Việt, mục lục và ảnh trang trước khi thay bản đã duyệt.

```bash
pdfinfo VuLivingWorld.pdf
pdftotext -layout VuLivingWorld.pdf - | head -n 20
out=$(mktemp -d)
pdftoppm -f 1 -l 1 -scale-to 1200 -png VuLivingWorld.pdf "$out/page"
```

Xem cả trang có bảng dài, ngắt chương và phần vừa thay đổi. Tách riêng kết quả kiểm tra chữ và kết quả xem hình. Với tài liệu độc lập, có thể dùng reportlab để tạo, pdfplumber hoặc pypdf để trích xuất nếu môi trường có sẵn.

## Quality expectations
- Maintain polished visual design: consistent typography, spacing, margins, and section hierarchy.
- Avoid rendering issues: clipped text, overlapping elements, broken tables, black squares, or unreadable glyphs.
- Charts, tables, and images must be sharp, aligned, and clearly labeled.
- Use ASCII hyphens only. Avoid U+2011 (non-breaking hyphen) and other Unicode dashes.
- Citations and references must be human-readable; never leave tool tokens or placeholder strings.

## Final checks
- Do not deliver until the latest PNG inspection shows zero visual or formatting defects.
- Confirm headers/footers, page numbering, and section transitions look polished.
- Keep intermediate files organized or remove them after final approval.
