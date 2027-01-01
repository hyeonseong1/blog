---
title: "Double Descent (双重下降现象)"
date: 2026-08-24 16:11:17 +0900
slug: "Double-Descent-이중-하강-현상"
lang: zh-CN
categories: ["论文评述"]
tags: ["dd", "人工智能", "Double Descent", "双重下降现象"]
excerpt: "Double descent 是那些真正把人工智能推到极限的人所发现的神秘结果。可以把它看作一种以新方式解决人工智能过拟合 (overfitting) 问题的方法。一般来说，无论是看专业书籍、专业课程，还是 YouTube 讲座，至少都会见到一次下面这样的图。"
---

## 什么是 Double Descent (双重下降现象)？

Double descent 是那些真正把人工智能推到极限的人所发现的神秘结果。  
可以把它看作一种以新方式解决人工智能过拟合 (overfitting) 问题的方法。

一般来说，无论是看专业书籍、专业课程，还是 YouTube 讲座，至少都会见到一次下面这样的图。

![出处: https://untitledtblog.tistory.com/158](/assets/img/posts/25/01.png){: width="316" height="262" }
_出处: https://untitledtblog.tistory.com/158_

人工智能在固定数据集上持续学习时，training loss 会不断下降，而 test loss (or validation loss) 会先下降，然后在某个时刻再次上升。  
此时，如果 test loss 远高于 training loss，就称模型对数据过拟合。  
但是，在 2020 年的 ICLR 上，发表了一篇题为 "Deep Double Descent: Where Bigger Models and More Data Hurt" 的论文。([https://openreview.net/forum?id=B1g5sA4twr](https://openreview.net/forum?id=B1g5sA4twr))

![](/assets/img/posts/25/02.png){: width="833" height="317" }

该论文报告了一个非常神奇的现象，表明解决过拟合的方法之一就是<strong>单纯地增大模型的规模</strong>。  
实际上，只增加模型的宽度 (每层神经元的数量)，不仅解决了过拟合现象，连实际的测试性能也变好了。(左图中的蓝色曲线)

还有一点很神奇：即使是同样大小的模型，从一定大小以上开始，<strong>只要刻意延长训练时间，测试性能就会改善</strong>。(右图中的黄色、绿色、蓝色、深蓝色曲线)  
从下图可以推测这种现象的原因，同时也能看出测试性能改善了多少。

作者们推测，double descent 的性能改善效果来自插值 (interpolation) 效应。  
插值是指，如下图所示，在给定某些数据时，找出数据之间的空白处数据可能所在的特定点 (区域)，并用数据填充该空白。

![出处: https://ko.wikipedia.org/wiki/%EC%84%A0%ED%98%95 %EB%B3%B4%EA%B0%84%EB%B2%95](/assets/img/posts/25/03.webp){: width="330" height="330" }
_出处: https://ko.wikipedia.org/wiki/%EC%84%A0%ED%98%95\_%EB%B3%B4%EA%B0%84%EB%B2%95_

也就是在给定两点时，用新数据填充两点之间的空白，同时保持已有数据的趋势。  
用一句话来概括，人工智能中的插值可以看作是生成看似合理的假数据。

再回到 double descent.. 当出现过拟合时，对性能下降的一种常见解释应该是决策边界。  
决策边界变得像下图那样非常弯曲，以至于即使数据位于与 A 相近的位置，也会被错误地判断为 B。  
意思是人工智能模型把数据中的噪声也完美地学了进去。

![出处: https://www.ibm.com/kr-ko/think/topics/overfitting-vs-underfitting](/assets/img/posts/25/04.png){: width="346" height="260" }
_出处: https://www.ibm.com/kr-ko/think/topics/overfitting-vs-underfitting_

从数学的角度来看，可以认为是非线性插值没有正确进行。  
这里，可以把“构造数据的决策边界”这句话替换为“对数据进行插值”。  
因为决策边界用于区分数据属于 A 还是属于 B，而插值同样是决定数据由 A 构成还是由 B 构成的方法之一。  
也就是说，A 数据之间会插入 A 数据，B 数据之间会插入 B 数据。

据推测，double descent 起到使这种非线性插值变得平滑的作用。  
当持续优化接近无穷多的参数组合时，可以观察到非线性插值反而变得简单的现象。  
也就是说，实验表明可能存在一个临界点，使模型能够忽略一定程度的噪声。  
看下图，其效果一目了然。

![](/assets/img/posts/25/05.png){: width="992" height="447" }

左边是测试误差，右边是训练误差。  
在右图中，正如我们已经知道的那样，训练误差随着训练的进行 (从下到上)、随着模型变大 (从左到右) 呈减小趋势。  
有一条虚线很显眼，作者们用曲线标出了 interpolation threshold (插值阈值)。  
把这条线原样放到左图上，就与测试误差下降后短暂上升、再次开始下降的区域相吻合。  
也就是说，double descent 表明，人工智能为了找到最优的非线性插值，反而可能使决策边界变得简单。

把图 1 和图 2 综合起来看，如下所示。

![](/assets/img/posts/25/06.png){: width="699" height="691" }

可以观察到，训练误差下降的区间、上升的区间以及再次下降的区间，以插值阈值为分界线。

推荐一个把上述内容整理得更易懂的视频。  
下面的视频虽然长约 30 分钟，但推荐大家看完。  
[https://www.youtube.com/watch?v=5ruiphjlOwo](https://www.youtube.com/watch?v=5ruiphjlOwo)

<iframe src="https://www.youtube.com/embed/5ruiphjlOwo" loading="lazy" allowfullscreen style="width:100%;aspect-ratio:16/9;border:0"></iframe>

## 结语

本文介绍了被称为 double descent 的双重下降现象。  
这是一种神秘的现象，而且至今尚未从数学上证明为什么会发生，所以是一个更加有趣的主题。

它与笔者最近的想法相似，即参数的绝对值越接近 0，性能越好，因此特别关注了它。  
这个想法源于一种好奇：参数数值越小，决策边界的波动性 (方差) 是否也会变小，从而变得更平滑？  
笔者主要研究强化学习，而强化学习传统上可以说就是一项减小训练方差的挑战，所以开始思考上述问题。

下一篇文章将介绍，在训练方差远大于一般人工智能的强化学习中，是否也会发生 double descent。
