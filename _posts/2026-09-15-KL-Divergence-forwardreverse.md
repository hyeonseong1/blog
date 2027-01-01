---
title: "KL-Divergence (forward/reverse)"
date: 2026-09-15 12:55:43 +0900
slug: "KL-Divergence-forwardreverse"
categories: ["확률과 통계"]
tags: ["확률과통계", "KLD"]
excerpt: "확률 분포의 차이를 정량화하는 방법인 KL-Divergence (KLD)! AI에서는 파라미터로 근사한다! 근데 주의할 점! KLD는 asymmetric하기 때문에 수식에 들어가는 변수 순서에 유의해야 한다! 어떻게 다른지 알아보자!"
---

확률 분포의 차이를 정량화하는 방법인 KL-Divergence (KLD)! AI에서는 파라미터로 근사한다! 근데 주의할 점! KLD는  
asymmetric하기 때문에 수식에 들어가는 변수 순서에 유의해야 한다! 어떻게 다른지 알아보자!

## Cross Entropy (CE)

사실 KLD를 알기전에 CE부터 알아야 한다. <strong>p를 실제 분포, q를 예측하는 분포라고 했을 때,</strong> CE는 아래와 같다.

$$
H(p,q)=-\sum p\log q.
$$

위 식의 의미는 <strong>실제 분포 p를 확률 분포 q로 예측했을때, 가지는 정보량</strong>을 의미한다. 아래 로그 그래프로 보면 훨씬 이해가 잘된다.

![https://namu.wiki/w/%EB%A1%9C%EA%B7%B8%ED%95%A8%EC%88%98](/assets/img/posts/30/01.webp){: width="586" height="454" }
_https://namu.wiki/w/%EB%A1%9C%EA%B7%B8%ED%95%A8%EC%88%98_

우리는 확률을 다룰 것이기 때문에, $$y=-\log q$$ 개형의 그래프에서 $$(0,1]$$ 구간만 보자. Loss function 관점에서 CE에 사용된 로그 함수를 보면, $$q$$ 확률이 낮을 때 (예측을 잘 못했을 때), 무한대에 가까운 손실을 주고, 확률이 높을 때 (예측을 잘 했을 때), 0에 가깝거나 0의 손실을 준다. 심지어 로그 함수는 $$(0,1]$$ 구간에서 개형이 exponential하고 미분 가능하기 때문에 AI에서 자주 사용된다.

## KLD

KLD는 CE에서 약간의 트릭 (0 더하기 테크닉)이 사용된다.

$$
\begin{align}H(p,q)&=-\sum p\log q\\&=-\sum p\log q + \sum p\log p-\sum p\log p\\&=\sum p\log\frac{p}{q}+H(p)\\&=H(p)+\sum p\log\frac{p}{q}.\end{align}
$$

위 식에서 $$H$$로 정의된 엔트로피 항을 한 쪽으로 넘기면 <strong>두 확률 분포가 가지는 정보량의 차이</strong>를 표현하는 KLD 수식이 된다. 확률 분포는 대문자로 표기하기 때문에 notation만 살짝 바꿔주면 아래와 같다.

$$
\begin{align}D_\text{KL}(P\| Q)&=H(P,Q)-H(P)\\&=\bigg(H(P)+\sum P\log\frac{P}{Q}\bigg)-H(P)\\&=\sum P\log\frac{P}{Q}\geq 0.\end{align}
$$

포스트 초반부에 $$P$$가 실제 (데이터) 분포, $$Q$$를 근사 분포라고 했다. 수식을 놓치지 않고 따라왔다면 $$D_\text{KL}(P\Vert  Q)\neq D_\text{KL}(Q\Vert  P)$$인 것을 알 수 있다. 각 의미를 살펴보자.

### Forward KLD

가장 많이 쓰이는 형태의 KLD이다. 순방향 KLD는 거시적인 관점에서 확률 분포를 맞추려고 한다. 즉, $$D_\text{KL}(P\Vert  Q)$$는 실제 확률 분포 $$P$$에서 근사 확률 분포 $$Q$$가 얼마나 차이나는지를 나타낸다. 그림으로 표현하면 아래와 같다.

![순방향 KLD](/assets/img/posts/30/02.jpg){: width="267" height="205" }
_순방향 KLD_

순방향 KLD는 그림과 같이 전체적인 확률 분포를 포괄하는 Q를 근사하도록 유도한다.

### Reverse KLD

역방향 KLD는 미시적인 관점에서 확률 분포를 맞추려고 한다. $$D_\text{KL}(Q\Vert  P)$$는 근사 확률 분포 $$Q$$에서 실제 확률 분포 $$P$$가 얼마나 차이나는지를 나타낸다. 그림으로 표현하면 아래와 같다.

![역방향 KLD](/assets/img/posts/30/03.jpg){: width="281" height="208" }
_역방향 KLD_

역방향 KLD는 가장 확률 밀도가 높은 봉우리에 Q를 집중 근사하도록 유도한다.

### 참고) Jenson-Shannon Divergence (JSD)

"난 위와 같은 걸 신경쓰고 싶지가 않다!"라는 사람들을 위해 나온 개념으로 JSD가 있다. JSD는 KLD의 비대칭성을 없애기 위해 순방향 KLD와 역방향 KLD를 평균낸 값이다.

$$
D_\text{JS}=\frac{D_\text{KL}(P\| Q)+D_\text{KL}(Q\| P)}{2}.
$$

## 마무리

이번 포스트에서는 확률 분포 근사할 때 많이 쓰이는 KLD에 대해서 그 개념을 알아보았다. 무엇이든 찬찬히 뜯어보면 개념은 크게 어려운 것이 없고, notation만 좀 헷갈릴 뿐이다. (예외는 항상 있다.)
