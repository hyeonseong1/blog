---
title: "ガウス・ジョルダンの消去法 (Gauss-Jordan Elimination)"
date: 2026-07-06 16:01:08 +0900
slug: "가우스-조던-소거법-Gauss-Jordan-Elimination"
lang: ja-JP
categories: ["線形代数学"]
tags: ["線形代数", "ガウス・ジョルダンの消去法", "連立一次方程式"]
excerpt: "本記事では、Ax = b を解く方法の一つであるガウス・ジョルダンの消去法について見ていく。この演算のアイデアは、単位行列を作ることにある。たとえば、x+2y =4  2x+5y=9 という式を x=2, , y=1 のように整理することである。"
---

本記事では、$$A\underline x = \underline b$$ を解く方法の一つであるガウス・ジョルダンの消去法について見ていく。

この演算のアイデアは、単位行列を作ることにある。

たとえば、$$x+2y =4 \\ 2x+5y=9$$ という式を $$x=2, \, y=1$$ のように整理することである。

## ガウス・ジョルダンの消去法

$$
x+2y=4 \\ 2x+5y=9
$$

このような連立一次方程式をガウス・ジョルダンの消去法で解くと次のようになる。

1\. 拡大行列を作る。

$$
\left[\begin{array}{cc|c} 1 & 2 & 4 \\ 2 & 5 & 9 \end{array}\right]
$$

2\. 両辺に 0 でない定数を掛ける。

$$
\left[\begin{array}{cc|c} 1 & 2 & 4 \\ -1 & -\frac{5}{2} & -\frac{9}{2} \end{array}\right]
$$

3\. 定数倍した行を他の行に足すか引く。

$$
\left[\begin{array}{cc|c} 1 & 2 & 4 \\ 0 & -\frac{1}{2} & -\frac{1}{2} \end{array}\right]
$$

4\. 行どうしを入れ替える。(任意)  
5\. 単位行列になるまで 2\~4 を繰り返す。

$$
\left[\begin{array}{cc|c} 1 & 0 & 2 \\ 0 & -\frac{1}{2} & -\frac{1}{2} \end{array}\right]
$$

$$
\left[\begin{array}{cc|c} 1 & 0 & 2 \\ 0 & 1 & 1 \end{array}\right]
$$

したがって $$x=2, y=1$$ である。

### 追加の例 (3 変数の連立一次方程式を解く)

$$
\begin{aligned}
2x + y - z &= 8 \\
-3x - y + 2z &= -11 \\
-2x + y + 2z &= -3
\end{aligned}
$$

拡大行列で表すと：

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

したがって

$$
x = 2,\quad y = 3,\quad z = -1
$$

## まとめ

本記事では、ガウス・ジョルダンの消去法について見てきた。

次の記事では、逆行列、行列式、トレース、そして最小二乗法について見ていく。
