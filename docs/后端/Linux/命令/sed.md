---
title: sed
categories:
  - 后端
date: '2025-06-30'
description: sed 命令使用
---
# 简介

sed编辑器被称作流编辑器(stream editor) ,和普通的交互式文本编辑器恰好相反。之所以称为流编辑器是因为在使用编辑器处理数据之前基于预先提供的一组规则来编辑数据流。与交互式文本编辑器(比如vim)相比 ,不同于用键盘命令来交互式地插入、删除或替换数据中的文本。

sed编辑器会执行下列操作。

1.   一次从输入中读取一行数据。 
2.   根据所提供的编辑器命令匹配数据。 
3.   按照命令修改流中的数据。 
4.   将新的数据输出到STDOUT。
5.   重复这个过程。

sed命令的格式如下。 
`sed options script file`

选项允许你修改sed命令的行为,可以使用的选项已在下表中列出。

| 选  项    | 描  述                                              |
| --------- | --------------------------------------------------- |
| -e script | 在处理输入时,将script中指定的命令添加到已有的命令中 |
| -f file   | 在处理输入时,将file中指定的命令添加到已有的命令中   |
| -n        | 不产生命令输出,使用print命令来完成输出              |

script参数指定了应用于流数据上的单个命令。如果需要用多个命令,要么使用-e选项在命令行中指定, 要么使用-f选项在单独的文件中指定。

### 基本使用

#### 命令行定义sed命令

默认情况下,sed编辑器会将指定的命令应用到STDIN输入流上。这样你可以直接将数据通过管道输入sed编辑器处理。这里有个简单的示例。

```shell
$ echo "This is a test" | sed 's/test/big test/'
This is a big test
$
```

这个例子在sed编辑器中使用了s命令(substitute)。s命令会用斜线间指定的第二个文本字符串来替换第一个文本字符串模式。

sed最大优势就是可以流式处理文件

```shell
$ cat data1.txt The quick brown fox jumps over the lazy dog. 
The quick brown fox jumps over the lazy dog. 
The quick brown fox jumps over the lazy dog. 
The quick brown fox jumps over the lazy dog. 
$ sed 's/dog/cat/' data1.txt
The quick brown fox jumps over the lazy cat. 
The quick brown fox jumps over the lazy cat. 
The quick brown fox jumps over the lazy cat. 
The quick brown fox jumps over the lazy cat. 
$
```

#### 使用多个命令

要在sed命令行上执行多个命令时,只要用-e选项就可以了。

```shell
$ sed -e 's/brown/green/; s/dog/cat/' data1.txt The quick green fox jumps over the lazy cat. 
The quick green fox jumps over the lazy cat. 
The quick green fox jumps over the lazy cat. 
The quick green fox jumps over the lazy cat. 
$
```

#### 从文件中读取命令

在sed命令中用-f选项来指定文件。

```shell
$ cat script1.sed 
s/brown/green/
s/fox/elephant/ 
s/dog/cat/ 
$ sed -f script1.sed data1.txt
The quick green elephant jumps over the lazy cat. 
The quick green elephant jumps over the lazy cat. 
The quick green elephant jumps over the lazy cat. 
The quick green elephant jumps over the lazy cat. 
$
```

## Sed基础

### 更多替换选项

替换命令在替换多行中的文本时能正常工作,但默认情况下它只替换每行中出现的第一处。
要让替换命令能够替换一行中不同地方出现的文本必须使用替换标记(substitution flag) 。替换标记会在替换命令字符串之后设置。

`s/pattern/replacement/flags`

有4种可用的替换标记: 

*   数字,表明新文本将替换第几处模式匹配的地方; 
*    g,表明新文本将会替换所有匹配的文本; 
*    p,表明原先行的内容要打印出来; 
*    w file,将替换的结果写到文件中。

p替换标记会打印与替换命令中指定的模式匹配的行。这通常会和sed的-n选项一起使用。

```shell
$ cat data5.txt
This is a test line. 
This is a different line. 
$
$ sed -n 's/test/trial/p' data5.txt
This is a trial line. 
$
```

-n选项将禁止sed编辑器输出。但p替换标记会输出修改过的行。 将二者配合使用的效果就是只输出被替换命令修改过的行。

w替换标记会产生同样的输出,不过会将输出保存到指定文件中。

```shell
$ sed 's/test/trial/w test.txt' data5.txt
This is a trial line. 
This is a different line. 
$
$ cat test.txt
This is a trial line. 
$
```

有时你会在文本字符串中遇到一些不太方便在替换模式中使用的字符。Linux中一个常见的例子就是正斜线(/) 。

例如`$ sed 's/\/bin\/bash/\/bin\/csh/' /etc/passwd`看起来非常不直观

要解决这个问题,sed编辑器允许选择其他字符来作为替换命令中的字符串分隔符:

` $ sed 's!/bin/bash!/bin/csh!' /etc/passwd`

### 使用地址(行寻址)

默认情况下,在sed编辑器中使用的命令会作用于文本数据的所有行。如果只想将命令作用于特定行或某些行,则必须用行寻址(line addressing) 。

在sed编辑器中有两种形式的行寻址:

*   以数字形式表示行区间
*   用文本模式来过滤出行

两种形式都使用相同的格式来指定地址: 

`[address]command` 

也可以将特定地址的多个命令分组:

```shell
address {
    command1
    command2
    command3
}
```

#### 数字方式寻址

sed编辑器会将文本流中的第一行编号为1,然后继续按顺序为接下来的行分配行号。 
在命令中指定的地址可以是单个行号, 或是用起始行号、 逗号以及结尾行号指定的一定区间范围内的行。这里有个sed命令作用到指定行号的例子。

```shell
$ sed '2s/dog/cat/' data1.txt
The quick brown fox jumps over the lazy dog
The quick brown fox jumps over the lazy cat
The quick brown fox jumps over the lazy dog
The quick brown fox jumps over the lazy dog
$
```

sed编辑器只修改地址指定的第二行的文本。这里有另一个例子,这次使用了行地址区间。 

```shell
$ sed '2,3s/dog/cat/' data1.txt
The quick brown fox jumps over the lazy dog
The quick brown fox jumps over the lazy cat
The quick brown fox jumps over the lazy cat
The quick brown fox jumps over the lazy dog
$
```

如果想将命令作用到文本中从某行开始的所有行,可以用特殊地址——美元符。 

```shell
$ sed '2,$s/dog/cat/' data1.txt
The quick brown fox jumps over the lazy dog
The quick brown fox jumps over the lazy cat
The quick brown fox jumps over the lazy cat
The quick brown fox jumps over the lazy cat
$
```

#### 使用文本模式过滤器

sed编辑器允许指定文本模式来过滤出命令要作用的行。格式如下: `/pattern/command`

举个例子,如果你想只修改用户Samantha的默认shell,可以使用sed命令。 

```shell
$ grep Samantha /etc/passwd
Samantha:x:502:502::/home/Samantha:/bin/bash
$
$ sed '/Samantha/s/bash/csh/' /etc/passwd
root:x:0:0:root:/root:/bin/bash
bin:x:1:1:bin:/bin:/sbin/nologin
[...]
Christine:x:501:501:Christine B:/home/Christine:/bin/bash
Samantha:x:502:502::/home/Samantha:/bin/csh
Timothy:x:503:503::/home/Timothy:/bin/bash
$
```

其中的pattern可以是正则表达式

#### 命令组合

如果需要在单行上执行多条命令,可以用花括号将多条命令组合在一起。sed编辑器会处理地址行处列出的每条命令。

```shell
$ sed '2{ 
> s/fox/elephant/
> s/dog/cat/ > 
}' data1.txt
The quick brown fox jumps over the lazy dog. 
The quick brown elephant jumps over the lazy cat. 
The quick brown fox jumps over the lazy dog. 
The quick brown fox jumps over the lazy dog. 
$
```

### 删除行

