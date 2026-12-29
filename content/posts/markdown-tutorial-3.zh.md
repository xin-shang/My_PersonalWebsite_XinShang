---
title: Block利器 -- Markdown教程（3）
date: 2020-12-02 00:36:40
categories: 工具
tags: Markdown
---



# Block利器 -- Markdown教程（3）



## 前言

这次教程 -- Markdown的基础语法



## Markdown代码

### 代码片段

如果是段落上的一个函数或片段的代码可以用反引号把它包起来（**`**）

格式：

```markdown
`printf()`函数
```

显示结果：

`printf()`函数

### 代码区块：

用（**```**）来表示代码区块, 并指定一种语言（也可以不指定）

格式：

```Markdown
​```
$(document).ready(function () {
    alert('RUNOOB');
});
​```
```

显示结果：

```javascript
$(document).ready(function () {
    alert('RUNOOB');
});
```



## Markdown链接

### 连接使用方式一

格式：

```markdown
[链接名称](链接地址)
```

显示结果：

```markdown
这是一个链接 [菜鸟教程](https://www.runoob.com)
```

这是一个链接 [菜鸟教程](https://www.runoob.com)



### 连接使用方式二

格式：

```markdown
<链接地址>
```

显示结果：

```markdown
<https://www.runoob.com>
```

<https://www.runoob.com>



### 连接使用方式三（高级链接）

我们可以通过变量来设置一个链接，变量赋值在文档末尾进行。

格式：

```markdown
这个链接用 1 作为网址变量 [Google][1]
这个链接用 runoob 作为网址变量 [Runoob][runoob]
然后在文档的结尾为变量赋值（网址）

  [1]: http://www.google.com/
  [runoob]: http://www.runoob.com/
```

显示结果：

这个链接用 1 作为网址变量 [Google][1]
这个链接用 runoob 作为网址变量 [Runoob][runoob]
然后在文档的结尾为变量赋值（网址）

[1]: http://www.google.com/
[runoob]: http://www.runoob.com/



## Markdown图片

Markdown 图片语法格式如下：

```markdown
![alt 属性文本](图片地址)

![alt 属性文本](图片地址 "可选标题")
```

- 开头一个感叹号 !
- 接着一个方括号，里面放上图片的替代文字
- 接着一个普通括号，里面放上图片的网址，最后还可以用引号包住并加上选择性的 'title' 属性的文字。

使用实例：

```markdown
![RUNOOB 图标](http://static.runoob.com/images/runoob-logo.png)

![RUNOOB 图标](http://static.runoob.com/images/runoob-logo.png "RUNOOB")
```

显示结果：

![RUNOOB 图标](http://static.runoob.com/images/runoob-logo.png)

![RUNOOB 图标](http://static.runoob.com/images/runoob-logo.png "RUNOOB")

当然，你也可以像网址那样对图片网址使用变量:

```markdown
这个链接用 1 作为网址变量 [RUNOOB][1].
然后在文档的结尾为变量赋值（网址）

[1]: http://static.runoob.com/images/runoob-logo.png
```

显示结果如下：

这个链接用 1 作为网址变量 [RUNOOB][1].
然后在文档的结尾为变量赋值（网址）

[1]: http://static.runoob.com/images/runoob-logo.png



Markdown 还没有办法指定图片的高度与宽度，如果你需要的话，你可以使用普通的 <img> 标签。

```markdown
<img src="http://static.runoob.com/images/runoob-logo.png" width="50%">
```

显示结果如下：

<img src="http://static.runoob.com/images/runoob-logo.png" width="50%">



## Markdown表格

Markdown 制作表格使用 （**|**） 来分隔不同的单元格，使用（**-** ）来分隔表头和其他行。

语法格式如下：

```markdown
|  表头   | 表头  |
|  ----  | ----  |
| 单元格  | 单元格 |
| 单元格  | 单元格 |
```

显示结果如下：

| 表头   | 表头   |
| ------ | ------ |
| 单元格 | 单元格 |
| 单元格 | 单元格 |



**我们可以设置表格的对齐方式：**

- **`-:`**设置内容和标题栏居右对齐。
- **`:-`** 设置内容和标题栏居左对齐。
- **`:-:`** 设置内容和标题栏居中对齐。

实例如下：

```markdown
| 左对齐 | 右对齐 | 居中对齐 |
| :-----| ----: | :----: |
| 单元格 | 单元格 | 单元格 |
| 单元格 | 单元格 | 单元格 |
```

显示结果如下：

| 左对齐 | 右对齐 | 居中对齐 |
| :----- | -----: | :------: |
| 单元格 | 单元格 |  单元格  |
| 单元格 | 单元格 |  单元格  |

