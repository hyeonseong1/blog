---
title: "KL-Divergence (forward/reverse)"
date: 2026-09-15 12:55:43 +0900
slug: "KL-Divergence-forwardreverse"
lang: zh-CN
categories: ["概率与统计"]
tags: ["概率与统计", "KLD"]
excerpt: "KL-Divergence (KLD) 是量化概率分布差异的方法！在 AI 中用参数来近似！不过要注意！KLD 是asymmetric 的，所以必须注意公式中变量的顺序！来看看有什么不同！"
---

KL-Divergence (KLD) 是量化概率分布差异的方法！在 AI 中用参数来近似！不过要注意！KLD 是  
asymmetric 的，所以必须注意公式中变量的顺序！来看看有什么不同！

## Cross Entropy (CE)

其实，在了解 KLD 之前，必须先了解 CE。<strong>设 p 为实际分布，q 为预测分布，</strong>则 CE 如下。

$$
H(p,q)=-\sum p\log q.
$$

上式表示<strong>用概率分布 q 预测实际分布 p 时所具有的信息量</strong>。看下面的对数图会更容易理解。

![https://namu.wiki/w/%EB%A1%9C%EA%B7%B8%ED%95%A8%EC%88%98](/assets/img/posts/30/01.webp){: width="586" height="454" }
_https://namu.wiki/w/%EB%A1%9C%EA%B7%B8%ED%95%A8%EC%88%98_

由于我们要处理的是概率，所以在 $$y=-\log q$$ 形状的图中只看 $$(0,1]$$ 区间。从 loss function 的角度来看 CE 中使用的对数函数，当 $$q$$ 概率低时 (预测得不好时)，给出接近无穷大的损失；当概率高时 (预测得好时)，给出接近 0 或等于 0 的损失。而且对数函数在 $$(0,1]$$ 区间的形状是 exponential 的并且可微，所以在 AI 中经常使用。

## KLD

KLD 在 CE 的基础上使用了一点小技巧 (加 0 的技巧)。

$$
\begin{align}H(p,q)&=-\sum p\log q\\&=-\sum p\log q + \sum p\log p-\sum p\log p\\&=\sum p\log\frac{p}{q}+H(p)\\&=H(p)+\sum p\log\frac{p}{q}.\end{align}
$$

在上式中，把定义为 $$H$$ 的熵项移到一边，就得到 KLD 公式，它表示<strong>两个概率分布所具有的信息量之差</strong>。概率分布用大写字母表示，所以只需稍微改变 notation，就得到下式。

$$
\begin{align}D_\text{KL}(P\| Q)&=H(P,Q)-H(P)\\&=\bigg(H(P)+\sum P\log\frac{P}{Q}\bigg)-H(P)\\&=\sum P\log\frac{P}{Q}\geq 0.\end{align}
$$

在文章开头，我们设 $$P$$ 为实际 (数据) 分布，$$Q$$ 为近似分布。如果一直跟着公式没有遗漏，就可以知道 $$D_\text{KL}(P\Vert  Q)\neq D_\text{KL}(Q\Vert  P)$$。来看看各自的含义。

### Forward KLD

这是最常用形式的 KLD。正向 KLD 试图从宏观角度匹配概率分布。也就是说，$$D_\text{KL}(P\Vert  Q)$$ 表示近似概率分布 $$Q$$ 与实际概率分布 $$P$$ 相差多少。用图表示如下。

![正向 KLD](/assets/img/posts/30/02.jpg){: width="267" height="205" }
_正向 KLD_

如图所示，正向 KLD 引导近似出覆盖整个概率分布的 Q。

### Reverse KLD

反向 KLD 试图从微观角度匹配概率分布。$$D_\text{KL}(Q\Vert  P)$$ 表示实际概率分布 $$P$$ 与近似概率分布 $$Q$$ 相差多少。用图表示如下。

![反向 KLD](/assets/img/posts/30/03.jpg){: width="281" height="208" }
_反向 KLD_

反向 KLD 引导 Q 集中近似概率密度最高的峰。

### 参考) Jensen-Shannon Divergence (JSD)

JSD 是为那些说“我不想在意上面这些东西！”的人提出的概念。为了消除 KLD 的不对称性，JSD 取正向 KLD 与反向 KLD 的平均值。

$$
D_\text{JS}=\frac{D_\text{KL}(P\| Q)+D_\text{KL}(Q\| P)}{2}.
$$

## 结语

本文介绍了在近似概率分布时经常使用的 KLD 的概念。不管什么东西，只要慢慢拆解来看，概念都没有太难，只是 notation 有点容易混淆而已。(总会有例外。)
