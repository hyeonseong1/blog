---
title: "Column space：linear combination、span 与 rank"
date: 2026-07-03 17:29:29 +0900
slug: "Column-space-linear-combination-span-그리고-rank"
lang: zh-CN
categories: ["线性代数"]
tags: ["RANK", "线性代数", "SPAN", "线性组合", "linearly independent"]
excerpt: "本文将介绍理解 column space 所需的 linear combination、span 和 rank。此外还会介绍几种有意义的矩阵。Linear combination 是指将各个向量乘以标量后相加。"
---

本文将介绍理解 column space 所需的 linear combination、span 和 rank。

此外还会介绍几种有意义的矩阵。

## Linear combination (线性组合)

Linear combination 是指将各个向量乘以标量后相加。

$$
\sum^{N}_{i=1} a_i \underline{v}_i
$$

Linear combination 的含义是，通过给定向量乘以标量再相加，在这些向量所 <strong>span 的子空间</strong>内表示新的向量。

## Span

向量所 span 的空间是什么？  
来看下面的例子。

假设有向量 x、y、z。

$$
\underline{x} = \begin{bmatrix} 1 \\ 0 \\ 0 \end{bmatrix}, \underline{y} = \begin{bmatrix} 0 \\ 1 \\ 0 \end{bmatrix}, \underline{z} = \begin{bmatrix} 0 \\ 0 \\ 1 \end{bmatrix}
$$

如果把它们各自看作三维坐标中的点，就可以通过标量倍数表示三维坐标中的所有点。  
用 linear combination 表示如下。

$$
\underline{v} = a_1 \underline{x} + a_2 \underline{y} + a_3 \underline{z} = \begin{bmatrix} v_1 \\ v_2 \\ v_3 \end{bmatrix}
$$

将向量 $$v$$ 能够表示的范围可视化，如下所示。

![](/assets/img/posts/5/01.png){: width="269" height="227" }

像这样，<strong>如果某个向量可以用已有向量的 linear combination 表示，就说它在这些向量的 span 中。</strong>  
把向量堆叠起来就是矩阵，所以矩阵也使用 span 的概念。  
此时，矩阵 A 所 span 的范围记作 $$C(A)$$ 或 $$range(A)$$。

不过，并不总能保留所有向量的信息。  
向量的 span 与所经过矩阵的 column 数量有关。特别是，只有像上面的向量 x、y、z 那样 linearly independent (线性无关) 的向量做 linear combination，才能完整表达维度信息。

## Linearly independent?

Linearly independent 的定义如下。

对于 N 个非零向量 $$v_i$$，

$$
a_1 \underline{v}_1 + a_2 \underline{v}_2 + \cdots + a_N \underline{v}_N = 0
$$

如果满足上式的 linear combination 系数 $$a_i$$ 为 $$a_1 = a_2 = \cdots = a_N =0$$，则这些向量 linearly independent。

意思是说，对某个向量做标量倍数也得不到其他向量时，才是 linearly independent。

Linearly independent 的代表性例子是 orthogonal vector (正交向量)。

顺便一提，如果某个向量是构成某个空间的必要成分，就称它为基向量。

## Rank

Rank 是矩阵中 linearly independent 的 column (或 row) 的数量。

我们通过下面的例子来理解。  
1\. 矩阵 A 的 rank 为 $$rank(A)=1$$。

$$
A = \begin{bmatrix} 1 & 2 & 3 \\ 0 & 0 & 0 \\ 0 & 0 & 0 \end{bmatrix}
$$

2\. 矩阵 B 的 rank 为 $$rank(B)=2$$。

$$
B = \begin{bmatrix} 1 & 0 & 3 \\ 0 & 2& 0 \\ 0 & 0 & 0 \end{bmatrix}
$$

3\. 矩阵 C 的 rank 为 $$rank(C)=3$$。

$$
C = \begin{bmatrix} 1 & 0 & 0 \\ 0 & 2 & 0 \\ 0 & 0 & 3 \end{bmatrix}
$$

有点感觉了吗？  
如果任何向量乘以标量都无法表示其他向量，就是 linearly independent。  
数一数有多少个 linearly independent 的向量，这个数就是矩阵的 rank。

接下来整理 rank 的性质和术语。

### Rank 的性质

1\. $$rank(A)=rank(A^\top)$$  
如果 column 之间 linearly independent，转置后 column 变为 row，而在这一过程中 linearly independent 的性质得以保留，因此成立。  
来看下面的例子。

$$
\begin{bmatrix} 1 & 0 \\ 2 & 1 \\ 3 & 2 \end{bmatrix} = {\begin{bmatrix} 1 & 2 & 3 \\ 0 & 1 & 2 \end{bmatrix}}^\top
$$

由上式可知 $$rank(A)=rank(A^\top)$$。

### 与 rank 相关的常用术语

2\. full row rank  
当 row 数 &lt; column 数时，$$rank(A) = n(A_\text{row})$$

3\. full column rank  
当 row 数 &gt; column 数时，$$rank(A) = n(A_\text{col})$$

4\. full rank (square matrix 时)  
当 row 数 = column 数时，$$rank(A) = n(A_\text{col}) = n(A_\text{row})$$

5\. rank deficient  
当 row 数 = column 数时，$$rank(A) < n(A_\text{row}) \,\, \text{or} \,\, rank(A) < n(A_\text{col})$$

## 各种矩阵

### 1. 单位矩阵 (identity matrix)

对于某个矩阵 A，

$$
AI=A
$$

满足上式的矩阵 $$I$$ 称为单位矩阵。

### 2. 逆矩阵 (inverse matrix)

对于某个矩阵 A，与其相乘得到单位矩阵 ($$I$$) 的矩阵称为逆矩阵。

$$
AA^{-1}=I
$$

### 3. 对角矩阵 (diagonal matrix)

对于某个矩阵 A，若矩阵的对角线上有 1 个以上的非零元素，则称之为对角矩阵 ($$D$$)。

$$
\underline{v}=\begin{bmatrix}v_1\\v_2\\v_3\end{bmatrix}, \quad D = \text{diag}(\underline{v}) = \begin{bmatrix} v_1 & 0 & 0 \\ 0 & v_2 & 0 \\ 0 & 0 & v_3 \end{bmatrix}
$$

这样的也是对角矩阵

$$
\begin{bmatrix} 0 & 0 \\ 0 & 1 \end{bmatrix}
$$

### 4. 方阵 (square matrix)

对于某个矩阵 A，row 与 column 数量相同的矩阵称为方阵。  
ex. (n x n) matrix

### 5. 正交矩阵 (orthogonal matrix)

对于方阵 A，若各 <strong>column vector 相互正交且大小为 1</strong>，则称之为正交矩阵 ($$Q$$)。

请注意这里大小为 1。  
$$QQ^{-1}=I$$，并且 Q 的每个 column vector 的大小均为 1。

矩阵乘法依次就是行与列的内积。  
由于不同列之间的内积为 0，因此下式成立。($$Q^\top Q=I$$)

此时，两边同时乘以 $$Q^{-1}$$，

$$
Q^\top=Q^{-1}
$$

就得到这个结果。

这一结果的好处是，可以用转置矩阵代替计算复杂的逆矩阵。

## 结语

本文介绍了从矩阵线性变换的角度来看非常重要的 column space。  
这些概念是线性代数中最重要的基础，务必理解后再往下学习。

下一篇文章将介绍用于求解的 null space 以及矩阵的线性变换计算。
