---
title: "Point Estimation"
date: 2026-08-02 23:06:43 +0900
slug: "점추정-point-estimation"
lang: en
categories: ["Probability and Statistics"]
tags: ["probability and statistics", "probability distribution", "MLE", "point estimation", "continuous probability distribution", "likelihood function", "maximum likelihood estimation", "method of moments"]
excerpt: "In this post, we look at point estimation, which is used to find the probability at a specific point of a sampled continuous probability distribution, and at what methods there are."
---

In this post, we look at point estimation, which is used to find the probability at a specific point of a sampled continuous probability distribution, and at what methods there are.

## Point Estimation

The purpose of point estimation is to choose, based on sample data, a single number that is a suitable value for $$\theta$$.  
Here $$\theta$$ means the probability that best approximates the probability we want to know.

### Example)

How you set the estimator $$\theta$$ is up to you.

![](/assets/img/posts/21/01.png){: width="946" height="67" }

Given 20 values like those above, the estimator can be set in various ways.

### 1. Mean

Estimator=$$\bar{X}$$

$$
\bar{x}=\sum\limits_i \frac{x_i}{n}=\frac{555.86}{20}=27.793
$$

### 2. Median

Estimator=$$\tilde{X}$$

$$
\tilde{x}=\frac{27.94+27.98}{2}=27.960
$$

### 3. Midrange

Estimator=$$[\min (X_i) + \max(X_i)]/2$$

$$
\frac{[\min(X_i) + \max(X_i)]}{2}=\frac{24.46+30.88}{2}=27.670
$$

### 4. Trimmed mean

Estimator=$$\bar{X}_{\text{tr}(10)}$$

$$
\bar{x}_{\text{tr}(10)}=\frac{ 555.86-24.46-25.61-29.50-30.88 }{16}=27.838
$$

### Estimation error

As you can see, the number changes depending on how the statistic is computed.  
We describe this by saying that the estimate has an error.

$$
\hat{\theta}=\theta+\text{error of estimation}
$$

### How can we resolve the estimation error?

The method is simple.  
Do the point estimation several times and use the mean of the estimates as the estimate.

$$
\mathbb{E}[\hat{\theta}]=\theta
$$

The $$\hat{\theta}$$ that satisfy the equation above are called unbiased estimators.

![theta is the population mean and hat{ theta} 1 is the sample mean.](/assets/img/posts/21/02.png){: width="671" height="211" }
<em>$$\theta$$ is the population mean and $$\hat{\theta}_1$$ is the sample mean.</em>

If $$\hat{\theta}_1$$ has been estimated wrongly as above, the amount by which it differs from the mean of the actual distribution is the bias.

Typical unbiased estimators are the sample mean and the sample variance.

But why do we also use estimation methods that produce estimation error?  
The reason is to lower the variance.  
The unbiased estimators mentioned above need many samples, so with few samples they have the problem of large variance.  
Sampling itself can be quite costly, so we accept the trade-off and use them.

## Unbiased Estimators

For a set of n sampled data points $$X$$, typical unbiased estimators for the sample $$x_i$$ are as follows.

1\. Sample mean

$$
\bar{x}=\frac{1}{n}\sum\limits_i x_i
$$

2\. Sample variance

$$
s^2=\frac{\sum_i (x_i-\bar{x})^2}{n-1}
$$

Note)  
Why is the denominator of the sample variance $$n-1$$?  
This is where degrees of freedom come in, which means the number of pieces of information currently known.  
That is, if we have $$n$$ data points, we know $$n$$ pieces of information, so the degrees of freedom are $$n$$.  
However, one constraint appears when computing the sample variance: the sum of the deviations must always be 0.  
Once $$n-1$$ deviations are computed, the remaining 1 deviation is fixed, so the number of data points that can vary independently drops to $$n-1$$.  
Dividing by $$n$$ could therefore make the variance come out smaller than it is, so we divide by the degrees of freedom $$n-1$$.

## Method of moments

In statistics, a moment is a number that represents the average form or shape of the data.  
For example, the first moment represents the mean, and the second moment represents the mean of the squared data.

The method of moments is used to solve an equation that expresses the parameter we want ($$\theta$$) in terms of variables that represent the sample.  
For example, the theoretical mean of the exponential distribution is $$1/\lambda$$, and to estimate it we set it equal to the sample mean.

$$
\mathbb{E}[X]=\frac{1}{\lambda}=\bar{X}
$$

If we set it like this, we only need to find $$1/\bar{X}$$ to get the parameter $$\lambda$$.

If there are 2 or more parameters to find,

$$
\frac{1}{n}\sum X_i^k
$$

we estimate the parameters by computing this with $$k=1, 2, \dots$$.

It is a very simple method, but it is not used often because its error (variance) is large compared with maximum likelihood estimation, MLE.

## Maximum likelihood estimation (MLE)

![](/assets/img/posts/21/03.png){: width="618" height="229" }

Maximum likelihood estimation is a method for finding the distribution that better represents the data, as in the figure above.  
The likelihood of each point is expressed as a conditional probability, assuming that the parameter $$\theta$$ can be known, and is written with the symbol $$L(x\vert \theta)$$.  
The likelihood is expressed as the following product of conditional probabilities. (Because we assume that events are drawn independently)

$$
L(x|\theta)=\prod\limits^n_{k=1}L(x_k|\theta)
$$

As the figure also shows, the larger the value of $$L(x\vert \theta)$$, the closer it is to the probability distribution that the sampled data represents, so we find the maximum likelihood.  
That is why it is called "maximum" likelihood estimation.

$$
\operatorname*{argmax}_{\theta \in \{\mu, \sigma^2\}} L(X|\theta)
$$

For the exponential family (normal, binomial, Poisson, multinomial distributions, and so on), MLE is mathematically proven to be concave, so the answer can be found simply with the partial derivative with respect to $$\theta$$.  
Linear regression (MSE) and logistic regression (CE, BCE) are also known to be solvable with partial derivatives.  
In contrast, distributions whose minimum and maximum are hard to know cannot be solved with partial derivatives.  
A typical example is deep neural networks, which approximate the solution with gradient descent (GD).

## Wrapping up

In this post, we looked at point estimation methods, which are used for parameter estimation, an important topic in statistics.

In the next post, we look at confidence levels and confidence intervals.
