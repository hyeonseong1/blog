---
title: "正态分布与中心极限定理 (Central Limit Theorem, CLT)"
date: 2026-07-19 23:34:17 +0900
slug: "정규분포-중심극한정리-Central-Limit-Theorem-CLT"
lang: zh-CN
categories: ["概率与统计"]
tags: ["概率与统计", "正态分布", "中心极限定理", "指数分布", "多元正态分布"]
excerpt: "本文介绍在 AI 中使用非常多的正态分布。正态分布的强大之处在于，只要知道均值和方差，就可以抽取全部数据。正态分布的公式定义如上。x 表示随机变量，mu 表示均值，sigma 表示标准差。"
---

本文介绍在 AI 中使用非常多的正态分布。

正态分布的强大之处在于，只要知道均值和方差，就可以抽取全部数据。

## 正态分布 (normal distribution)

$$
f(x;\mu,\sigma)=\frac{1}{\sqrt{2\pi\sigma^2}}e^{-\frac{(x-\mu)^2}{2\sigma^2}}
$$

正态分布的公式定义如上。  
$$x$$ 表示随机变量，$$\mu$$ 表示均值，$$\sigma$$ 表示标准差。  
$$\frac{1}{\sqrt{2\pi\sigma^2}}$$ 是使曲线下面积为 1 的缩放常数。(因为概率总和为 1)  
$$(x-\mu)^2$$ 对偏差取平方，这样设计是为了具有对称性和可微性。  
由自然常数 $$e$$ 构成的指数函数被设计成偏差越大概率越小。(这就是曲线呈钟形的原因)  
$$(x-\mu)^2$$ 除以 $$2\sigma^2$$ 是为了调整尺度。  
乘以 2 是为了在求导时抵消系数 (与 MSE loss 的原因相同)；除以 $$\sigma^2$$ 是因为方差大时，即使偏差大，特异程度也应较低，反之，方差小时，偏差越大，特异程度就应越高。

![](/assets/img/posts/15/01.png){: width="510" height="197" }

标准化的好处是，只要知道均值和方差，就能知道全部数据的分布。  
如上图所示，如果知道各种数据的均值和方差，就可以从正态分布中随机采样足够多的数据，近似得到所有数据。  
在 AI 中，可以用神经网络 ($$\theta$$) “预测 (近似)” $$\mu$$ 和 $$\sigma$$。

参考 1) 均值为 0、方差为 1 的正态分布称为标准正态分布 (standard normal distribution)。

参考 2) 某个数据采样自正态分布，或者说服从正态分布，记作 $$x\sim\mathcal N(\mu, \sigma^2)$$。

由多个独立因素共同形成的数值往往接近正态分布，因此现实世界中的许多现象都可以用正态分布来说明。  
这可以用接下来的中心极限定理来解释。

## 多元正态分布 (multivariate Gaussian distribution)

![](/assets/img/posts/15/02.png){: width="366" height="277" }

$$
\mathcal N(X;\mu,\Sigma)=\frac{1}{(2\pi)^{\frac{n}{2}}|\Sigma|^\frac{1}{2}}e^{-\frac{1}{2}(X-\mu)^\top\Sigma^{-1}(X-\mu)}
$$

与一元正态分布不同，多元正态分布的均值和方差分别是向量和矩阵的形式。  
当随机变量 $$X$$ 为 $$X\in \mathbb{R}^n$$ 时，$$X$$ 定义在多元变量 ($$X=[x_1,x_2,\dots , x_n]^\top$$) 上。  
与一元正态分布一样，$$\frac{1}{(2\pi)^{\frac{n}{2}}\vert \Sigma\vert ^\frac{1}{2}}$$ 起到缩放常数的作用，使曲线下的面积为 1。

$$(X-\mu)^\top\Sigma^{-1}(X-\mu)$$ 是马氏距离 (Mahalanobis distance) 的平方，引入它是为了在多元变量中也能处理 $$\frac{(x-\mu)^2}{2\sigma^2}$$。  
对于欧氏距离，把距离相同的点连起来会形成圆形。  
相反，对于马氏距离，把距离相同的点连起来会形成椭圆。  
椭圆可以处理缩放和旋转，由此可以用缩放和旋转抵消变量之间的相关性，使其独立。  
也就是说，通过乘以 $$\Sigma^{-1}$$，起到了消除欧氏空间 ($$(X-\mu)^\top(X-\mu)$$) 中各变量的离散程度和相关性 (whitening) 的作用。  
逆矩阵缩小了方差大的方向，放大了方差小的方向。

$$
(X-\mu)^\top\Sigma^{-1}(X-\mu)\sim \chi^2_n
$$

此外，已知马氏距离的平方服从自由度为 $$n$$ 的卡方分布 ($$\chi^2_n$$)，因此在统计上具有意义。  
卡方分布是相互独立的标准正态随机变量平方后相加所得数值服从的分布。  
卡方分布呈 positive skewness 的形状 (右尾较长)，但如下图所示，随机变量的个数越多，就越接近钟形的正态分布。

![这里使用的 k 与自由度 n 含义相同](/assets/img/posts/15/03.png){: width="478" height="227" }
_这里使用的 k 与自由度 n 含义相同_

## 中心极限定理 (central limit theorem, CLT)

设从总体中独立抽取的 $$n$$ 个样本的均值如下。

$$
\bar{X}_n=\frac{X_1+\dots+X_n}{n}
$$

<span class="ul">中心极限定理是指，</span>$$\bar{X}_n$$ <span class="ul"><strong>无论总体分布的形状如何，</strong></span><span class="ul">只要</span> $$\mu$$ <span class="ul">和</span> $$\sigma^2$$ <span class="ul">有限，当</span> $$n$$ <span class="ul">足够大时，就会接近正态分布。</span>

$$
\bar{X}_n\stackrel{d}{\rightarrow}\mathcal N(\mu,\frac{\sigma^2}{n}), \quad (n\rightarrow \infty)
$$

将上式标准化后，

$$
\frac{\bar{X}_n-\mu}{\sigma / \sqrt{n}}\stackrel{d}{\rightarrow}\mathcal N(0,1)
$$

得到上式，这就解释了在多元正态分布中，样本数越多，卡方分布越接近正态分布。

## 结语

本文介绍了在 AI 中非常重要的正态分布，以及解释正态分布为何经常出现的中心极限定理 CLT。  
如有错误之处，请在评论中指出。

下一篇文章将介绍联合概率分布。
