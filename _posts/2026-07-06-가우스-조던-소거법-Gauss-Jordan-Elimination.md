---
title: "가우스-조던 소거법 (Gauss-Jordan Elimination)"
date: 2026-07-06 16:01:08 +0900
slug: "가우스-조던-소거법-Gauss-Jordan-Elimination"
categories: ["선형대수학"]
tags: ["선형대수", "가우스-조던 소거법", "선형연립방정식"]
excerpt: "이번 포스트에서는 Ax = b를 푸는 방법 중 하나인 가우스-조던 소거법에 대해서 알아보겠다."
---

이번 포스트에서는 $$A\underline x = \underline b$$를 푸는 방법 중 하나인 가우스-조던 소거법에 대해서 알아보겠다.

해당 연산의 아이디어는 단위 행렬을 만드는 것에 있다.

예를 들면, $$x+2y =4 \\ 2x+5y=9$$ 이런 수식을 $$x=2, \, y=1$$이렇게 정리하는 것이다.

## 가우스-조던 소거법

$$
x+2y=4 \\ 2x+5y=9
$$

와 같은 선형연립방정식을 가우스-조던 소거법으로 풀면 다음과 같다.

1\. 확장 행렬을 만든다.

$$
\left[\begin{array}{cc|c} 1 & 2 & 4 \\ 2 & 5 & 9 \end{array}\right]
$$

2\. 양변에 0이 아닌 상수배를 해준다.

$$
\left[\begin{array}{cc|c} 1 & 2 & 4 \\ -1 & -\frac{5}{2} & -\frac{9}{2} \end{array}\right]
$$

3\. 상수배한 행을 다른 행에 더하거나 뺀다.

$$
\left[\begin{array}{cc|c} 1 & 2 & 4 \\ 0 & -\frac{1}{2} & -\frac{1}{2} \end{array}\right]
$$

4\. 행끼리 자리를 바꾼다. (선택)  
5\. 단위행렬이 나올때 까지 2\~4를 반복한다.

$$
\left[\begin{array}{cc|c} 1 & 0 & 2 \\ 0 & -\frac{1}{2} & -\frac{1}{2} \end{array}\right]
$$

$$
\left[\begin{array}{cc|c} 1 & 0 & 2 \\ 0 & 1 & 1 \end{array}\right]
$$

따라서 $$x=2, y=1$$이다.

### 추가 예시 (변수 3개짜리 선형연립방정식 풀기)

$$
\begin{aligned}
2x + y - z &= 8 \\
-3x - y + 2z &= -11 \\
-2x + y + 2z &= -3
\end{aligned}
$$

확장 행렬로 표현하면:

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

따라서

$$
x = 2,\quad y = 3,\quad z = -1
$$

## 마무리

이번 포스트에서는 가우스-조던 소거법에 대해서 알아보았다.

다음 포스트에서는 역행렬, 행렬식, 대각합, 그리고 최소 자승법에 대해서 알아보겠다.
