---
title: "Column space: linear combination、span、そして rank"
date: 2026-07-03 17:29:29 +0900
slug: "Column-space-linear-combination-span-그리고-rank"
lang: ja-JP
categories: ["線形代数学"]
tags: ["RANK", "線形代数", "SPAN", "線形結合", "linearly independent"]
excerpt: "本記事では、column space を理解するのに必要な linear combination、span、そして rank について見ていく。さらに、意味のあるさまざまな行列についても見ていく。"
---

本記事では、column space を理解するのに必要な linear combination、span、そして rank について見ていく。

さらに、意味のあるさまざまな行列についても見ていく。

## Linear combination (線形結合)

Linear combination とは、各ベクトルをスカラー倍して足し合わせたものである。

$$
\sum^{N}_{i=1} a_i \underline{v}_i
$$

Linear combination の意味は、与えられたベクトルにスカラーを掛けて足すことで、それらのベクトルが <strong>span する部分空間</strong>の中で新しいベクトルを表現する方法だということである。

## Span

ベクトルが span する空間とは何だろうか？  
次の例を見てみよう。

ベクトル x、y、z があるとする。

$$
\underline{x} = \begin{bmatrix} 1 \\ 0 \\ 0 \end{bmatrix}, \underline{y} = \begin{bmatrix} 0 \\ 1 \\ 0 \end{bmatrix}, \underline{z} = \begin{bmatrix} 0 \\ 0 \\ 1 \end{bmatrix}
$$

それぞれを 3 次元座標上の点と考えると、スカラー倍によって 3 次元座標上のすべての点を表現できる。  
これを linear combination で表すと次のようになる。

$$
\underline{v} = a_1 \underline{x} + a_2 \underline{y} + a_3 \underline{z} = \begin{bmatrix} v_1 \\ v_2 \\ v_3 \end{bmatrix}
$$

ベクトル $$v$$ が表せる範囲を可視化すると次のようになる。

![](/assets/img/posts/5/01.png){: width="269" height="227" }

このように、<strong>既存のベクトルの linear combination によってあるベクトルを表現できるとき、そのベクトルは span されると表現する。</strong>  
ベクトルを積み重ねると行列になるので、行列にも span の概念を使う。  
このとき、行列 A が span する範囲は $$C(A)$$ または $$range(A)$$ と表す。

ただし、常にすべてのベクトルの情報が保たれるわけではない。  
ベクトルの span は、通過する行列の column 数と関係がある。特に、上で扱ったベクトル x、y、z のように linearly independent (線形独立) なベクトルどうしで linear combination をとってこそ、次元の情報がすべて表現される。

## Linearly independent?

Linearly independent の定義は次のとおりである。

0 ベクトルではない N 個のベクトル $$v_i$$ に対して、

$$
a_1 \underline{v}_1 + a_2 \underline{v}_2 + \cdots + a_N \underline{v}_N = 0
$$

上の式を満たす linear combination の係数 $$a_i$$ が $$a_1 = a_2 = \cdots = a_N =0$$ であれば、ベクトルは linearly independent である。

どういう意味かというと、あるベクトルをスカラー倍しても他のベクトルを得られないとき、linearly independent だということだ。

Linearly independent の代表的な例が orthogonal vector (直交ベクトル) である。

ちなみに、あるベクトルがある空間を構成するのに不可欠な要素となるとき、そのベクトルを基底ベクトルと呼ぶ。

## Rank

Rank は、行列が持つ linearly independent な column (または row) の数である。

次の例を見ながら理解しよう。  
1\. 行列 A の rank は $$rank(A)=1$$ である。

$$
A = \begin{bmatrix} 1 & 2 & 3 \\ 0 & 0 & 0 \\ 0 & 0 & 0 \end{bmatrix}
$$

2\. 行列 B の rank は $$rank(B)=2$$ である。

$$
B = \begin{bmatrix} 1 & 0 & 3 \\ 0 & 2& 0 \\ 0 & 0 & 0 \end{bmatrix}
$$

3\. 行列 C の rank は $$rank(C)=3$$ である。

$$
C = \begin{bmatrix} 1 & 0 & 0 \\ 0 & 2 & 0 \\ 0 & 0 & 3 \end{bmatrix}
$$

少し感覚がつかめただろうか？  
どのベクトルをスカラー倍しても他のベクトルを表現できないなら、linearly independent である。  
Linearly independent なベクトルがいくつあるかを数えれば、それがまさに行列の rank である。

次は rank の性質と用語の整理である。

### Rank の性質

1\. $$rank(A)=rank(A^\top)$$  
Column どうしが linearly independent なら、転置すると column が row に変わるが、その過程で linearly independent であることが保たれるため、成り立つ。  
次の例を見てみよう。

$$
\begin{bmatrix} 1 & 0 \\ 2 & 1 \\ 3 & 2 \end{bmatrix} = {\begin{bmatrix} 1 & 2 & 3 \\ 0 & 1 & 2 \end{bmatrix}}^\top
$$

上の式から $$rank(A)=rank(A^\top)$$ であることがわかる。

### Rank を扱うときによく使われる用語の整理

2\. full row rank  
row の数 &lt; column の数のとき、$$rank(A) = n(A_\text{row})$$

3\. full column rank  
row の数 &gt; column の数のとき、$$rank(A) = n(A_\text{col})$$

4\. full rank (square matrix のとき)  
row の数 = column の数のとき、$$rank(A) = n(A_\text{col}) = n(A_\text{row})$$

5\. rank deficient  
row の数 = column の数のとき、$$rank(A) < n(A_\text{row}) \,\, \text{or} \,\, rank(A) < n(A_\text{col})$$

## さまざまな行列

### 1. 単位行列 (identity matrix)

ある行列 A に対して、

$$
AI=A
$$

となる行列 $$I$$ を単位行列と呼ぶ。

### 2. 逆行列 (inverse matrix)

ある行列 A に対して、掛けると単位行列 ($$I$$) になる行列を逆行列という。

$$
AA^{-1}=I
$$

### 3. 対角行列 (diagonal matrix)

ある行列 A について、0 でない要素が行列の対角成分に 1 つ以上ある行列を対角行列 ($$D$$) と呼ぶ。

$$
\underline{v}=\begin{bmatrix}v_1\\v_2\\v_3\end{bmatrix}, \quad D = \text{diag}(\underline{v}) = \begin{bmatrix} v_1 & 0 & 0 \\ 0 & v_2 & 0 \\ 0 & 0 & v_3 \end{bmatrix}
$$

このようなものも対角行列である

$$
\begin{bmatrix} 0 & 0 \\ 0 & 1 \end{bmatrix}
$$

### 4. 正方行列 (square matrix)

ある行列 A について、row と column の数が同じ行列を正方行列と呼ぶ。  
ex. (n x n) matrix

### 5. 直交行列 (orthogonal matrix)

正方行列 A について、各 <strong>column vector が互いに直交し、大きさが 1</strong> である行列を直交行列 ($$Q$$) という。

ここで、大きさが 1 であることに注目しよう。  
$$QQ^{-1}=I$$ であり、かつ Q の column vector の大きさがそれぞれ 1 である。

行列の積は、順に行と列の内積である。  
列どうしの内積は 0 なので、次が成り立つ。($$Q^\top Q=I$$)

このとき、両辺に $$Q^{-1}$$ を掛けると、

$$
Q^\top=Q^{-1}
$$

という結果が導かれる。

この結果には、計算が複雑な逆行列を転置行列に置き換えられるという利点がある。

## まとめ

本記事では、行列の線形変換の観点でとても重要な column space について見てきた。  
これらの概念は線形代数学で最も重要な基礎なので、必ず理解してから先に進む必要がある。

次の記事では、解を求めるために null space と行列の線形変換の計算について見ていく。
