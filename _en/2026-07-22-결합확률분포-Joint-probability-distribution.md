---
title: "Joint Probability Distribution"
date: 2026-07-22 14:37:29 +0900
slug: "결합확률분포-Joint-probability-distribution"
lang: en
categories: ["Probability and Statistics"]
tags: ["probability and statistics", "joint probability distribution"]
excerpt: "In this post, we look at joint probability distributions. The joint probability of random variables x and y is as follows."
---

In this post, we look at joint probability distributions.

## Joint probability distribution

The joint probability of random variables x and y is as follows.

$$
p(x,y)=P(X=x \text{ and }Y=y)
$$

Properties of joint probability distributions  
1\. $$p(x,y)\geq 0$$  
2\. $$\sum\limits_x\sum\limits_y p(x,y)=1$$

Example)  
For the set of random variables $$A$$:

$$
A=\{(x,y):\,x+y=5\}
$$

$$
P[(x,y)\in A]=\mathop{\sum\sum}\limits_{(x,y)\in A} p(x,y)
$$

## Computing the joint probability

![](/assets/img/posts/16/01.png){: width="410" height="291" }

How to find the joint probability of two variables (continuous random variables)

$$
P[(X,Y)\in A]=\int_A\int f(x,y)dxdy
$$

$$
P[(X,Y)\in A]=P(a\leq x \leq b, c\leq y \leq d)=\int^b_a\int^d_cf(x,y)dydx
$$

Note that the above is for finding the probability from a continuous probability density function.  
For continuous random variables, the probability density function ($$f$$) uses the integral sign $$\int$$, and for discrete random variables, the probability mass function $$p$$ uses the summation sign $$\sum$$.

### Marginal probability mass function

The probability density function $$p_X$$ of X is

$$
p_X(x)=\sum\limits_{y:\,p(x,y)>0}p(x,y)
$$

The probability density function $$p_Y$$ of Y is

$$
p_Y(y)=\sum\limits_{x:\,p(x,y)>0}p(x,y)
$$

### Independent RV

For discrete random variables)  
They are independent if the probability mass function satisfies $$p(x,y)=p_X(x)\cdot p_Y(y)$$.

For continuous random variables)  
They are independent if the probability density function satisfies $$f(x,y)=f_X(x)\cdot f_Y(y)$$.

### Conditional distribtutions

$$
f_{Y|X}(y|x)=\frac{f(x,y)}{f_X(x)}
$$

or

$$
f_{X|Y}(x|y)=\frac{f(x,y)}{f_Y(y)}
$$

## Expected value

When a pmf $$p$$ or pdf $$f$$ is defined for random variables $$X$$ and $$Y$$, the expected value of the function of interest $$h$$ is found as follows.

$$
\mathbb{E}[h(X,Y)]=\begin{cases}\sum\limits_x\sum\limits_y h(x,y)p(x,y) & \text{if X and Y are discrete} \\ \int^\infty_{-\infty}\int^\infty_{-\infty}h(x,y)f(x,y)dxdy & \text{if X and Y are continuous}\end{cases}
$$

## Covariance

$$
\text{Cov}(X,Y)=\mathbb{E}[(X-\mu_X)(Y-\mu_Y)] \\ =\begin{cases}\sum\limits_x\sum\limits_y(x-\mu_X)(y-\mu_Y)p(x,y) & \text{X, Y discrete} \\ \int^\infty_{-\infty}\int^\infty_{-\infty}(x-\mu_X)(y-\mu_Y)f(x,y)dxdy & \text{X, Y continous}\end{cases}
$$

It can be written simply as below.

$$
\text{Cov}(X,Y)=\mathbb{E}(XY)-\mu_X\mu_Y
$$

## Correlation coefficient

$$
\rho_{X,Y}=\frac{\text{Cov}(X,Y)}{\sigma_X\sigma_Y}
$$

The correlation coefficient has two properties.  
1\. If a and c are both positive or both negative, $$\text{Corr}(aX+b,\,cY+d)=\text{Corr}(X,Y)$$  
2\. For random variables X and Y, the correlation coefficient satisfies $$-1\leq\rho\leq 1$$, and when there is no correlation, $$\rho=0$$. (Caution: $$\rho=0$$ does not mean independence.)  
3\. $$\rho=1$$ or $$\rho=-1$$ is equivalent to $$Y=aX+b$$, with $$\rho=1 \iff a>0$$ or $$\rho=-1 \iff a<0$$. (where $$a\neq 0$$)

## Bivariate normal distribution

$$
f(x,y)=\frac{1}{2\pi\sigma_1\sigma_2\sqrt{1-\rho^2}}\text{exp}\bigg({-\frac{1}{2(1-\rho^2)}[(\frac{x-\mu_1}{\sigma_1})^2-2\rho(\frac{x-\mu_1}{\sigma_1})(\frac{y-\mu_2}{\sigma_2})+(\frac{y-\mu_2}{\sigma_2})^2]}\bigg)
$$

![](/assets/img/posts/16/02.png){: width="277" height="222" }

Sample statistics  
1\. Sample mean: $$\mathbb{E}[\bar{X}]=\mu_\bar{X}=\mu$$  
2\. Variance of the sample mean: $$V[\bar{X}]=\sigma^2_\bar{X}=\sigma^2/n$$  
Note) As the sample size $$n$$ grows, the variance of the sample mean shrinks, so the peak of the distribution becomes sharper.

![](/assets/img/posts/16/03.png){: width="390" height="164" }

## Wrapping up

In this post, we looked at joint probability distributions.

Apart from finding probabilities by way of the marginal probability, there was nothing particularly unusual about them.

In the next post, we look at point estimation.
