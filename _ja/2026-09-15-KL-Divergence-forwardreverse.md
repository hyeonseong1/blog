---
title: "KL-Divergence (forward/reverse)"
date: 2026-09-15 12:55:43 +0900
slug: "KL-Divergence-forwardreverse"
lang: ja-JP
categories: ["確率と統計"]
tags: ["確率と統計", "KLD"]
excerpt: "確率分布の違いを定量化する方法である KL-Divergence (KLD)！AI ではパラメータで近似する！ただし注意点！KLD はasymmetric なので、数式に入る変数の順序に注意しなければならない！どのように違うのか見てみよう！"
---

確率分布の違いを定量化する方法である KL-Divergence (KLD)！AI ではパラメータで近似する！ただし注意点！KLD は  
asymmetric なので、数式に入る変数の順序に注意しなければならない！どのように違うのか見てみよう！

## Cross Entropy (CE)

実は、KLD を知る前にまず CE を知る必要がある。<strong>p を実際の分布、q を予測する分布とするとき、</strong>CE は次のとおりである。

$$
H(p,q)=-\sum p\log q.
$$

上の式は、<strong>実際の分布 p を確率分布 q で予測したときに持つ情報量</strong>を意味する。下の対数グラフで見るとずっと理解しやすい。

![https://namu.wiki/w/%EB%A1%9C%EA%B7%B8%ED%95%A8%EC%88%98](/assets/img/posts/30/01.webp){: width="586" height="454" }
_https://namu.wiki/w/%EB%A1%9C%EA%B7%B8%ED%95%A8%EC%88%98_

確率を扱うので、$$y=-\log q$$ の形のグラフで $$(0,1]$$ の区間だけを見よう。Loss function の観点から CE に使われる対数関数を見ると、$$q$$ の確率が低いとき (うまく予測できなかったとき) は無限大に近い損失を与え、確率が高いとき (うまく予測できたとき) は 0 に近いか 0 の損失を与える。しかも対数関数は、$$(0,1]$$ の区間で形が exponential で微分可能なので、AI でよく使われる。

## KLD

KLD では、CE にちょっとしたトリック (0 を足すテクニック) が使われる。

$$
\begin{align}H(p,q)&=-\sum p\log q\\&=-\sum p\log q + \sum p\log p-\sum p\log p\\&=\sum p\log\frac{p}{q}+H(p)\\&=H(p)+\sum p\log\frac{p}{q}.\end{align}
$$

上の式で、$$H$$ と定義されたエントロピー項を片方に移すと、<strong>二つの確率分布が持つ情報量の差</strong>を表す KLD の数式になる。確率分布は大文字で表記するので、notation だけを少し変えると次のようになる。

$$
\begin{align}D_\text{KL}(P\| Q)&=H(P,Q)-H(P)\\&=\bigg(H(P)+\sum P\log\frac{P}{Q}\bigg)-H(P)\\&=\sum P\log\frac{P}{Q}\geq 0.\end{align}
$$

記事の最初に、$$P$$ を実際の (データ) 分布、$$Q$$ を近似分布とした。数式を見逃さずについてきたなら、$$D_\text{KL}(P\Vert  Q)\neq D_\text{KL}(Q\Vert  P)$$ であることがわかる。それぞれの意味を見てみよう。

### Forward KLD

最もよく使われる形の KLD である。順方向 KLD は、巨視的な観点から確率分布を合わせようとする。つまり $$D_\text{KL}(P\Vert  Q)$$ は、実際の確率分布 $$P$$ から近似確率分布 $$Q$$ がどれくらい異なるかを表す。図で表すと次のようになる。

![順方向 KLD](/assets/img/posts/30/02.jpg){: width="267" height="205" }
_順方向 KLD_

順方向 KLD は、図のように、確率分布全体を包括する Q を近似するように誘導する。

### Reverse KLD

逆方向 KLD は、微視的な観点から確率分布を合わせようとする。$$D_\text{KL}(Q\Vert  P)$$ は、近似確率分布 $$Q$$ から実際の確率分布 $$P$$ がどれくらい異なるかを表す。図で表すと次のようになる。

![逆方向 KLD](/assets/img/posts/30/03.jpg){: width="281" height="208" }
_逆方向 KLD_

逆方向 KLD は、最も確率密度の高い山に Q を集中的に近似するように誘導する。

### 参考) Jensen-Shannon Divergence (JSD)

「上のようなことは気にしたくない！」という人たちのために出てきた概念として JSD がある。JSD は、KLD の非対称性をなくすために、順方向 KLD と逆方向 KLD を平均した値である。

$$
D_\text{JS}=\frac{D_\text{KL}(P\| Q)+D_\text{KL}(Q\| P)}{2}.
$$

## まとめ

今回の記事では、確率分布を近似するときによく使われる KLD について、その概念を見てきた。何でもじっくり分解してみれば、概念はそれほど難しくなく、notation が少し紛らわしいだけである。(例外は常にある。)
