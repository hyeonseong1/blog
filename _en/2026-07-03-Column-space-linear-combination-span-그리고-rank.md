---
title: "Column Space: Linear Combination, Span, and Rank"
date: 2026-07-03 17:29:29 +0900
slug: "Column-space-linear-combination-span-그리고-rank"
lang: en
categories: ["Linear Algebra"]
tags: ["RANK", "linear algebra", "SPAN", "linear combination", "linearly independent"]
excerpt: "In this post, we look at linear combination, span, and rank, which are needed to understand column space."
---

In this post, we look at linear combination, span, and rank, which are needed to understand column space.

We will also look at several important matrices.

## Linear combination

A linear combination is the sum of vectors, each multiplied by a scalar.

$$
\sum^{N}_{i=1} a_i \underline{v}_i
$$

In other words, a linear combination is a way to express a new vector within the <strong>subspace spanned</strong> by the given vectors, by multiplying them by scalars and adding them.

## Span

What is the space that vectors span?  
Let's look at the example below.

Suppose we have vectors x, y, and z.

$$
\underline{x} = \begin{bmatrix} 1 \\ 0 \\ 0 \end{bmatrix}, \underline{y} = \begin{bmatrix} 0 \\ 1 \\ 0 \end{bmatrix}, \underline{z} = \begin{bmatrix} 0 \\ 0 \\ 1 \end{bmatrix}
$$

If we think of each as a point in 3-dimensional coordinates, we can express every point in those coordinates through scalar multiplication.  
Expressed as a linear combination, this is as follows.

$$
\underline{v} = a_1 \underline{x} + a_2 \underline{y} + a_3 \underline{z} = \begin{bmatrix} v_1 \\ v_2 \\ v_3 \end{bmatrix}
$$

Visualizing the range that the vector $$v$$ can represent gives the following.

![](/assets/img/posts/5/01.png){: width="269" height="227" }

In this way, <strong>if a vector can be expressed as a linear combination of existing vectors, we say that it is in their span.</strong>  
Since stacking vectors gives a matrix, the concept of span is also used for matrices.  
The range that a matrix A spans is written as $$C(A)$$ or $$range(A)$$.

However, the information in all the vectors is not always preserved.  
The span is related to the number of columns of the matrix the vectors pass through. In particular, as with the vectors x, y, and z above, the full dimension is expressed only when the vectors being combined are linearly independent.

## Linearly independent?

Linear independence is defined as follows.

For N nonzero vectors $$v_i$$,

$$
a_1 \underline{v}_1 + a_2 \underline{v}_2 + \cdots + a_N \underline{v}_N = 0
$$

if the linear combination coefficients $$a_i$$ that satisfy the equation above must be $$a_1 = a_2 = \cdots = a_N =0$$, the vectors are linearly independent.

What this means is that vectors are linearly independent when you cannot obtain one of them by scaling another.

A typical example of linear independence is orthogonal vectors.

Incidentally, when a vector is an essential component of a space, it is called a basis vector.

## Rank

Rank is the number of linearly independent columns (or rows) of a matrix.

Let's understand it through the examples below.  
1\. The rank of matrix A is $$rank(A)=1$$.

$$
A = \begin{bmatrix} 1 & 2 & 3 \\ 0 & 0 & 0 \\ 0 & 0 & 0 \end{bmatrix}
$$

2\. The rank of matrix B is $$rank(B)=2$$.

$$
B = \begin{bmatrix} 1 & 0 & 3 \\ 0 & 2& 0 \\ 0 & 0 & 0 \end{bmatrix}
$$

3\. The rank of matrix C is $$rank(C)=3$$.

$$
C = \begin{bmatrix} 1 & 0 & 0 \\ 0 & 2 & 0 \\ 0 & 0 & 3 \end{bmatrix}
$$

Are you getting a feel for it?  
If no vector can be expressed by scaling another, they are linearly independent.  
Count how many linearly independent vectors there are, and that is the rank of the matrix.

Next, here are the properties of rank and some terminology.

### Properties of rank

1\. $$rank(A)=rank(A^\top)$$  
This holds because if the columns are linearly independent, transposing turns the columns into rows, and linear independence is preserved in the process.  
Let's look at the example below.

$$
\begin{bmatrix} 1 & 0 \\ 2 & 1 \\ 3 & 2 \end{bmatrix} = {\begin{bmatrix} 1 & 2 & 3 \\ 0 & 1 & 2 \end{bmatrix}}^\top
$$

From the equation above, we can see that $$rank(A)=rank(A^\top)$$.

### Terms often used with rank

2\. full row rank  
When the number of rows &lt; the number of columns, $$rank(A) = n(A_\text{row})$$

3\. full column rank  
When the number of rows &gt; the number of columns, $$rank(A) = n(A_\text{col})$$

4\. full rank (for a square matrix)  
When the number of rows = the number of columns, $$rank(A) = n(A_\text{col}) = n(A_\text{row})$$

5\. rank deficient  
When the number of rows = the number of columns, $$rank(A) < n(A_\text{row}) \,\, \text{or} \,\, rank(A) < n(A_\text{col})$$

## Various matrices

### 1. Identity matrix

For a matrix A,

$$
AI=A
$$

the matrix $$I$$ that satisfies this is called the identity matrix.

### 2. Inverse matrix

For a matrix A, the matrix that gives the identity matrix ($$I$$) when multiplied by A is called the inverse matrix.

$$
AA^{-1}=I
$$

### 3. Diagonal matrix

A matrix A with at least one nonzero element on its diagonal (and zeros elsewhere) is called a diagonal matrix ($$D$$).

$$
\underline{v}=\begin{bmatrix}v_1\\v_2\\v_3\end{bmatrix}, \quad D = \text{diag}(\underline{v}) = \begin{bmatrix} v_1 & 0 & 0 \\ 0 & v_2 & 0 \\ 0 & 0 & v_3 \end{bmatrix}
$$

This is also a diagonal matrix.

$$
\begin{bmatrix} 0 & 0 \\ 0 & 1 \end{bmatrix}
$$

### 4. Square matrix

A matrix A with the same number of rows and columns is called a square matrix.  
ex. (n x n) matrix

### 5. Orthogonal matrix

For a square matrix A, if its <strong>column vectors are mutually orthogonal and each has magnitude 1</strong>, it is called an orthogonal matrix ($$Q$$).

Note that the magnitude is 1.  
$$QQ^{-1}=I$$, and each column vector of Q has magnitude 1.

Matrix multiplication is, in order, the inner product of rows and columns.  
Since the inner product of different columns is 0, the following holds. ($$Q^\top Q=I$$)

Now, multiplying both sides by $$Q^{-1}$$

$$
Q^\top=Q^{-1}
$$

gives this result.

This result has the advantage that the inverse matrix, which is complicated to compute, can be replaced by the transpose.

## Wrapping up

In this post, we looked at column space, which is very important from the linear transformation perspective of matrices.  
These concepts are the most important foundations of linear algebra, so be sure to understand them before moving on.

In the next post, we look at the null space and how to compute linear transformations of matrices in order to find solutions.
