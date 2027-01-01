---
title: "Gram-Schmidt Orthogonalization"
date: 2026-07-25 19:10:06 +0900
slug: "그람-슈미츠-직교화-Gram-Schmidt-Orthogonalization-QR-분해"
lang: en
categories: ["Linear Algebra"]
tags: ["Orthogonal", "linear algebra", "orthonormal", "Gram-Schmidt orthogonalization", "orthogonal vectors", "orthogonal matrix"]
excerpt: "In this post, we look at Gram-Schmidt orthogonalization, a way to make vectors orthogonal."
---

In this post, we look at Gram-Schmidt orthogonalization, a way to make vectors orthogonal.  
This method is used later in mathematical techniques that turn a matrix into a form that is easier to handle, such as QR decomposition.

## Why does orthogonality matter?

The reason is that <span class="ul">transposing an orthogonal matrix gives its inverse</span>. (The vectors must have magnitude 1.)  
The matrices we deal with in real experiments and work are hard or impossible to invert for various reasons, such as having decimal values or a very large number of elements.  
(In fact, Gauss-Jordan elimination requires a computational cost of $$\mathcal O(n^3)$$.)  
So orthogonal matrices, whose rows or columns are orthonormal vectors, are extremely useful.  
<strong>orthonormal vector:</strong> a vector with magnitude 1 that is orthogonal to the others  
<strong>orthogonal matrix:</strong> a matrix whose elements are orthonormal vectors

## Gram-Schmidt orthogonalization

Let's look at the formula first and then work out the principle.  
Suppose we have $$\{\vec{a}_1,\vec{a}_2,\vec{a}_3,\vec{a}_4,\vec{a}_5\}\in\mathbb{R}^N$$ different linearly independent $$N$$-dimensional real vectors.  
Gram-Schmidt orthogonalization is a technique for making linearly independent vectors orthogonal to one another, so we need a reference.

### 1. Setting the reference

$$
\vec{v_1}=\vec{a_1}.
$$

### 2. Invertible transformation

$$
\vec{v_2}=\vec{a_2}-\left(\vec{a_2}^\top \frac{ \vec{v_1} }{\| \vec{v_1} \|}\right) \frac{\vec{v_1} }{\| \vec{v_1} \|},
$$

Here $$\left(\vec{a_2}^\top\frac{ \vec{v_1} }{\vert \vec{v_1} \vert }\right)$$ determines the magnitude and $$\frac{ \vec{v_1} }{\vert \vec{v_1} \vert }$$ determines the direction.  
We rearrange it as follows and use that.

$$
\vec{v_2}=\vec{a_2}-\left(\vec{a_2}^\top \frac{ \vec{v_1} }{\| \vec{v_1} \|^2}\right)\vec{v_1}.
$$

(Note: Norm means the 2-norm.)

### 3. Finding a vector perpendicular to the rest

Since $$\vec{v_1}$$ and $$\vec{v_2}$$ are perpendicular to each other, we can think of the plane that these vectors span.  
Then we just make $$\vec{v_3}$$ a vector perpendicular to that plane.

$$
\begin{align} 
\vec{v_3}&=\vec{a_3}-V(V^\top V)^{-1}V^\top\vec{a_3}\\ 
&=\begin{bmatrix}\vec{v_1} & \vec{v_2}\end{bmatrix}\left(\begin{bmatrix}\vec{v_1}^\top \\ \vec{v_2}^\top\end{bmatrix}\begin{bmatrix}\vec{v_1} & \vec{v_2}\end{bmatrix}\right)^{-1}\begin{bmatrix}\vec{v_1}^\top \\ \vec{v_2}^\top\end{bmatrix}\vec{a_3}\\ 
&=\vec{a_3}-\begin{bmatrix}\vec{v_1} & \vec{v_2}\end{bmatrix}\left(\begin{bmatrix}\|\vec{v_1}\|^2 & 0 \\ 0 & \|\vec{v_2}\|^2\end{bmatrix}\right)^{-1}\begin{bmatrix}\vec{v_1}^\top \\ \vec{v_2}^\top\end{bmatrix}\vec{a_3}\\ 
&=\vec{a_3}-\begin{bmatrix}\vec{v_1} & \vec{v_2}\end{bmatrix}\left(\begin{bmatrix}\frac{1}{\|\vec{v_1}\|^2} & 0 \\ 0 & \frac{1}{\|\vec{v_2}\|^2}\end{bmatrix}\right)\begin{bmatrix}\vec{v_1}^\top \\ \vec{v_2}^\top\end{bmatrix}\vec{a_3}\\ 
&=\vec{a_3}-\begin{bmatrix}\frac{\vec{v_1}}{\| \vec{v_1} \|^2} & \frac{\vec{v_2}}{\| \vec{v_2} \|^2} \end{bmatrix}\begin{bmatrix}\vec{v_1}^\top \\ \vec{v_2}^\top\end{bmatrix}\vec{a_3}\\ 
&=\vec{a_3}-\frac{\vec{a_3}^\top \vec{v_1}}{\|\vec{v_1}\|^2}\vec{v_1} -\frac{\vec{a_3}^\top \vec{v_2}}{\|\vec{v_2}\|^2}\vec{v_2} 
\end{align}.
$$

The rest can be found in the same way.

$$
\vec{v_4}=\vec{a_4}-\frac{\vec{a_4}^\top \vec{v_1} }{ \|\vec{v_1}\|^2 } -\frac{\vec{a_4}^\top \vec{v_2} }{ \|\vec{v_2}\|^2 } -\frac{\vec{a_4}^\top \vec{v_3} }{ \|\vec{v_3}\|^2 }.
$$

$$
\vec{v_5}=\vec{a_5}-\frac{\vec{a_5}^\top \vec{v_1} }{ \|\vec{v_1}\|^2 } -\frac{\vec{a_5}^\top \vec{v_2} }{ \|\vec{v_2}\|^2 } -\frac{\vec{a_5}^\top \vec{v_3} }{ \|\vec{v_3}\|^2 } -\frac{\vec{a_5}^\top \vec{v_4} }{ \|\vec{v_4}\|^2 }.
$$

### 4. Normalizing to magnitude=1

$$
\vec{q_1}=\frac{\vec{v_1}}{\|\vec{v_1}\|}, \\ \vec{q_2}=\frac{\vec{v_2}}{\|\vec{v_2}\|}, \\ \vec{q_3}=\frac{\vec{v_3}}{\|\vec{v_3}\|}, \\ \vec{q_4}=\frac{\vec{v_4}}{\|\vec{v_4}\|}, \\ \vec{q_5}=\frac{\vec{v_5}}{\|\vec{v_5}\|}.
$$

## Why are they perpendicular?

Let's look at the process of Gram-Schmidt orthogonalization from a geometric point of view.

First, we set a reference and made a vector perpendicular to it.  
As a figure, this looks like the following.

![](/assets/img/posts/18/01.png){: width="438" height="288" }

We made the red vector, which has the same direction as the reference and whose magnitude reaches the foot of the perpendicular dropped from $$\vec{a_2}$$, and subtracted it from $$\vec{a_2}$$ to get $$\vec{v_2}$$, the perpendicular vector.  
One thing to note is that $$C(A)$$ is drawn in 2 dimensions only because of the limits of visualization, and that every vector spans within $$C(A)$$ dimensions.  
That is, in the figure $$\vec{a_2}$$ seems to span a dimension outside $$C(A)$$, but it actually spans within $$C(A)$$ dimensions.  
So far, this is easy.

The next part is a little more complicated.  
We need to make a vector perpendicular to the plane formed by two vectors.

![](/assets/img/posts/18/02.png){: width="413" height="307" }

If we find the vector that lies with $$\vec{v_1}$$ and $$\vec{v_2}$$ and whose length reaches the foot of the perpendicular dropped from $$\vec{a_3}$$, and subtract that vector from $$\vec{a_3}$$, we get a vector perpendicular to the other two. (I did not draw the figure well, but it is conceptually right.)  
In the figure, $$\hat{x}$$ is the vector we are looking for, and $$A=\begin{bmatrix}\vec{v_1} & \vec{v_2}\end{bmatrix}$$.  
So we need to express $$\hat{x}$$ in terms of $$A$$ to be able to compute it.

This can be solved with least squares.  
Put simply, since the yellow vector and the blue vector in the figure are perpendicular, we use the property that their inner product is 0 and rearrange for one variable.  
For a detailed explanation, see the least squares part of [https://ofrl.tistory.com/8](/blog/en/posts/%EC%97%AD%ED%96%89%EB%A0%AC-%ED%96%89%EB%A0%AC%EC%8B%9D-%EB%8C%80%EA%B0%81%ED%95%A9-%EA%B7%B8%EB%A6%AC%EA%B3%A0-%EC%B5%9C%EC%86%8C%EC%9E%90%EC%8A%B9%EB%B2%95/).

For the remaining vectors, simply repeating the same steps makes them orthogonal.  
From $$\vec{v_4}$$ on, it becomes a solid or a higher dimension rather than a plane, so it cannot be visualized, but you can simply think of it as several vectors on one plane that are perpendicular to each other.  
So Gram-Schmidt orthogonalization can be written as the following simple formula.

$$
\vec{v_n}=\vec{a_n}-\sum^{n-1}_{i=1}\frac{\vec{a_n}^\top \vec{v_i}}{\|\vec{v_i}\|^2}\vec{v_i}
$$

.

## Wrapping up

In this post, we looked at Gram-Schmidt orthogonalization.  
It is easy if you memorize the formula, but interpreting its meaning properly was not.

In the next post, we cover QR decomposition, which uses Gram-Schmidt orthogonalization.
