---
title: "KL-Divergence (forward/reverse)"
date: 2026-09-15 12:55:43 +0900
slug: "KL-Divergence-forwardreverse"
lang: en
categories: ["Probability and Statistics"]
tags: ["probability and statistics", "KLD"]
excerpt: "KL-Divergence (KLD), a way to quantify the difference between probability distributions! In AI, we approximate it with parameters! But watch out! KLD is"
---

KL-Divergence (KLD), a way to quantify the difference between probability distributions! In AI, we approximate it with parameters! But watch out! KLD is  
asymmetric, so you need to pay attention to the order of the variables in the formula! Let's see how they differ!

## Cross Entropy (CE)

Actually, before learning KLD, you need to know CE first. <strong>Let p be the actual distribution and q the predicted distribution.</strong> Then CE is as follows.

$$
H(p,q)=-\sum p\log q.
$$

The formula above means <strong>the amount of information we have when the actual distribution p is predicted with the probability distribution q</strong>. The log graph below makes this much easier to understand.

![https://namu.wiki/w/%EB%A1%9C%EA%B7%B8%ED%95%A8%EC%88%98](/assets/img/posts/30/01.webp){: width="586" height="454" }
_https://namu.wiki/w/%EB%A1%9C%EA%B7%B8%ED%95%A8%EC%88%98_

Since we are dealing with probabilities, let's look only at the interval $$(0,1]$$ in the graph of $$y=-\log q$$. Looking at the log function used in CE from the loss function perspective, when the probability $$q$$ is low (when the prediction is bad), it gives a loss close to infinity, and when the probability is high (when the prediction is good), it gives a loss close to or equal to 0. Moreover, in the interval $$(0,1]$$ the log function has an exponential shape and is differentiable, so it is often used in AI.

## KLD

KLD uses a small trick on CE (the technique of adding 0).

$$
\begin{align}H(p,q)&=-\sum p\log q\\&=-\sum p\log q + \sum p\log p-\sum p\log p\\&=\sum p\log\frac{p}{q}+H(p)\\&=H(p)+\sum p\log\frac{p}{q}.\end{align}
$$

If we move the entropy term defined as $$H$$ to one side in the formula above, it becomes the KLD formula, which expresses <strong>the difference in the amount of information of two probability distributions</strong>. Probability distributions are written in capital letters, so changing just the notation slightly gives the following.

$$
\begin{align}D_\text{KL}(P\| Q)&=H(P,Q)-H(P)\\&=\bigg(H(P)+\sum P\log\frac{P}{Q}\bigg)-H(P)\\&=\sum P\log\frac{P}{Q}\geq 0.\end{align}
$$

At the beginning of the post, I said that $$P$$ is the actual (data) distribution and $$Q$$ is the approximate distribution. If you have followed the formulas without missing anything, you can see that $$D_\text{KL}(P\Vert  Q)\neq D_\text{KL}(Q\Vert  P)$$. Let's look at the meaning of each.

### Forward KLD

This is the most widely used form of KLD. Forward KLD tries to match probability distributions from a macroscopic point of view. That is, $$D_\text{KL}(P\Vert  Q)$$ shows how much the approximate distribution $$Q$$ differs from the actual distribution $$P$$. As a figure, it looks like this.

![Forward KLD](/assets/img/posts/30/02.jpg){: width="267" height="205" }
_Forward KLD_

As in the figure, forward KLD leads to an approximation Q that covers the whole probability distribution.

### Reverse KLD

Reverse KLD tries to match probability distributions from a microscopic point of view. $$D_\text{KL}(Q\Vert  P)$$ shows how much the actual distribution $$P$$ differs from the approximate distribution $$Q$$. As a figure, it looks like this.

![Reverse KLD](/assets/img/posts/30/03.jpg){: width="281" height="208" }
_Reverse KLD_

Reverse KLD leads Q to concentrate its approximation on the peak with the highest probability density.

### Note) Jensen-Shannon Divergence (JSD)

JSD is a concept for people who say, "I don't want to care about things like the above!" JSD is the average of forward KLD and reverse KLD, meant to remove the asymmetry of KLD.

$$
D_\text{JS}=\frac{D_\text{KL}(P\| Q)+D_\text{KL}(Q\| P)}{2}.
$$

## Wrapping up

In this post, we looked at the concept of KLD, which is used a lot when approximating probability distributions. If you take anything apart slowly, the concepts are not that hard; it is just the notation that is a little confusing. (There are always exceptions.)
