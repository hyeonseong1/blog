---
title: "グラム・シュミットの直交化 (Gram-Schmidt Orthogonalization)"
date: 2026-07-25 19:10:06 +0900
slug: "그람-슈미츠-직교화-Gram-Schmidt-Orthogonalization-QR-분해"
lang: ja-JP
categories: ["線形代数学"]
tags: ["Orthogonal", "線形代数", "orthonormal", "グラム・シュミットの直交化", "直交ベクトル", "直交行列"]
excerpt: "本記事では、ベクトルを直交させる方法であるグラム・シュミットの直交化について見ていく。この方法は、この後の QR 分解のように、行列を扱いやすい形にする数学的手法に使われる。その理由は、直交行列は転置すると逆行列になるからである。(ただし、ベクトルの大きさが 1 でなければならない)"
---

本記事では、ベクトルを直交させる方法であるグラム・シュミットの直交化について見ていく。  
この方法は、この後の QR 分解のように、行列を扱いやすい形にする数学的手法に使われる。

## 直交がなぜ重要なのか？

その理由は、<span class="ul">直交行列は転置すると逆行列になるから</span>である。(ただし、ベクトルの大きさが 1 でなければならない)  
実際の実験や作業などで扱う行列は、小数だったり要素が非常に多かったりとさまざまな理由で、逆行列を求めるのが難しいか不可能である。  
(実際、ガウス・ジョルダンの消去法は $$\mathcal O(n^3)$$ の計算コストを必要とする。)  
そのため、orthonormal vector を行または列に持つ orthogonal matrix は非常に有用である。  
<strong>orthonormal vector:</strong> 大きさが 1 で直交するベクトル  
<strong>orthogonal matrix:</strong> orthonormal vector を要素に持つ行列

## グラム・シュミットの直交化

まず公式を見てから原理を把握しよう。  
Linearly independent な互いに異なる $$N$$ 次元実数ベクトルが $$\{\vec{a}_1,\vec{a}_2,\vec{a}_3,\vec{a}_4,\vec{a}_5\}\in\mathbb{R}^N$$ あるとする。  
グラム・シュミットの直交化は、linearly independent なベクトルを互いに直交させる手法なので、基準が必要である。

### 1. 基準を決める

$$
\vec{v_1}=\vec{a_1}.
$$

### 2. Invertible な変換

$$
\vec{v_2}=\vec{a_2}-\left(\vec{a_2}^\top \frac{ \vec{v_1} }{\| \vec{v_1} \|}\right) \frac{\vec{v_1} }{\| \vec{v_1} \|},
$$

ここで $$\left(\vec{a_2}^\top\frac{ \vec{v_1} }{\vert \vec{v_1} \vert }\right)$$ は大きさを決め、$$\frac{ \vec{v_1} }{\vert \vec{v_1} \vert }$$ は方向を決める。  
次のように整理して使う。

$$
\vec{v_2}=\vec{a_2}-\left(\vec{a_2}^\top \frac{ \vec{v_1} }{\| \vec{v_1} \|^2}\right)\vec{v_1}.
$$

(参考：Norm は 2-norm を意味する。)

### 3. 残りと垂直なベクトルを見つける

$$\vec{v_1}$$、$$\vec{v_2}$$ は互いに垂直なので、これらのベクトルが span する一つの平面を考えられる。  
すると、$$\vec{v_3}$$ はその平面と垂直なベクトルにすればよい。

$$
\begin{align} 
\vec{v_3}&=\vec{a_3}-V(V^\top V)^{-1}V^\top\vec{a_3}\\ 
&=\begin{bmatrix}\vec{v_1} & \vec{v_2}\end{bmatrix}\left(\begin{bmatrix}\vec{v_1}^\top \\ \vec{v_2}^\top\end{bmatrix}\begin{bmatrix}\vec{v_1} & \vec{v_2}\end{bmatrix}\right)^{-1}\begin{bmatrix}\vec{v_1}^\top \\ \vec{v_2}^\top\end{bmatrix}\vec{a_3}\\ 
&=\vec{a_3}-\begin{bmatrix}\vec{v_1} & \vec{v_2}\end{bmatrix}\left(\begin{bmatrix}\|\vec{v_1}\|^2 & 0 \\ 0 & \|\vec{v_2}\|^2\end{bmatrix}\right)^{-1}\begin{bmatrix}\vec{v_1}^\top \\ \vec{v_2}^\top\end{bmatrix}\vec{a_3}\\ 
&=\vec{a_3}-\begin{bmatrix}\vec{v_1} & \vec{v_2}\end{bmatrix}\left(\begin{bmatrix}\frac{1}{\|\vec{v_1}\|^2} & 0 \\ 0 & \frac{1}{\|\vec{v_2}\|^2}\end{bmatrix}\right)\begin{bmatrix}\vec{v_1}^\top \\ \vec{v_2}^\top\end{bmatrix}\vec{a_3}\\ 
&=\vec{a_3}-\begin{bmatrix}\frac{\vec{v_1}}{\| \vec{v_1} \|^2} & \frac{\vec{v_2}}{\| \vec{v_2} \|^2} \end{bmatrix}\begin{bmatrix}\vec{v_1}^\top \\ \vec{v_2}^\top\end{bmatrix}\vec{a_3}\\ 
&=\vec{a_3}-\frac{\vec{a_3}^\top \vec{v_1}}{\|\vec{v_1}\|^2}\vec{v_1} -\frac{\vec{a_3}^\top \vec{v_2}}{\|\vec{v_2}\|^2}\vec{v_2} 
\end{align}.
$$

残りも上と同じように求められる。

$$
\vec{v_4}=\vec{a_4}-\frac{\vec{a_4}^\top \vec{v_1} }{ \|\vec{v_1}\|^2 } -\frac{\vec{a_4}^\top \vec{v_2} }{ \|\vec{v_2}\|^2 } -\frac{\vec{a_4}^\top \vec{v_3} }{ \|\vec{v_3}\|^2 }.
$$

$$
\vec{v_5}=\vec{a_5}-\frac{\vec{a_5}^\top \vec{v_1} }{ \|\vec{v_1}\|^2 } -\frac{\vec{a_5}^\top \vec{v_2} }{ \|\vec{v_2}\|^2 } -\frac{\vec{a_5}^\top \vec{v_3} }{ \|\vec{v_3}\|^2 } -\frac{\vec{a_5}^\top \vec{v_4} }{ \|\vec{v_4}\|^2 }.
$$

### 4. 大きさ=1 に正規化

$$
\vec{q_1}=\frac{\vec{v_1}}{\|\vec{v_1}\|}, \\ \vec{q_2}=\frac{\vec{v_2}}{\|\vec{v_2}\|}, \\ \vec{q_3}=\frac{\vec{v_3}}{\|\vec{v_3}\|}, \\ \vec{q_4}=\frac{\vec{v_4}}{\|\vec{v_4}\|}, \\ \vec{q_5}=\frac{\vec{v_5}}{\|\vec{v_5}\|}.
$$

## なぜ垂直になるのか？

幾何学的な観点からグラム・シュミットの直交化の過程を見てみよう。

まず基準を決め、それと垂直なベクトルを作った。  
これを図で表すと次のようになる。

![](/assets/img/posts/18/01.png){: width="438" height="288" }

基準と同じ方向で、$$\vec{a_2}$$ から下ろした垂線の足までを大きさとする赤いベクトルを作り、これを $$\vec{a_2}$$ から引いて、垂直なベクトルである $$\vec{v_2}$$ を得た。  
一つ注意すべき点は、$$C(A)$$ は可視化の限界のため 2 次元で描かれているだけで、すべてのベクトルは $$C(A)$$ 次元で span するということである。  
つまり、図では $$\vec{a_2}$$ が $$C(A)$$ の外の次元で span しているように見えるが、実際には $$C(A)$$ 次元の中で span している。  
ここまでは簡単だ。

次からが少し複雑である。  
二つのベクトルがなす平面に垂直なベクトルを作らなければならない。

![](/assets/img/posts/18/02.png){: width="413" height="307" }

$$\vec{v_1}$$、$$\vec{v_2}$$ と同時に垂直でありながら、$$\vec{a_3}$$ から下ろした垂線の足までの距離を大きさに持つベクトルを見つけ、$$\vec{a_3}$$ からそのベクトルを引けば、残りの二つのベクトルと垂直なベクトルを見つけられる。(図はうまく描けていないが、概念的には正しい。)  
図で $$\hat{x}$$ は求めたいベクトルであり、$$A=\begin{bmatrix}\vec{v_1} & \vec{v_2}\end{bmatrix}$$ である。  
したがって、$$\hat{x}$$ を $$A$$ について表さなければ計算できない。

これは最小二乗法で解ける。  
簡単に説明すると、図の黄色のベクトルと青いベクトルは垂直なので、内積が 0 になる性質を利用して一つの変数について整理するのである。  
詳しい説明は [https://ofrl.tistory.com/8](/blog/ja/posts/%EC%97%AD%ED%96%89%EB%A0%AC-%ED%96%89%EB%A0%AC%EC%8B%9D-%EB%8C%80%EA%B0%81%ED%95%A9-%EA%B7%B8%EB%A6%AC%EA%B3%A0-%EC%B5%9C%EC%86%8C%EC%9E%90%EC%8A%B9%EB%B2%95/) の最小二乗法のパートを参考にしてほしい。

残りのベクトルについては、そのまま繰り返すだけで直交させることができる。  
$$\vec{v_4}$$ からは平面ではなく立体、またはそれ以上の次元になるため可視化はできないが、一つの平面に複数のベクトルがあり、互いに垂直だと簡単に考えればよい。  
したがって、グラム・シュミットの直交化を簡単に公式化すると次のようになる。

$$
\vec{v_n}=\vec{a_n}-\sum^{n-1}_{i=1}\frac{\vec{a_n}^\top \vec{v_i}}{\|\vec{v_i}\|^2}\vec{v_i}
$$

.

## まとめ

本記事では、グラム・シュミットの直交化について見てきた。  
公式を暗記すれば簡単だが、その意味をきちんと解釈するのは簡単ではなかった。

次の記事では、グラム・シュミットの直交化を活用した QR 分解を扱う。
