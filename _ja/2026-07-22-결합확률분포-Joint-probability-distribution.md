---
title: "同時確率分布 (Joint Probability Distribution)"
date: 2026-07-22 14:37:29 +0900
slug: "결합확률분포-Joint-probability-distribution"
lang: ja-JP
categories: ["確率と統計"]
tags: ["確率と統計", "同時確率分布"]
excerpt: "本記事では、同時確率分布について見ていく。確率変数 x と y の同時確率は次のとおりである。同時確率分布の性質例)確率変数の集合 A の二つの変数の同時確率を求める方法 (連続確率変数)"
---

本記事では、同時確率分布について見ていく。

## 同時確率分布

確率変数 x と y の同時確率は次のとおりである。

$$
p(x,y)=P(X=x \text{ and }Y=y)
$$

同時確率分布の性質  
1\. $$p(x,y)\geq 0$$  
2\. $$\sum\limits_x\sum\limits_y p(x,y)=1$$

例)  
確率変数の集合 $$A$$ の

$$
A=\{(x,y):\,x+y=5\}
$$

$$
P[(x,y)\in A]=\mathop{\sum\sum}\limits_{(x,y)\in A} p(x,y)
$$

## 同時確率の計算

![](/assets/img/posts/16/01.png){: width="410" height="291" }

二つの変数の同時確率を求める方法 (連続確率変数)

$$
P[(X,Y)\in A]=\int_A\int f(x,y)dxdy
$$

$$
P[(X,Y)\in A]=P(a\leq x \leq b, c\leq y \leq d)=\int^b_a\int^d_cf(x,y)dydx
$$

ちなみに、上は連続的な確率密度関数の確率を求める場合である。  
連続確率変数に対して確率密度関数 ($$f$$) は積分記号 $$\int$$ を使い、離散確率変数に対して確率質量関数 $$p$$ は summation 記号 $$\sum$$ を使う。

### Marginal probability mass function

X についての確率密度関数 $$p_X$$ は

$$
p_X(x)=\sum\limits_{y:\,p(x,y)>0}p(x,y)
$$

Y についての確率密度関数 $$p_Y$$ は

$$
p_Y(y)=\sum\limits_{x:\,p(x,y)>0}p(x,y)
$$

### Independent RV

離散確率変数の場合)  
確率質量関数は $$p(x,y)=p_X(x)\cdot p_Y(y)$$ であれば独立である。

連続確率変数の場合)  
確率密度関数は $$f(x,y)=f_X(x)\cdot f_Y(y)$$ であれば独立である。

### Conditional distribtutions

$$
f_{Y|X}(y|x)=\frac{f(x,y)}{f_X(x)}
$$

または

$$
f_{X|Y}(x|y)=\frac{f(x,y)}{f_Y(y)}
$$

## 期待値

確率変数 $$X$$ と $$Y$$ に対して pmf $$p$$ または pdf $$f$$ が定義されているとき、求めたい関数 $$h$$ の期待値は次のように求める。

$$
\mathbb{E}[h(X,Y)]=\begin{cases}\sum\limits_x\sum\limits_y h(x,y)p(x,y) & \text{if X and Y are discrete} \\ \int^\infty_{-\infty}\int^\infty_{-\infty}h(x,y)f(x,y)dxdy & \text{if X and Y are continuous}\end{cases}
$$

## 共分散

$$
\text{Cov}(X,Y)=\mathbb{E}[(X-\mu_X)(Y-\mu_Y)] \\ =\begin{cases}\sum\limits_x\sum\limits_y(x-\mu_X)(y-\mu_Y)p(x,y) & \text{X, Y discrete} \\ \int^\infty_{-\infty}\int^\infty_{-\infty}(x-\mu_X)(y-\mu_Y)f(x,y)dxdy & \text{X, Y continous}\end{cases}
$$

次のように簡単に書ける。

$$
\text{Cov}(X,Y)=\mathbb{E}(XY)-\mu_X\mu_Y
$$

## 相関係数

$$
\rho_{X,Y}=\frac{\text{Cov}(X,Y)}{\sigma_X\sigma_Y}
$$

相関係数には二つの性質がある。  
1\. a と c がどちらも正、またはどちらも負の場合、$$\text{Corr}(aX+b,\,cY+d)=\text{Corr}(X,Y)$$  
2\. 確率変数 X と Y について、相関係数は $$-1\leq\rho\leq 1$$ であり、関連がないときは $$\rho=0$$ である。(注意：$$\rho=0$$ は独立を意味するものではない。)  
3\. $$\rho=1$$ または $$\rho=-1$$ は $$Y=aX+b$$ と同値であり、$$\rho=1 \iff a>0$$ または $$\rho=-1 \iff a<0$$ である。(ただし、$$a\neq 0$$)

## 二変量正規分布 (bivariate normal distribution)

$$
f(x,y)=\frac{1}{2\pi\sigma_1\sigma_2\sqrt{1-\rho^2}}\text{exp}\bigg({-\frac{1}{2(1-\rho^2)}[(\frac{x-\mu_1}{\sigma_1})^2-2\rho(\frac{x-\mu_1}{\sigma_1})(\frac{y-\mu_2}{\sigma_2})+(\frac{y-\mu_2}{\sigma_2})^2]}\bigg)
$$

![](/assets/img/posts/16/02.png){: width="277" height="222" }

標本統計量 (sample statistics)  
1\. 標本平均: $$\mathbb{E}[\bar{X}]=\mu_\bar{X}=\mu$$  
2\. 標本平均の分散: $$V[\bar{X}]=\sigma^2_\bar{X}=\sigma^2/n$$  
参考) 標本の個数 $$n$$ が大きくなるほど標本平均の分散が小さくなるため、分布の山の形が鋭くなる。

![](/assets/img/posts/16/03.png){: width="390" height="164" }

## まとめ

本記事では、同時確率分布について見てきた。

同時確率分布は、marginal probability を求めて確率を求めるという違い以外には、特に変わった点はなかった。

次の記事では、point estimation について見ていく。
