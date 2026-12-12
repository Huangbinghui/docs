---
title: TypeScript
categories:
  - 前端
date: '2026-03-05'
description: TypeScript 学习笔记
---
# 类型声明

```typescript
let s:string
let a:number

function sum(x:number, y:number):number{
  return x + y
}

```

# 类型推断

TS 会根据我们的代码，进行类型推导，例如：

```typescript
let d = -99 // 类型推断为 number
d = false // 报错
```

# 类型总览

Js里的基础类型：number、string、boolean、null、undefined、bigint、symbol、object

TS 类型包含所有 JS 基础类型，除此之外还有新增的 6 个类型：any、unknown、never、void、tuple、enum，还有 2 摘用于定义对象的类型：type、interface

```typescript
let s :string // TS 官方推荐写法
let s1 :String // 会自动装箱成string对象

s = new String("123") // 报错

console.log(s) // string
console.log(s1) // Object
```

# 常用类型

## any

any 的含义是任意类型，一点变量被定义为 any，就意味着放弃对变量的类型检查

```typescript
let a: any
let b // any 类型
```

any类型的变量，可以赋值给任意类型的对象。

```typescript
let a: any
a=false
let x: string
x=a // 不报错
```

## unknown

不确定的数据类型，

```typescript
let a: unknown
a=1
a=flase
let x: string
x=a // 报错

a='string'
x=a // 报错

if (typeof a ===  'string'){
  x=a // 不报错
}
```

## never

返回 never 的函数不能具有可访问的终结点。不用 never 限制变量类型，一般是 TS 自动推断出来的，也可以用于限制函数的返回值。

## void

返回空，限制函数返回值不返回数据。undefined 是 void 可以接受的一种“空”。

## object

```ts
let a:object // 能存储的是「非原始类型」，推荐写法
let b:Object // 能存储可以调用到 Object 方法的类型，null 和 undefined 都能赋值。

a = {}
a = {name:'tom'}
a = [1,2,3,4,5,6]
a = function(){}
a = new String()
class Person {}
a = new Persion

b = 1
b = true
b = 'hello'

// 一般定义方法
let person: {name:string, age:numer}
let person: {
  name:string
  age:numer
}
person = {name:'tom',age:18}

let person: {name:string, age?:numer} // ? 代表可选属性，可以不赋值

let person: {
  name:string
  age:numer
  [key:string]:any // 索引签名，可以增加任意数量的属性
}

```

```ts
let count : (a:number,b:number) => number

count = function(x,y) { // 不用写类型签名
	return x + y
}
count = (a,b) => { return a+b }
```

## tuple

元组，特殊类型的数组，tuple不是关键字。

```ts
let tuple = [string,number]
```

## enum

```ts
enum Direction {
  UP,
  DOWN,
  LEFT,
  RIGHT
}

enum Direction {
  UP=5,// 改属性值
  DOWN,
  LEFT,
  RIGHT
} 

enum Direction {
  UP= 'up',
  DOWN= 'down',
  LEFT= 'left',
  RIGHT= 'right'
} // 字符串枚举
---------------------------
const enum Direction {
  UP,
  DOWN,
  LEFT,
  RIGHT
}

console.log(Direction.UP)
编译成的 JS 为
console.log(0)
```

## type

自定义对象类型

```ts
type Status = number | string
function printStatus(data:Status){
  console.log(data)
}

type Gender = '男' ｜ '女' // 联合类型

type Area = {
  height: number,
  width: number
}

type Address = {
	num: number,
  cell: number,
  room: string
}

type House = Area & Address // 交叉类型

const house : House ={
  height:100,
  width:100,
  num: 3,
  cell: 2,
  room: '1601'
}

```

## 特殊情况

```ts
type func = () => void

const f1:func = function() {
  return 66 // 不会报错
}

// 为保证如下代码成立
const src = [1,2,3]
const dst = [0]
src.forEach((el)=>dst.push(el)) // dst.push()返回是 number，如果严格限制，就不能省略{}了。
```

