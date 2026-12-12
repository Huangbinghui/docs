---
title: openssl
categories:
  - 工具
date: '2025-06-30'
description: OpenSSL 使用指南
---
## openssl生成RSA秘钥证书

**2.1 生成RSA私钥(无加密)**

```shell
openssl genrsa -out rsa_private.key 2048
```

**2.2 生成RSA公钥**

```shell
openssl rsa -in rsa_private.key -pubout -out rsa_public.key
```

**生成RSA私钥(使用aes256加密)**

```shell
openssl genrsa -aes256 -passout pass:111111 -out rsa_aes_private.key 2048
```

其中 passout 代替shell 进行密码输入，否则会提示输入密码；

生成加密后的内容如：

```text
-----BEGIN RSA PRIVATE KEY-----
Proc-Type: 4,ENCRYPTED
DEK-Info: AES-256-CBC,5584D000DDDD53DD5B12AE935F05A007
Base64 Encoded Data
-----END RSA PRIVATE KEY-----
```

此时若**生成公钥**，需要提供密码

```shell
openssl rsa -in rsa_aes_private.key -passin pass:111111 -pubout -out rsa_public.key
```

其中 passout 代替shell 进行密码输入，否则会提示输入密码；



