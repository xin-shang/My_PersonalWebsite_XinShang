---
title: A Block Tool -- Markdown Tutorial (3)（案例）
date: 2020-12-02 00:36:40
categories: tools
tags: Markdown
---

# A Block Tool -- Markdown Tutorial (3)（案例）

## Preface

This tutorial continues Markdown basic syntax.

## Markdown code

### Inline code

Wrap a function or short snippet with backticks.

```markdown
`printf()` function
```

### Code blocks

Use triple backticks to mark a code block, and optionally name the language.

```javascript
$(document).ready(function () {
    alert('RUNOOB');
});
```

## Markdown links

### Method 1

```markdown
[link name](link address)
```

This is a link [Runoob](https://www.runoob.com)

### Method 2

```markdown
<https://www.runoob.com>
```

<https://www.runoob.com>

### Method 3 (reference links)

```markdown
This link uses 1 as the URL variable [Google][1]
This link uses runoob as the URL variable [Runoob][runoob]

  [1]: http://www.google.com/
  [runoob]: http://www.runoob.com/
```

## Markdown images

```markdown
![alt text](image address)

![alt text](image address "optional title")
```

- Start with an exclamation mark
- Then square brackets with the alternative text
- Then parentheses with the image URL, and optionally a quoted title

Example:

![RUNOOB icon](http://static.runoob.com/images/runoob-logo.png)

Markdown cannot set image width and height. Use a normal `<img>` tag if needed.

## Markdown tables

Use `|` to separate cells and `-` to separate the header from other rows.

```markdown
|  Header   | Header  |
|  ----  | ----  |
| Cell  | Cell |
| Cell  | Cell |
```

| Header | Header |
| ------ | ------ |
| Cell | Cell |
| Cell | Cell |

Alignment:

- `-:` right align
- `:-` left align
- `:-:` center align

| Left | Right | Center |
| :----- | -----: | :------: |
| Cell | Cell | Cell |
| Cell | Cell | Cell |
