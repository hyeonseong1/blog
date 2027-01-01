---
title: "Probability"
date: 2026-07-13 22:24:09 +0900
slug: "확률-Probability"
lang: en
categories: ["Probability and Statistics"]
tags: ["probability and statistics", "random variable", "sample space"]
excerpt: "This time, I would like to cover probability and statistics. Probability and statistics are very important concepts that are used a great deal in AI."
---

This time, I would like to cover probability and statistics.

Probability and statistics are very important concepts that are used a great deal in AI.  
For example, the answers GPT generates are the result of learning from data and predicting the word most likely to come next.  
That is why I think you need to understand probability well to get good performance out of a model.

The first thing you meet when learning probability and statistics is the terminology.  
Just as it was vectors and matrices in linear algebra, in probability and statistics it is the random variable.

## Random variable

Probability quantifies how likely an event is to happen.  
Here, we call the event a random variable $$x$$, and write the probability that $$x$$ happens as $$p(x)$$ or $$P(X=x)$$.

For example, there are 6 possible outcomes when rolling a die: 1, 2, 3, 4, 5, and 6.  
These numbers are the random variable.  
The probability that the die shows 1 is $$p(1)$$ or $$P(x=1)$$.

Probability is defined as follows.

$$
p(x)=\frac{\text{number of outcomes where event } x \text{ happens}}{\text{number of all possible outcomes}}
$$

## Properties of probability

1\. Every probability is between 0 and 1, inclusive.

$$
0 \leq p(x) \leq 1
$$

2\. The probabilities of all the values of a random variable add up to 1. (The events must be independent.)

$$
\sum_{i=1}^N p(x_i) = 1
$$

We will look at the independence of events in the next post.  
For now, just understand independence as one event having no influence on whether another event happens, and move on.

## Sample space

The set that collects all possible outcomes, including the 6 above, is called the sample space and is written with the symbol $$\mathcal S$$.

With 1 die,  
$$\mathcal S = \{1, 2, 3, 4, 5, 6\}$$  
With 2 dice,  
$$\mathcal S = \{(1,1), (1,2), \dots , (6,6)\}$$

Since it contains every possible outcome, $$P(\mathcal S)=1$$.

## Venn diagrams of sets

![Venn diagrams of complement, union, intersection, and the empty set (null)](/assets/img/posts/12/01.png){: width="2394" height="444" }
_Venn diagrams of complement, union, intersection, and the empty set (null)_

### Complement

$$
P(A')=1-P(A)
$$

This is the probability that event A does not happen.

### Union

$$
P(A \cup B)=P(A) + P(B) - P(A \cap B)
$$

This is the probability that event A <strong>or</strong> event B happens.  
We subtract the intersection once because $$P(A) + P(B)$$ includes the intersection twice.

### Intersection

$$
P(A\cap B)
$$

This is the probability that events A <strong>and</strong> B happen at the same time.

### Empty set (null)

$$
P(\emptyset)=0
$$

This is the probability that no event happens.

## Wrapping up

In this post, we looked at the concept of probability, random variables, and sets in probability.

In the next post, let's look at conditional probability and independence.
