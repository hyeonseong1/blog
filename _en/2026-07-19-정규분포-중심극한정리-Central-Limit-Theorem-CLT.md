---
title: "Normal Distribution and the Central Limit Theorem (CLT)"
date: 2026-07-19 23:34:17 +0900
slug: "정규분포-중심극한정리-Central-Limit-Theorem-CLT"
lang: en
categories: ["Probability and Statistics"]
tags: ["probability and statistics", "normal distribution", "central limit theorem", "exponential distribution", "multivariate normal distribution"]
excerpt: "In this post, we look at the normal distribution, which is used a great deal in AI. The power of the normal distribution is that you can draw the whole data from just the mean and variance."
---

In this post, we look at the normal distribution, which is used a great deal in AI.

The power of the normal distribution is that you can draw the whole data from just the mean and variance.

## Normal distribution

$$
f(x;\mu,\sigma)=\frac{1}{\sqrt{2\pi\sigma^2}}e^{-\frac{(x-\mu)^2}{2\sigma^2}}
$$

The formula for the normal distribution is defined as above.  
$$x$$ is the random variable, $$\mu$$ is the mean, and $$\sigma$$ is the standard deviation.  
$$\frac{1}{\sqrt{2\pi\sigma^2}}$$ is a scaling constant that makes the area under the curve 1. (Because the probabilities must sum to 1.)  
$$(x-\mu)^2$$ squares the deviation, and is designed to be symmetric and differentiable.  
The exponential function built on Euler's number $$e$$ is designed so that the probability becomes very small as the deviation grows. (This is why the curve is bell-shaped.)  
$$(x-\mu)^2$$ is divided by $$2\sigma^2$$ to adjust the scale.  
The 2 is there so that the coefficient cancels out when differentiating (the same reason as in MSE loss). We divide by $$\sigma^2$$ because when the variance is large, a large deviation should count as less unusual, and conversely, when the variance is small, a larger deviation should count as more unusual.

![](/assets/img/posts/15/01.png){: width="510" height="197" }

The advantage of normalization is that once you know the mean and variance, you know the distribution of the whole data.  
As in the figure above, if we know the mean and variance of various data, we can randomly sample enough data from the normal distribution to obtain all the data approximately.  
In AI, $$\mu$$ and $$\sigma$$ can be "predicted (approximated)" by a neural network ($$\theta$$).

Note 1) A normal distribution with mean 0 and variance 1 is called the standard normal distribution.

Note 2) When some data is sampled from, or follows, a normal distribution, we write $$x\sim\mathcal N(\mu, \sigma^2)$$.

Values made by combining several independent factors tend to be close to a normal distribution, so many real-world phenomena can be explained by it.  
This can be explained by the central limit theorem, which comes next.

## Multivariate normal distribution (multivariate Gaussian distribution)

![](/assets/img/posts/15/02.png){: width="366" height="277" }

$$
\mathcal N(X;\mu,\Sigma)=\frac{1}{(2\pi)^{\frac{n}{2}}|\Sigma|^\frac{1}{2}}e^{-\frac{1}{2}(X-\mu)^\top\Sigma^{-1}(X-\mu)}
$$

Unlike in the univariate normal distribution, the mean and variance of the multivariate normal distribution take the form of a vector and a matrix.  
When the random variable $$X$$ is $$X\in \mathbb{R}^n$$, $$X$$ is defined over a multivariate variable ($$X=[x_1,x_2,\dots , x_n]^\top$$).  
As in the univariate normal distribution, $$\frac{1}{(2\pi)^{\frac{n}{2}}\vert \Sigma\vert ^\frac{1}{2}}$$ is a scaling constant that makes the area under the curve 1.

$$(X-\mu)^\top\Sigma^{-1}(X-\mu)$$ is the square of the Mahalanobis distance, introduced so that $$\frac{(x-\mu)^2}{2\sigma^2}$$ can also be handled for multivariate variables.  
With the Euclidean distance, connecting points at the same distance gives a circle.  
With the Mahalanobis distance, in contrast, connecting points at the same distance gives an ellipse.  
An ellipse lets us deal with scaling and rotation, so the correlation between variables can be cancelled out with scaling and rotation to make them independent.  
In other words, multiplying by $$\Sigma^{-1}$$ takes care of removing the spread of each variable and the correlation in Euclidean space ($$(X-\mu)^\top(X-\mu)$$), which is called whitening.  
The inverse matrix shrinks the directions with large variance and enlarges the directions with small variance.

$$
(X-\mu)^\top\Sigma^{-1}(X-\mu)\sim \chi^2_n
$$

The squared Mahalanobis distance is also known to follow a chi-square distribution ($$\chi^2_n$$) with $$n$$ degrees of freedom, so it is statistically meaningful.  
The chi-square distribution is the distribution followed by the sum of the squares of independent standard normal random variables.  
The chi-square distribution has positive skewness (a long right tail), but as the number of random variables increases, it gets closer to the bell-shaped normal distribution, as in the figure below.

![The k used here means the same as the degrees of freedom n](/assets/img/posts/15/03.png){: width="478" height="227" }
_The k used here means the same as the degrees of freedom n_

## Central limit theorem (CLT)

Let the mean of $$n$$ samples drawn independently from a population be as follows.

$$
\bar{X}_n=\frac{X_1+\dots+X_n}{n}
$$

<span class="ul">The central limit theorem says that</span> $$\bar{X}_n$$ <span class="ul">gets close to a normal distribution when</span> $$n$$ <span class="ul">is large enough,</span> <span class="ul"><strong>regardless of the shape of the population's distribution,</strong> as long as</span> $$\mu$$ <span class="ul">and</span> $$\sigma^2$$ <span class="ul">are finite.</span>

$$
\bar{X}_n\stackrel{d}{\rightarrow}\mathcal N(\mu,\frac{\sigma^2}{n}), \quad (n\rightarrow \infty)
$$

Standardizing the above

$$
\frac{\bar{X}_n-\mu}{\sigma / \sqrt{n}}\stackrel{d}{\rightarrow}\mathcal N(0,1)
$$

gives this, which explains why the chi-square distribution gets closer to a normal distribution as the number of samples grows in the multivariate normal distribution.

## Wrapping up

In this post, we looked at the normal distribution, which is really important in AI, and at the central limit theorem (CLT), which explains why the normal distribution appears so often.  
If anything here is wrong, please leave a comment.

In the next post, we look at joint probability distributions.
