---
title: "Column space: linear combination, span, 그리고 rank"
date: 2026-07-03 17:29:29 +0900
slug: "Column-space-linear-combination-span-그리고-rank"
categories: ["선형대수학"]
tags: ["RANK", "선형대수", "SPAN", "선형결합", "linearly independent"]
excerpt: "이번 포스트에서는 column space를 이해하는데 필요한 linear combination, span, 그리고 rank에 대해서 알아보겠다."
---

이번 포스트에서는 column space를 이해하는데 필요한 linear combination, span, 그리고 rank에 대해서 알아보겠다.

그리고 여러 의미있는 행렬들에 대해서 알아보겠다.

## Linear combination (선형 결합)

Linear combination은 각 벡터를 스칼라배하여 합한 것을 의미한다.

$$
\sum^{N}_{i=1} a_i \underline{v}_i
$$

Linear combination의 의미는 주어진 벡터들에 스칼라를 곱해 합함으로써, 그 벡터들이 <strong>span하는 부분공간</strong> 내에서 새로운 벡터를 표현하는 방법이다.

## Span

벡터들이 span하는 공간이라는 것이 무엇일까?  
아래 예시를 보자.

벡터 x, y, z가 있다.

$$
\underline{x} = \begin{bmatrix} 1 \\ 0 \\ 0 \end{bmatrix}, \underline{y} = \begin{bmatrix} 0 \\ 1 \\ 0 \end{bmatrix}, \underline{z} = \begin{bmatrix} 0 \\ 0 \\ 1 \end{bmatrix}
$$

각각을 3차원 좌표 상의 점으로 생각하면, 스칼라 배를 통해 3차원 좌표 상의 모든 점을 표현할 수 있다.  
이를 linear combination으로 나타내면 다음과 같다.

$$
\underline{v} = a_1 \underline{x} + a_2 \underline{y} + a_3 \underline{z} = \begin{bmatrix} v_1 \\ v_2 \\ v_3 \end{bmatrix}
$$

벡터 $$v$$가 나타낼 수 있는 범위를 시각화하면 아래와 같다.

![](/assets/img/posts/5/01.png){: width="269" height="227" }

이처럼 <strong>기존 벡터들의 linear combination을 통해 어떠한 벡터를 표현할 수 있으면, 그 벡터는 span 한다고 표현한다.</strong>  
벡터를 쌓으면 행렬이 되기 때문에 행렬도 span의 개념을 사용한다.  
이때, A 행렬이 span하는 범위는 $$C(A)$$ 또는 $$range(A)$$라고 표현한다.

다만, 항상 모든 벡터의 정보가 유지되는 것은 아니다.  
벡터의 span은 통과하는 행렬의 column 개수와 연관이 있는데 특히, 위에서 다룬 벡터 x, y, z 처럼 linearly independent (선형 독립)인 벡터들끼리 linear combination을 해야 차원 정보가 전부 표현된다.

## Linearly independent?

Linearly independent의 정의는 다음과 같다.

0 벡터가 아닌 N개의 벡터 $$v_i$$에 대하여,

$$
a_1 \underline{v}_1 + a_2 \underline{v}_2 + \cdots + a_N \underline{v}_N = 0
$$

위 식을 만족하는 linear combination coefficient $$a_i$$가 $$a_1 = a_2 = \cdots = a_N =0$$이면, 벡터가 linearly independent하다.

뭔 뜻이냐면, 특정 벡터를 스칼라배 해도 다른 벡터를 구할 수 없어야 linearly independent하다는 것이다.

Linearly independent의 대표적인 예시가 orthogonal vector (직교 벡터)이다.

참고로, 어떤 벡터가 어떤 공간을 이루는 필수적인 구성요소가 되면, 그 벡터를 기저 벡터라고 부른다.

## Rank

Rank는 행렬이 가지는 linearly independent한 column (또는 row)의 개수이다.

아래 예시를 보며 이해해보자.  
1\. 행렬 A의 rank는 $$rank(A)=1$$이다.

$$
A = \begin{bmatrix} 1 & 2 & 3 \\ 0 & 0 & 0 \\ 0 & 0 & 0 \end{bmatrix}
$$

2\. 행렬 B의 rank는 $$rank(B)=2$$이다.

$$
B = \begin{bmatrix} 1 & 0 & 3 \\ 0 & 2& 0 \\ 0 & 0 & 0 \end{bmatrix}
$$

3\. 행렬 C의 rank는 $$rank(C)=3$$이다.

$$
C = \begin{bmatrix} 1 & 0 & 0 \\ 0 & 2 & 0 \\ 0 & 0 & 3 \end{bmatrix}
$$

조금 감이 오는가?  
어떠한 벡터로 다른 벡터를 스칼라배해도 표현할 수 없으면 linearly independent하다.  
Linearly independent한 벡터들이 몇 개 있는지를 세면 그것이 바로 행렬의 rank이다.

다음은 rank의 성질과 용어 정리이다.

### Rank의 성질

1\. $$rank(A)=rank(A^\top)$$  
Column 끼리 linearly independent하다면, 전치했을때 column이 row로 바뀌는데, 이 과정에서 linearly indepent함이 보존되기 때문에 성립한다.  
아래 예시를 보자.

$$
\begin{bmatrix} 1 & 0 \\ 2 & 1 \\ 3 & 2 \end{bmatrix} = {\begin{bmatrix} 1 & 2 & 3 \\ 0 & 1 & 2 \end{bmatrix}}^\top
$$

위 식을 통해 $$rank(A)=rank(A^\top)$$임을 알 수 있다.

### Rank를 다룰 때 많이 사용되는 용어 정리

2\. full row rank  
row의 수 &lt; column의 수일 때, $$rank(A) = n(A_\text{row})$$

3\. full column rank  
row의 수 &gt; column의 수일 때, $$rank(A) = n(A_\text{col})$$

4\. full rank  (square matrix 일 때)  
row의 수 = column의 수일 때, $$rank(A) = n(A_\text{col}) = n(A_\text{row})$$

5\. rank deficient  
row의 수 = column의 수일 때, $$rank(A) < n(A_\text{row}) \,\, \text{or} \,\, rank(A) < n(A_\text{col})$$

## 여러 행렬

### 1. 항등행렬 (identity matrix)

어떤 행렬 A에 대해,

$$
AI=A
$$

인 행렬 $$I$$를 항등행렬이라고 부른다.

### 2. 역행렬 (inverse matrix)

어떤 행렬 A에 대해, 자기 자신과 곱했을때 항등행렬($$I$$)이 나오는 행렬을 역행렬이라고 한다.

$$
AA^{-1}=I
$$

### 3. 대각행렬 (diagonal matrix)

어떤 행렬 A에 대해, 0이 아닌 원소가 행렬의 대각 성분에 1개 이상 위치하는 행렬을 대각행렬 ($$D$$)이라고 부른다.

$$
\underline{v}=\begin{bmatrix}v_1\\v_2\\v_3\end{bmatrix}, \quad D = \text{diag}(\underline{v}) = \begin{bmatrix} v_1 & 0 & 0 \\ 0 & v_2 & 0 \\ 0 & 0 & v_3 \end{bmatrix}
$$

이런 것도 대각행렬이다

$$
\begin{bmatrix} 0 & 0 \\ 0 & 1 \end{bmatrix}
$$

### 4. 정방행렬 (square matrix)

어떤 행렬 A에 대해, row와 column의 개수가 동일한 행렬을 정방행렬 (정사각행렬)이라고 부른다.  
ex. (n x n) matrix

### 5. 직교행렬 (orthogonal matrix)

정방 행렬 A에 대하여, 각 <strong>column vector가 서로 직교하고 크기가 1</strong>인 행렬을 직교행렬 ($$Q$$)이라고 한다.

여기서 크기가 1이라는 것에 주목하자.  
$$QQ^{-1}=I$$이면서 Q의 column vector 크기가 각각 1이다.

행렬 곱은 순서대로 행과 열의 내적이다.  
열끼리 내적하면 0이기 때문에 다음이 성립한다. ($$Q^\top Q=I$$)

이때, 양변에 $$Q^{-1}$$를 곱하면,

$$
Q^\top=Q^{-1}
$$

이라는 결과가 도출된다.

이 결과는 계산하기 복잡한 역행렬을 전치행렬로 치환할 수 있다는 장점을 가진다.

## 마무리

이번 포스트에서는 행렬의 선형변환 관점에서 매우 중요한 column space에 대하여 알아보았다.  
해당 개념들은 선형대수학의 가장 중요한 기초로 꼭 이해하고 넘어가야 한다.

다음 포스트에서는 해를 구하기 위해 null space와 행렬의 선형변환 계산에 대해 알아보겠다.
