---
title: A Block Tool -- Markdown Tutorial (4) -- Advanced Markdown（案例）
date: 2020-12-02 01:46:40
categories: tools
tags: Markdown
---

# A Block Tool -- Markdown Tutorial (4)（案例）

## Advanced Markdown

### Supported HTML elements

Tags outside Markdown can be written directly as HTML.

Currently supported HTML elements include `<kbd> <b> <i> <em> <sup> <sub> <br>`. Example:

```markdown
Use <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>Del</kbd> to restart the computer
```

### Escaping

Markdown uses special symbols. Prefix a symbol with a backslash to show it as ordinary text:

```markdown
**bold text**
\*\* show asterisks \*\*
```

Markdown supports escaping these symbols:

```markdown
\   backslash
`   backtick
*   asterisk
_   underscore
{}  braces
[]  square brackets
()  parentheses
#   hash
+   plus
-   minus
.   period
!   exclamation mark
```

### Formulas

Math formulas can be wrapped with `$$` and written in TeX or LaTeX. After publishing, the page can load MathJax to render them.

```markdown
$$
\mathbf{V}_1 \times \mathbf{V}_2
$$
```

## Advanced tables and notes

### Typora flowcharts, sequence diagrams, and Gantt charts

Copy the source into Typora source mode to preview.

**1. Horizontal flowchart:**

```mermaid
graph LR
A[Square] -->B(Rounded)
    B --> C{Condition a}
    C -->|a=1| D[Result 1]
    C -->|a=2| E[Result 2]
    F[Horizontal flowchart]
```

**2. Vertical flowchart:**

```mermaid
graph TD
A[Square] --> B(Rounded)
    B --> C{Condition a}
    C --> |a=1| D[Result 1]
    C --> |a=2| E[Result 2]
    F[Vertical flowchart]
```

This site currently shows Mermaid, flow, and sequence blocks as code. Diagram rendering can be added later if needed.
