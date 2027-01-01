---
title: "联合概率分布 (Joint Probability Distribution)"
date: 2026-07-22 14:37:29 +0900
slug: "결합확률분포-Joint-probability-distribution"
lang: zh-CN
categories: ["概率与统计"]
tags: ["概率与统计", "联合概率分布"]
excerpt: "本文介绍联合概率分布。随机变量 x 与 y 的联合概率如下。联合概率分布的性质示例)随机变量集合 A 的求两个变量联合概率的方法 (连续随机变量)顺便说明，上面是求连续概率密度函数的概率的情况。"
---

本文介绍联合概率分布。

## 联合概率分布

随机变量 x 与 y 的联合概率如下。

$$
p(x,y)=P(X=x \text{ and }Y=y)
$$

联合概率分布的性质  
1\. $$p(x,y)\geq 0$$  
2\. $$\sum\limits_x\sum\limits_y p(x,y)=1$$

示例)  
随机变量集合 $$A$$ 的

$$
A=\{(x,y):\,x+y=5\}
$$

$$
P[(x,y)\in A]=\mathop{\sum\sum}\limits_{(x,y)\in A} p(x,y)
$$

## 计算联合概率

![](/assets/img/posts/16/01.png){: width="410" height="291" }

求两个变量联合概率的方法 (连续随机变量)

$$
P[(X,Y)\in A]=\int_A\int f(x,y)dxdy
$$

$$
P[(X,Y)\in A]=P(a\leq x \leq b, c\leq y \leq d)=\int^b_a\int^d_cf(x,y)dydx
$$

顺便说明，上面是求连续概率密度函数的概率的情况。  
对于连续随机变量，概率密度函数 ($$f$$) 使用积分符号 $$\int$$；对于离散随机变量，概率质量函数 $$p$$ 使用 summation 符号 $$\sum$$。

### Marginal probability mass function

X 的概率密度函数 $$p_X$$ 为

$$
p_X(x)=\sum\limits_{y:\,p(x,y)>0}p(x,y)
$$

Y 的概率密度函数 $$p_Y$$ 为

$$
p_Y(y)=\sum\limits_{x:\,p(x,y)>0}p(x,y)
$$

### Independent RV

离散随机变量的情况)  
概率质量函数满足 $$p(x,y)=p_X(x)\cdot p_Y(y)$$ 时才独立。

连续随机变量的情况)  
概率密度函数满足 $$f(x,y)=f_X(x)\cdot f_Y(y)$$ 时才独立。

### Conditional distribtutions

$$
f_{Y|X}(y|x)=\frac{f(x,y)}{f_X(x)}
$$

或

$$
f_{X|Y}(x|y)=\frac{f(x,y)}{f_Y(y)}
$$

## 期望值

当对随机变量 $$X$$ 和 $$Y$$ 定义了 pmf $$p$$ 或 pdf $$f$$ 时，所求函数 $$h$$ 的期望值按如下方式求得。

$$
\mathbb{E}[h(X,Y)]=\begin{cases}\sum\limits_x\sum\limits_y h(x,y)p(x,y) & \text{if X and Y are discrete} \\ \int^\infty_{-\infty}\int^\infty_{-\infty}h(x,y)f(x,y)dxdy & \text{if X and Y are continuous}\end{cases}
$$

## 协方差

$$
\text{Cov}(X,Y)=\mathbb{E}[(X-\mu_X)(Y-\mu_Y)] \\ =\begin{cases}\sum\limits_x\sum\limits_y(x-\mu_X)(y-\mu_Y)p(x,y) & \text{X, Y discrete} \\ \int^\infty_{-\infty}\int^\infty_{-\infty}(x-\mu_X)(y-\mu_Y)f(x,y)dxdy & \text{X, Y continous}\end{cases}
$$

可以简写如下。

$$
\text{Cov}(X,Y)=\mathbb{E}(XY)-\mu_X\mu_Y
$$

## 相关系数

$$
\rho_{X,Y}=\frac{\text{Cov}(X,Y)}{\sigma_X\sigma_Y}
$$

相关系数有两个性质。  
1\. 如果 a 和 c 同为正数或同为负数，则 $$\text{Corr}(aX+b,\,cY+d)=\text{Corr}(X,Y)$$  
2\. 对于随机变量 X 与 Y，相关系数满足 $$-1\leq\rho\leq 1$$，没有关联时为 $$\rho=0$$。(注意：$$\rho=0$$ 并不意味着独立。)  
3\. $$\rho=1$$ 或 $$\rho=-1$$ 与 $$Y=aX+b$$ 等价，且 $$\rho=1 \iff a>0$$ 或 $$\rho=-1 \iff a<0$$。(其中 $$a\neq 0$$)

## 二元正态分布 (bivariate normal distribution)

$$
f(x,y)=\frac{1}{2\pi\sigma_1\sigma_2\sqrt{1-\rho^2}}\text{exp}\bigg({-\frac{1}{2(1-\rho^2)}[(\frac{x-\mu_1}{\sigma_1})^2-2\rho(\frac{x-\mu_1}{\sigma_1})(\frac{y-\mu_2}{\sigma_2})+(\frac{y-\mu_2}{\sigma_2})^2]}\bigg)
$$

![](/assets/img/posts/16/02.png){: width="277" height="222" }

样本统计量 (sample statistics)  
1\. 样本均值: $$\mathbb{E}[\bar{X}]=\mu_\bar{X}=\mu$$  
2\. 样本均值的方差: $$V[\bar{X}]=\sigma^2_\bar{X}=\sigma^2/n$$  
参考) 样本量 $$n$$ 越大，样本均值的方差越小，因此分布的峰就越尖。

![](/assets/img/posts/16/03.png){: width="390" height="164" }

## 结语

本文介绍了联合概率分布。

联合概率分布除了需要求出 marginal probability 来计算概率这一区别外，没有什么特别之处。

下一篇文章将介绍 point estimation。
