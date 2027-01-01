---
title: "Gauss-Jordan Elimination"
date: 2026-07-06 16:01:08 +0900
slug: "가우스-조던-소거법-Gauss-Jordan-Elimination"
lang: en
categories: ["Linear Algebra"]
tags: ["linear algebra", "Gauss-Jordan elimination", "system of linear equations"]
excerpt: "In this post, we look at Gauss-Jordan elimination, one of the ways to solve Ax = b. The idea behind this operation is to build an identity matrix."
---

In this post, we look at Gauss-Jordan elimination, one of the ways to solve $$A\underline x = \underline b$$.

The idea behind this operation is to build an identity matrix.

For example, we turn equations like $$x+2y =4 \\ 2x+5y=9$$ into the form $$x=2, \, y=1$$.

## Gauss-Jordan elimination

$$
x+2y=4 \\ 2x+5y=9
$$

Solving a system of linear equations like this with Gauss-Jordan elimination goes as follows.

1\. Build the augmented matrix.

$$
\left[\begin{array}{cc|c} 1 & 2 & 4 \\ 2 & 5 & 9 \end{array}\right]
$$

2\. Multiply both sides by a nonzero constant.

$$
\left[\begin{array}{cc|c} 1 & 2 & 4 \\ -1 & -\frac{5}{2} & -\frac{9}{2} \end{array}\right]
$$

3\. Add or subtract the scaled row to or from another row.

$$
\left[\begin{array}{cc|c} 1 & 2 & 4 \\ 0 & -\frac{1}{2} & -\frac{1}{2} \end{array}\right]
$$

4\. Swap rows. (optional)  
5\. Repeat steps 2 to 4 until the identity matrix appears.

$$
\left[\begin{array}{cc|c} 1 & 0 & 2 \\ 0 & -\frac{1}{2} & -\frac{1}{2} \end{array}\right]
$$

$$
\left[\begin{array}{cc|c} 1 & 0 & 2 \\ 0 & 1 & 1 \end{array}\right]
$$

Therefore $$x=2, y=1$$.

### Another example (solving a system of linear equations with 3 variables)

$$
\begin{aligned}
2x + y - z &= 8 \\
-3x - y + 2z &= -11 \\
-2x + y + 2z &= -3
\end{aligned}
$$

As an augmented matrix:

$$
\left[
\begin{array}{ccc|c}
2 & 1 & -1 & 8 \\
-3 & -1 & 2 & -11 \\
-2 & 1 & 2 & -3
\end{array}
\right]
$$

\$$\textbf{Step 1. } R_1 \to \dfrac{1}{2}R_1$$

$$
\left[
\begin{array}{ccc|c}
1 & \tfrac{1}{2} & -\tfrac{1}{2} & 4 \\
-3 & -1 & 2 & -11 \\
-2 & 1 & 2 & -3
\end{array}
\right]
$$

\$$\textbf{Step 2. } R_2 \to R_2 + 3R_1,\quad R_3 \to R_3 + 2R_1$$

$$
\left[
\begin{array}{ccc|c}
1 & \tfrac{1}{2} & -\tfrac{1}{2} & 4 \\
0 & \tfrac{1}{2} & \tfrac{1}{2} & 1 \\
0 & 2 & 1 & 5
\end{array}
\right]
$$

\$$\textbf{Step 3. } R_2 \to 2R_2$$

$$
\left[
\begin{array}{ccc|c}
1 & \tfrac{1}{2} & -\tfrac{1}{2} & 4 \\
0 & 1 & 1 & 2 \\
0 & 2 & 1 & 5
\end{array}
\right]
$$

\$$\textbf{Step 4. } R_3 \to R_3 - 2R_2$$

$$
\left[
\begin{array}{ccc|c}
1 & \tfrac{1}{2} & -\tfrac{1}{2} & 4 \\
0 & 1 & 1 & 2 \\
0 & 0 & -1 & 1
\end{array}
\right]
$$

\$$\textbf{Step 5. } R_3 \to -R_3$$

$$
\left[
\begin{array}{ccc|c}
1 & \tfrac{1}{2} & -\tfrac{1}{2} & 4 \\
0 & 1 & 1 & 2 \\
0 & 0 & 1 & -1
\end{array}
\right]
$$

\$$\textbf{Step 6. } R_1 \to R_1 + \tfrac{1}{2}R_3,\quad R_2 \to R_2 - R_3$$

$$
\left[
\begin{array}{ccc|c}
1 & \tfrac{1}{2} & 0 & \frac{7}{2} \\
0 & 1 & 0 & 3 \\
0 & 0 & 1 & -1
\end{array}
\right]
$$

\$$\textbf{Step 7. } R_1 \to R_1 - \tfrac{1}{2}R_2$$

$$
\left[
\begin{array}{ccc|c}
1 & 0 & 0 & 2 \\
0 & 1 & 0 & 3 \\
0 & 0 & 1 & -1
\end{array}
\right]
$$

Therefore

$$
x = 2,\quad y = 3,\quad z = -1
$$

## Wrapping up

In this post, we looked at Gauss-Jordan elimination.

In the next post, we look at the inverse matrix, determinant, trace, and least squares.
