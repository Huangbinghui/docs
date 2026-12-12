---
title: dd
categories:
  - 工具
date: '2025-06-30'
description: dd 命令使用
---
一、 Mac下将ISO写入U盘可使用命令行工具dd，操作如下：

1、找出U盘挂载的路径，使用如下命令：diskutil list
2、将U盘unmount（将N替换为挂载路径）：diskutil unmountDisk /dev/disk[N]
3、写入U盘：sudo dd if=iso路径 of=/dev/rdisk[N] bs=1m  rdisk 中加入r可以让写入速度加快
