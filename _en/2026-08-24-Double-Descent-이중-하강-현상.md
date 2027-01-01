---
title: "Double Descent"
date: 2026-08-24 16:11:17 +0900
slug: "Double-Descent-이중-하강-현상"
lang: en
categories: ["Paper Reviews"]
tags: ["dd", "AI", "Double Descent", "double descent phenomenon"]
excerpt: "Double descent is a mysterious result found by people who pushed AI truly to the limit. You can think of it as a new way to solve the overfitting problem in AI."
---

## What is double descent?

Double descent is a mysterious result found by people who pushed AI truly to the limit.  
You can think of it as a new way to solve the overfitting problem in AI.

If you look at textbooks, university classes, or even just YouTube lectures, you will usually come across a figure like this at least once.

![Source: https://untitledtblog.tistory.com/158](/assets/img/posts/25/01.png){: width="316" height="262" }
_Source: https://untitledtblog.tistory.com/158_

As an AI keeps training on a fixed dataset, the training loss keeps decreasing, but the test loss (or validation loss) goes down and then at some point rises again.  
When the test loss is much higher than the training loss, we say that the model has overfitted to the data.  
However, at ICLR 2020, a paper titled "Deep Double Descent: Where Bigger Models and More Data Hurt" was presented. ([https://openreview.net/forum?id=B1g5sA4twr](https://openreview.net/forum?id=B1g5sA4twr))

![](/assets/img/posts/25/02.png){: width="833" height="317" }

The paper reports a very curious phenomenon: it shows that one way to solve overfitting is <strong>simply to make the model bigger</strong>.  
In fact, just by increasing the width of the model (the number of neurons per layer), overfitting is resolved and the actual test performance improves too. (The blue curve in the left figure)

Another curious point is that, even for models of the same size, above a certain size <strong>test performance improves just by deliberately training for longer</strong>. (The yellow, green, blue, and navy curves in the right figure)  
The figure below lets us guess the reason for this and also see how much test performance improves.

The authors suspect that the performance improvement of double descent comes from the effect of interpolation.  
Interpolation means that, when some data is given as in the figure below, we identify the specific points (region) where data would lie in the empty space between the data and fill that space with data.

![Source: https://ko.wikipedia.org/wiki/%EC%84%A0%ED%98%95 %EB%B3%B4%EA%B0%84%EB%B2%95](/assets/img/posts/25/03.webp){: width="330" height="330" }
_Source: https://ko.wikipedia.org/wiki/%EC%84%A0%ED%98%95\_%EB%B3%B4%EA%B0%84%EB%B2%95_

Given two points, we fill the empty space between them with new data while keeping the trend of the existing data.  
Put in one phrase, interpolation in AI can be seen as generating plausible fake data.

Back to double descent.. one common explanation for the drop in performance when overfitting happens is probably the decision boundary.  
The decision boundary becomes very winding, as in the figure below, so data located near A is wrongly judged to be B.  
It means that the AI model has perfectly learned even the noise in the data.

![Source: https://www.ibm.com/kr-ko/think/topics/overfitting-vs-underfitting](/assets/img/posts/25/04.png){: width="346" height="260" }
_Source: https://www.ibm.com/kr-ko/think/topics/overfitting-vs-underfitting_

From a mathematical point of view, we can see this as nonlinear interpolation not being done properly.  
Here, the sentence 'we make a decision boundary for the data' can be replaced with 'we interpolate the data'.  
That is because a decision boundary distinguishes whether data belongs to A or B, and interpolation is also one way to decide whether data will be made up of A or B.  
In other words, between A data, A data is interpolated, and between B data, B data is interpolated.

Double descent is thought to make this nonlinear interpolation smoother.  
When a nearly infinite combination of parameters keeps being optimized, the nonlinear interpolation is observed to become simpler instead.  
In other words, it shows experimentally that there can be a critical point where the model is able to ignore a certain level of noise.  
The figure below shows the effect at a glance.

![](/assets/img/posts/25/05.png){: width="992" height="447" }

The left is the test error and the right is the training error.  
In the right figure, as we already know, the training error tends to decrease as training progresses (from bottom to top) and as the model gets bigger (from left to right).  
One dotted line stands out: the authors have marked the interpolation threshold with a curve.  
If we put this line on the left figure as it is, it matches the region where the test error goes down, rises briefly, and starts going down again.  
In other words, double descent shows that AI can actually make the decision boundary simpler in order to find the optimal nonlinear interpolation.

Putting figures 1 and 2 together gives the following.

![](/assets/img/posts/25/06.png){: width="699" height="691" }

We can observe that the interval where the training error goes down, the interval where it goes up, and the interval where it goes down again have the interpolation threshold as their dividing line.

Let me recommend a video that explains the content above in an easier way.  
The video below is about 30 minutes long, but I recommend watching it to the end.  
[https://www.youtube.com/watch?v=5ruiphjlOwo](https://www.youtube.com/watch?v=5ruiphjlOwo)

<iframe src="https://www.youtube.com/embed/5ruiphjlOwo" loading="lazy" allowfullscreen style="width:100%;aspect-ratio:16/9;border:0"></iframe>

## Wrapping up

In this post, we looked at the phenomenon called double descent.  
It is a mysterious phenomenon, and it is all the more interesting because it has not yet been proven mathematically why it happens.

I looked into it especially because it is similar to a thought I have been having lately, that performance is better when the absolute values of the parameters are closer to 0.  
This thought started from curiosity about whether, when the parameter values are smaller, the variability (variance) of the decision boundary would also be smaller and the boundary smoother.  
My main area is reinforcement learning, and since RL has traditionally been more or less a challenge of reducing training variance, I came to think about these things.

In the next post, we look at whether double descent also happens in reinforcement learning, where training variance is very large compared with AI in general.
