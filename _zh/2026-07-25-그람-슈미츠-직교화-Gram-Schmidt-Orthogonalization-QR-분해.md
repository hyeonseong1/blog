---
title: "格拉姆-施密特正交化 (Gram-Schmidt Orthogonalization)"
date: 2026-07-25 19:10:06 +0900
slug: "그람-슈미츠-직교화-Gram-Schmidt-Orthogonalization-QR-분해"
lang: zh-CN
categories: ["线性代数"]
tags: ["Orthogonal", "线性代数", "orthonormal", "格拉姆-施密特正交化", "正交向量", "正交矩阵"]
excerpt: "本文介绍使向量正交的方法：格拉姆-施密特正交化。该方法之后会用于 QR 分解等把矩阵变为易于处理的形式的数学技巧中。原因在于，正交矩阵转置后就是其逆矩阵。(不过，向量的大小必须为 1)"
---

本文介绍使向量正交的方法：格拉姆-施密特正交化。  
该方法之后会用于 QR 分解等把矩阵变为易于处理的形式的数学技巧中。

## 正交为什么重要？

原因在于，<span class="ul">正交矩阵转置后就是其逆矩阵</span>。(不过，向量的大小必须为 1)  
在实际实验或工作中处理的矩阵，由于含有小数或元素非常多等各种原因，很难甚至不可能求出逆矩阵。  
(事实上，高斯-若尔当消元法需要 $$\mathcal O(n^3)$$ 的计算成本。)  
因此，以 orthonormal vector 为行或列的 orthogonal matrix 非常有用。  
<strong>orthonormal vector:</strong> 大小为 1 且相互正交的向量  
<strong>orthogonal matrix:</strong> 以 orthonormal vector 为元素的矩阵

## 格拉姆-施密特正交化

先看公式，再来理解原理。  
假设有 $$\{\vec{a}_1,\vec{a}_2,\vec{a}_3,\vec{a}_4,\vec{a}_5\}\in\mathbb{R}^N$$ linearly independent 且互不相同的 $$N$$ 维实数向量。  
格拉姆-施密特正交化是使 linearly independent 的向量相互正交的技巧，因此需要一个基准。

### 1. 确定基准

$$
\vec{v_1}=\vec{a_1}.
$$

### 2. Invertible 变换

$$
\vec{v_2}=\vec{a_2}-\left(\vec{a_2}^\top \frac{ \vec{v_1} }{\| \vec{v_1} \|}\right) \frac{\vec{v_1} }{\| \vec{v_1} \|},
$$

这里 $$\left(\vec{a_2}^\top\frac{ \vec{v_1} }{\vert \vec{v_1} \vert }\right)$$ 决定大小，$$\frac{ \vec{v_1} }{\vert \vec{v_1} \vert }$$ 决定方向。  
按如下方式整理后使用。

$$
\vec{v_2}=\vec{a_2}-\left(\vec{a_2}^\top \frac{ \vec{v_1} }{\| \vec{v_1} \|^2}\right)\vec{v_1}.
$$

(参考：Norm 指 2-norm。)

### 3. 寻找与其余向量垂直的向量

$$\vec{v_1}$$ 与 $$\vec{v_2}$$ 相互垂直，因此可以考虑这些向量所 span 的一个平面。  
那么只需让 $$\vec{v_3}$$ 成为与该平面垂直的向量即可。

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

其余的也可以用同样的方法求出。

$$
\vec{v_4}=\vec{a_4}-\frac{\vec{a_4}^\top \vec{v_1} }{ \|\vec{v_1}\|^2 } -\frac{\vec{a_4}^\top \vec{v_2} }{ \|\vec{v_2}\|^2 } -\frac{\vec{a_4}^\top \vec{v_3} }{ \|\vec{v_3}\|^2 }.
$$

$$
\vec{v_5}=\vec{a_5}-\frac{\vec{a_5}^\top \vec{v_1} }{ \|\vec{v_1}\|^2 } -\frac{\vec{a_5}^\top \vec{v_2} }{ \|\vec{v_2}\|^2 } -\frac{\vec{a_5}^\top \vec{v_3} }{ \|\vec{v_3}\|^2 } -\frac{\vec{a_5}^\top \vec{v_4} }{ \|\vec{v_4}\|^2 }.
$$

### 4. 归一化为大小=1

$$
\vec{q_1}=\frac{\vec{v_1}}{\|\vec{v_1}\|}, \\ \vec{q_2}=\frac{\vec{v_2}}{\|\vec{v_2}\|}, \\ \vec{q_3}=\frac{\vec{v_3}}{\|\vec{v_3}\|}, \\ \vec{q_4}=\frac{\vec{v_4}}{\|\vec{v_4}\|}, \\ \vec{q_5}=\frac{\vec{v_5}}{\|\vec{v_5}\|}.
$$

## 为什么会垂直？

我们从几何角度来看格拉姆-施密特正交化的过程。

首先确定基准，并构造出与之垂直的向量。  
用图表示如下。

![](/assets/img/posts/18/01.png){: width="438" height="288" }

构造一个红色向量，其方向与基准相同，大小到从 $$\vec{a_2}$$ 所作垂线的垂足为止，再用 $$\vec{a_2}$$ 减去它，就得到垂直的向量 $$\vec{v_2}$$。  
需要注意的一点是，$$C(A)$$ 只是由于可视化的限制才画成二维，实际上所有向量都在 $$C(A)$$ 维中 span。  
也就是说，图中 $$\vec{a_2}$$ 看起来像是在 $$C(A)$$ 之外的维度中 span，但实际上是在 $$C(A)$$ 维之内 span。  
到这里都很简单。

接下来就有点复杂了。  
需要构造与两个向量所成平面垂直的向量。

![](/assets/img/posts/18/02.png){: width="413" height="307" }

找到与 $$\vec{v_1}$$、$$\vec{v_2}$$ 同时垂直，并且大小为从 $$\vec{a_3}$$ 所作垂线到垂足的距离的向量，再从 $$\vec{a_3}$$ 中减去该向量，就可以找到与其余两个向量垂直的向量。(图画得不太好，但概念上是对的。)  
图中 $$\hat{x}$$ 是要找的向量，并且 $$A=\begin{bmatrix}\vec{v_1} & \vec{v_2}\end{bmatrix}$$。  
因此需要用 $$A$$ 来表示 $$\hat{x}$$，才能进行计算。

这可以用最小二乘法求解。  
简单来说，图中黄色向量与蓝色向量垂直，因此利用内积为 0 的性质，对一个变量进行整理。  
详细说明可参考 [https://ofrl.tistory.com/8](/blog/zh/posts/%EC%97%AD%ED%96%89%EB%A0%AC-%ED%96%89%EB%A0%AC%EC%8B%9D-%EB%8C%80%EA%B0%81%ED%95%A9-%EA%B7%B8%EB%A6%AC%EA%B3%A0-%EC%B5%9C%EC%86%8C%EC%9E%90%EC%8A%B9%EB%B2%95/) 中的最小二乘法部分。

对于其余向量，只需照样重复，就可以使它们正交。  
从 $$\vec{v_4}$$ 开始，就不再是平面，而是立体或更高的维度，因此无法可视化，但可以简单地想成一个平面上有多个向量且相互垂直。  
因此，格拉姆-施密特正交化可以简单地写成如下公式。

$$
\vec{v_n}=\vec{a_n}-\sum^{n-1}_{i=1}\frac{\vec{a_n}^\top \vec{v_i}}{\|\vec{v_i}\|^2}\vec{v_i}
$$

.

## 结语

本文介绍了格拉姆-施密特正交化。  
背下公式很容易，但要正确解释其含义并不容易。

下一篇文章将介绍应用格拉姆-施密特正交化的 QR 分解。
