---
title: "高斯-若尔当消元法 (Gauss-Jordan Elimination)"
date: 2026-07-06 16:01:08 +0900
slug: "가우스-조던-소거법-Gauss-Jordan-Elimination"
lang: zh-CN
categories: ["线性代数"]
tags: ["线性代数", "高斯-若尔当消元法", "线性方程组"]
excerpt: "本文介绍求解 Ax = b 的方法之一：高斯-若尔当消元法。该运算的思路在于构造单位矩阵。例如，把 x+2y =4  2x+5y=9 这样的式子整理成 x=2, , y=1 这样的形式。"
---

本文介绍求解 $$A\underline x = \underline b$$ 的方法之一：高斯-若尔当消元法。

该运算的思路在于构造单位矩阵。

例如，把 $$x+2y =4 \\ 2x+5y=9$$ 这样的式子整理成 $$x=2, \, y=1$$ 这样的形式。

## 高斯-若尔当消元法

$$
x+2y=4 \\ 2x+5y=9
$$

用高斯-若尔当消元法求解这样的线性方程组，步骤如下。

1\. 构造增广矩阵。

$$
\left[\begin{array}{cc|c} 1 & 2 & 4 \\ 2 & 5 & 9 \end{array}\right]
$$

2\. 两边同乘以非零常数。

$$
\left[\begin{array}{cc|c} 1 & 2 & 4 \\ -1 & -\frac{5}{2} & -\frac{9}{2} \end{array}\right]
$$

3\. 将乘以常数后的行加到其他行，或从其他行中减去。

$$
\left[\begin{array}{cc|c} 1 & 2 & 4 \\ 0 & -\frac{1}{2} & -\frac{1}{2} \end{array}\right]
$$

4\. 交换行的位置。(可选)  
5\. 重复步骤 2\~4，直到出现单位矩阵。

$$
\left[\begin{array}{cc|c} 1 & 0 & 2 \\ 0 & -\frac{1}{2} & -\frac{1}{2} \end{array}\right]
$$

$$
\left[\begin{array}{cc|c} 1 & 0 & 2 \\ 0 & 1 & 1 \end{array}\right]
$$

因此 $$x=2, y=1$$。

### 补充示例 (求解 3 个变量的线性方程组)

$$
\begin{aligned}
2x + y - z &= 8 \\
-3x - y + 2z &= -11 \\
-2x + y + 2z &= -3
\end{aligned}
$$

用增广矩阵表示：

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

因此

$$
x = 2,\quad y = 3,\quad z = -1
$$

## 结语

本文介绍了高斯-若尔当消元法。

下一篇文章将介绍逆矩阵、行列式、迹以及最小二乘法。
