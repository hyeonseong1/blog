---
title: "그람-슈미츠 직교화 (Gram-Schmidt Orthogonalization)"
date: 2026-07-25 19:10:06 +0900
slug: "그람-슈미츠-직교화-Gram-Schmidt-Orthogonalization-QR-분해"
categories: ["선형대수학"]
tags: ["Orthogonal", "선형대수", "orthonormal", "그람-슈미츠 직교화", "직교벡터", "직교행렬"]
excerpt: "이번 포스트에서는 벡터를 직교하게 만들 수 있는 방법인 그람-슈미츠 직교화에 대해서 알아보겠다. 이 방법은 이후 QR 분해와 같은 행렬을 다루기 쉬운 형태로 만드는 수학적 기법에 사용된다."
---

이번 포스트에서는 벡터를 직교하게 만들 수 있는 방법인 그람-슈미츠 직교화에 대해서 알아보겠다.  
이 방법은 이후 QR 분해와 같은 행렬을 다루기 쉬운 형태로 만드는 수학적 기법에 사용된다.

## 직교가 왜 중요할까?

그 이유는 <span class="ul">직교 행렬은 전치할 경우 역행렬이 되기 때문</span>이다. (단, 벡터 크기가 1이어야 함)  
실제 실험이나 작업 등을 할 때 다루는 행렬들은 소수점이거나 원소가 매우 많은 등의 여러 이유로 인해 역행렬 구하기가 어렵거나 불가능하다.  
(실제로 가우스-조던 소거법은 $$\mathcal O(n^3)$$의 계산 비용을 요구한다.)  
따라서 orthonomal vector가 행 또는 열인 orthogonal matrix가 굉장히 유용하게 쓰인다.  
<strong>orthonomal vector:</strong> 크기가 1이고 직교하는 벡터  
<strong>orthogonal matrix:</strong> orthonormal vector를 원소로 가지는 행렬

## 그람-슈미츠 직교화

먼저 공식부터 보고 원리를 파악해보자.  
Linearly independent한 서로 다른 $$N$$차원 실수 벡터가 $$\{\vec{a}_1,\vec{a}_2,\vec{a}_3,\vec{a}_4,\vec{a}_5\}\in\mathbb{R}^N$$ 있다고 하자.  
그람-슈미츠 직교화는 linearly independent한 벡터들을 서로 직교하게 만드는 기법이므로 기준이 필요히다.

### 1. 기준 잡기

$$
\vec{v_1}=\vec{a_1}.
$$

### 2. Invertable 변환

$$
\vec{v_2}=\vec{a_2}-\left(\vec{a_2}^\top \frac{ \vec{v_1} }{\| \vec{v_1} \|}\right) \frac{\vec{v_1} }{\| \vec{v_1} \|},
$$

여기서 $$\left(\vec{a_2}^\top\frac{ \vec{v_1} }{\vert \vec{v_1} \vert }\right)$$은 크기를 결정하고, $$\frac{ \vec{v_1} }{\vert \vec{v_1} \vert }$$은 방향을 결정한다.  
아래와 같이 정리하여 사용한다.

$$
\vec{v_2}=\vec{a_2}-\left(\vec{a_2}^\top \frac{ \vec{v_1} }{\| \vec{v_1} \|^2}\right)\vec{v_1}.
$$

(참고: Norm은 2-norm을 의미한다.)

### 3. 나머지와 수직한 벡터 찾기

$$\vec{v_1}$$, $$\vec{v_2}$$는 서로 수직하므로, 벡터가 span하는 한 평면을 생각할 수 있다.  
그럼 $$\vec{v_3}$$는 해당 평면과 수직하는 벡터로 만들면 된다.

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

나머지도 위와 동일하게 구할 수 있다.

$$
\vec{v_4}=\vec{a_4}-\frac{\vec{a_4}^\top \vec{v_1} }{ \|\vec{v_1}\|^2 } -\frac{\vec{a_4}^\top \vec{v_2} }{ \|\vec{v_2}\|^2 } -\frac{\vec{a_4}^\top \vec{v_3} }{ \|\vec{v_3}\|^2 }.
$$

$$
\vec{v_5}=\vec{a_5}-\frac{\vec{a_5}^\top \vec{v_1} }{ \|\vec{v_1}\|^2 } -\frac{\vec{a_5}^\top \vec{v_2} }{ \|\vec{v_2}\|^2 } -\frac{\vec{a_5}^\top \vec{v_3} }{ \|\vec{v_3}\|^2 } -\frac{\vec{a_5}^\top \vec{v_4} }{ \|\vec{v_4}\|^2 }.
$$

### 4. 크기=1로 정규화

$$
\vec{q_1}=\frac{\vec{v_1}}{\|\vec{v_1}\|}, \\ \vec{q_2}=\frac{\vec{v_2}}{\|\vec{v_2}\|}, \\ \vec{q_3}=\frac{\vec{v_3}}{\|\vec{v_3}\|}, \\ \vec{q_4}=\frac{\vec{v_4}}{\|\vec{v_4}\|}, \\ \vec{q_5}=\frac{\vec{v_5}}{\|\vec{v_5}\|}.
$$

## 어떻게 수직일까?

기하학적인 관점에서 그람-슈미츠 직교화 과정을 살펴보자.

먼저 기준점을 잡고 그와 수직한 벡터를 만들었다.  
이를 그림으로 표현하면 다음과 같다.

![](/assets/img/posts/18/01.png){: width="438" height="288" }

기준의 방향과 동일하면서, $$\vec{a_2}$$에서 수선의 발을 내린 위치까지를 크기로 가지는 빨간색 벡터를 만들고, 이를 $$\vec{a_2}$$와 빼서 수직한 벡터인 $$\vec{v_2}$$를 얻어냈다.  
하나 유의해야할 점은 $$C(A)$$가 시각화 한계로 인해 2차원으로 그려졌을 뿐이지, 모든 벡터는 $$C(A)$$ 차원에서 span한다는 점을 생각해야 한다.  
즉, 그림 상으로는 $$\vec{a_2}$$가 $$C(A)$$ 바깥의 차원에서 span하는 것처럼 보이지만 실제로는 $$C(A)$$ 차원 안에서 span한다는 것이다.  
여기까지는 쉽다.

다음부터가 조금 복잡하다.  
두 개의 벡터가 이루는 평면 수직한 벡터를 만들어야 한다.

![](/assets/img/posts/18/02.png){: width="413" height="307" }

$$\vec{v_1}$$, $$\vec{v_2}$$와 동시에 수직하면서 $$\vec{a_3}$$에서 수선의 발을 내린 거리까지를 크기로 갖는 벡터를 찾고 $$\vec{a_3}$$에서 그 벡터를 빼면 나머지 두 벡터와 수직한 벡터를 찾을 수 있다. (그림을 잘 못그렸긴 했는데 개념적으로는 맞다.)  
그림에서 $$\hat{x}$$는 찾고자 하는 벡터이고, $$A=\begin{bmatrix}\vec{v_1} & \vec{v_2}\end{bmatrix}$$이다.  
따라서 $$\hat{x}$$를 $$A$$에 대해서 표현해야 계산이 가능하다.

이는 최소자승법으로 풀 수 있다.  
간단히 설명하자면, 그림의 노란색 벡터와 파란색 벡터가 수직하므로 내적하면 0인 성질을 이용하여 한 변수에 대해 정리하는 것이다.  
자세한 설명은 [https://ofrl.tistory.com/8](/blog/posts/%EC%97%AD%ED%96%89%EB%A0%AC-%ED%96%89%EB%A0%AC%EC%8B%9D-%EB%8C%80%EA%B0%81%ED%95%A9-%EA%B7%B8%EB%A6%AC%EA%B3%A0-%EC%B5%9C%EC%86%8C%EC%9E%90%EC%8A%B9%EB%B2%95/)의 최소자승법 파트를 참고하면 된다.

나머지 벡터에 대해서는 그대로 반복만 하면 직교하게 만들 수 있다.  
$$\vec{v_4}$$부터는 평면이 아닌 입체 또는 그 이상의 차원이게 되어 시각화는 불가하지만, 간단하게 한 평면에 벡터가 여러개 있고 서로 수직하다고 생각하면 된다.  
따라서 그람-슈미츠 직교화를 간단하게 공식화하면 다음과 같다.

$$
\vec{v_n}=\vec{a_n}-\sum^{n-1}_{i=1}\frac{\vec{a_n}^\top \vec{v_i}}{\|\vec{v_i}\|^2}\vec{v_i}
$$

.

## 마무리

이번 포스트에서는 그람-슈미츠 직교화에 대해서 알아보았다.  
공식을 암기하면 쉽지만 그 의미를 제대로 해석하기는 쉽지 않았다.

다음 포스트에서는 그람-슈미츠 직교화를 활용한 QR 분해에 대해서 다루겠다.
