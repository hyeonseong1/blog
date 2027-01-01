---
title: "결합확률분포 (Joint Probability Distribution)"
date: 2026-07-22 14:37:29 +0900
slug: "결합확률분포-Joint-probability-distribution"
categories: ["확률과 통계"]
tags: ["확률과통계", "결합확률분포"]
excerpt: "이번 포스트에서는 결합확률분포에 대해서 알아보겠다."
---

이번 포스트에서는 결합확률분포에 대해서 알아보겠다.

## 결합확률분포

확률변수 x와 y의 결합확률은 다음과 같다.

$$
p(x,y)=P(X=x \text{ and }Y=y)
$$

결합확률분포의 성질  
1\. $$p(x,y)\geq 0$$  
2\. $$\sum\limits_x\sum\limits_y p(x,y)=1$$

예시)  
확률변수집합 $$A$$의

$$
A=\{(x,y):\,x+y=5\}
$$

$$
P[(x,y)\in A]=\mathop{\sum\sum}\limits_{(x,y)\in A} p(x,y)
$$

## 결합확률 계산

![](/assets/img/posts/16/01.png){: width="410" height="291" }

두 변수의 결합확률 구하는 방법 (연속 확률변수)

$$
P[(X,Y)\in A]=\int_A\int f(x,y)dxdy
$$

$$
P[(X,Y)\in A]=P(a\leq x \leq b, c\leq y \leq d)=\int^b_a\int^d_cf(x,y)dydx
$$

참고로 위는 연속적 확률밀도 함수의 확률을 구하는 경우이다.  
연속 확률변수에 대해서 확률밀도 함수 ($$f$$)는 적분기호 $$\int$$를 사용하고, 이산 확률변수에 대하여 확률질량함수 $$p$$는 summation 기호 $$\sum$$를 사용한다.

### Marginal probability mass function

X에 대한 확률밀도함수 $$p_X$$는

$$
p_X(x)=\sum\limits_{y:\,p(x,y)>0}p(x,y)
$$

Y에 대한 확률밀도함수 $$p_Y$$는

$$
p_Y(y)=\sum\limits_{x:\,p(x,y)>0}p(x,y)
$$

### Independent RV

이산 확률변수의 경우)  
확률질량함수는 $$p(x,y)=p_X(x)\cdot p_Y(y)$$이어야 독립이다.

연속 확률변수의 경우)  
확률밀도함수는 $$f(x,y)=f_X(x)\cdot f_Y(y)$$이어야 독립이다.

### Conditional distribtutions

$$
f_{Y|X}(y|x)=\frac{f(x,y)}{f_X(x)}
$$

또는

$$
f_{X|Y}(x|y)=\frac{f(x,y)}{f_Y(y)}
$$

## 기댓값

확률변수 $$X$$와 $$Y$$에 대하여 pmf $$p$$ 또는 pdf $$f$$가 정의되어 있을 때, 구하고자 하는 함수 $$h$$의 기댓값은 다음과 같이 구한다.

$$
\mathbb{E}[h(X,Y)]=\begin{cases}\sum\limits_x\sum\limits_y h(x,y)p(x,y) & \text{if X and Y are discrete} \\ \int^\infty_{-\infty}\int^\infty_{-\infty}h(x,y)f(x,y)dxdy & \text{if X and Y are continuous}\end{cases}
$$

## 공분산

$$
\text{Cov}(X,Y)=\mathbb{E}[(X-\mu_X)(Y-\mu_Y)] \\ =\begin{cases}\sum\limits_x\sum\limits_y(x-\mu_X)(y-\mu_Y)p(x,y) & \text{X, Y discrete} \\ \int^\infty_{-\infty}\int^\infty_{-\infty}(x-\mu_X)(y-\mu_Y)f(x,y)dxdy & \text{X, Y continous}\end{cases}
$$

아래와 같이 간단히 쓸 수 있다.

$$
\text{Cov}(X,Y)=\mathbb{E}(XY)-\mu_X\mu_Y
$$

## 상관계수

$$
\rho_{X,Y}=\frac{\text{Cov}(X,Y)}{\sigma_X\sigma_Y}
$$

상관계수는 두 가지 성질이 있다.  
1\. 만약 a와 c가 둘 다 양수거나 음수일 경우, $$\text{Corr}(aX+b,\,cY+d)=\text{Corr}(X,Y)$$  
2\. 확률변수 X와 Y에 대하여 상관계수는 $$-1\leq\rho\leq 1$$이고, 연관이 없을 때는 $$\rho=0$$이다. (주의: $$\rho=0$$은 독립을 의미하는 것이 아니다.)  
3\. $$\rho=1$$ 또는 $$\rho=-1$$는 $$Y=aX+b$$는 동치이며, $$\rho=1 \iff a>0$$ 또는 $$\rho=-1 \iff a<0$$이다. (단, $$a\neq 0$$)

## 이변량 정규분포 (bivariate normal distribution)

$$
f(x,y)=\frac{1}{2\pi\sigma_1\sigma_2\sqrt{1-\rho^2}}\text{exp}\bigg({-\frac{1}{2(1-\rho^2)}[(\frac{x-\mu_1}{\sigma_1})^2-2\rho(\frac{x-\mu_1}{\sigma_1})(\frac{y-\mu_2}{\sigma_2})+(\frac{y-\mu_2}{\sigma_2})^2]}\bigg)
$$

![](/assets/img/posts/16/02.png){: width="277" height="222" }

표본 통계량 (sample statistics)  
1\. 표본평균: $$\mathbb{E}[\bar{X}]=\mu_\bar{X}=\mu$$  
2\. 표본평균의 분산: $$V[\bar{X}]=\sigma^2_\bar{X}=\sigma^2/n$$  
참고) 표본 $$n$$개가 커질수록 표본평균의 분산이 작아지기 때문에 분포의 봉우리 모양이 뾰족해진다.

![](/assets/img/posts/16/03.png){: width="390" height="164" }

## 마무리

이번 포스트에서는 결합확률분포에 대해서 알아보았다.

결합확률분포는 marginal probability를 구하여 확률을 구한다는 차이점 외에는 크게 특이한 점이 없었다.

다음 포스트에서는 point estimation에 대해서 알아보겠다.
