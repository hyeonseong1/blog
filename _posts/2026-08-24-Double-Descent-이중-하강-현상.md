---
title: "Double Descent (이중 하강 현상)"
date: 2026-08-24 16:11:17 +0900
slug: "Double-Descent-이중-하강-현상"
categories: ["논문 리뷰"]
tags: ["dd", "인공지능", "Double Descent", "이중하강현상"]
excerpt: "Double descent는 인공지능을 정말 극한까지 굴려본 사람들이 찾아낸 신비로운 결과이다. 인공지능의 오버피팅 (overfitting) 문제를 새로운 방식으로 해결하는 방법이라고 생각하면 된다."
---

## Double Descent (이중 하강 현상)란?

Double descent는 인공지능을 정말 극한까지 굴려본 사람들이 찾아낸 신비로운 결과이다.  
인공지능의 오버피팅 (overfitting) 문제를 새로운 방식으로 해결하는 방법이라고 생각하면 된다.

일반적으로 전공책이나 전공수업, 심지어는 유튜브 강의만 보더라도 다음과 같은 그림을 한 번쯤은 보게된다.

![출처: https://untitledtblog.tistory.com/158](/assets/img/posts/25/01.png){: width="316" height="262" }
_출처: https://untitledtblog.tistory.com/158_

인공지능이 정해진 데이터셋을 지속적으로 학습할 수록 training loss는 계속 줄어들지만, test loss (or validation loss)는 하강하다가 어느 순간 다시 상승한다.  
이때 training loss보다 test loss가 크게 높을 때 모델이 데이터에 오버피팅되었다고 부른다.  
하지만 2020년 ICLR에 "Deep Double Descent: Where Bigger Models and More Data Hurt"라는 제목의 한 논문이 발표되었다. ([https://openreview.net/forum?id=B1g5sA4twr](https://openreview.net/forum?id=B1g5sA4twr))

![](/assets/img/posts/25/02.png){: width="833" height="317" }

해당 논문은 아주 신기한 현상을 보고하는데, 오버피팅을 해결하는 방법 중 하나로 그냥 <strong>모델의 크기를 단순히 키우면 된다</strong>고 보여준다.  
실제로 모델의 너비 (한 레이어 당 뉴런의 개수)만 늘렸는데 오버피팅 현상이 해결됨은 물론 실제 테스트 성능까지 좋아지는 모습을 보여준다. (왼쪽 그림의 파란색 곡선)

하나 더 신기한 점은 같은 크기의 모델이더라도 일정 크기 이상부터는 <strong>학습만 의도적으로 오래할 경우 테스트 성능이 개선</strong>되는 모습을 보고하고 있다. (오른쪽 그림의 노랑, 초록, 파랑, 남색 곡선)  
이 현상은 아래 그림에서 그 이유를 추측함과 동시에 어느정도의 테스트 성능 개선이 있는지 알 수 있다.

저자들은 double descent의 성능 개선 효과를 보간 (interpolation) 효과 때문이라고 추측하고 있다.  
보간이란 아래 그림처럼 어떤 데이터들이 주어졌을때, 데이터 사이 빈 공간에 데이터가 위치할 특정점 (영역)을 파악하고 해당 빈공간에 데이터를 채워넣는 것을 의미한다.

![출처: https://ko.wikipedia.org/wiki/%EC%84%A0%ED%98%95 %EB%B3%B4%EA%B0%84%EB%B2%95](/assets/img/posts/25/03.webp){: width="330" height="330" }
_출처: https://ko.wikipedia.org/wiki/%EC%84%A0%ED%98%95\_%EB%B3%B4%EA%B0%84%EB%B2%95_

두 점이 주어졌을때 두 점 사이에 존재하는 빈공간을 새로운 데이터로 채워넣되, 기존 데이터의 경향성을 유지하는 것이다.  
인공지능에서의 보간은 한마디로 정리하자면 그럴듯한 가짜 데이터를 생성하는 것이라고 봐도 무방하다.

다시 double descent로 돌아와서.. overfitting이 일어났을때 보편적으로 설명하는 성능 하락 이유 중 하나는 결정 경계일 것이다.  
결정 경계가 아래 그림과 같이 매우 구불구불해져서 A와 비슷한 위치에 있는 데이터임에도 불구하고 B라고 잘못된 판단을 내린다는 것이다.  
인공지능 모델이 데이터의 노이즈까지 완벽하게 학습해버린다는 뜻이다.

![출처: https://www.ibm.com/kr-ko/think/topics/overfitting-vs-underfitting](/assets/img/posts/25/04.png){: width="346" height="260" }
_출처: https://www.ibm.com/kr-ko/think/topics/overfitting-vs-underfitting_

이를 수학적 관점에서 보게되면 비선형 보간이 제대로 이루어지지 않았다고 볼 수 있다.  
여기서 '데이터의 결정 경계를 만든다'는 문장을 '데이터를 보간한다'라고 치환할 수 있다.  
그 이유는 결정 경계란 데이터가 A에 속하는지, B에 속하는지를 구분하는 것인데, 보간 역시 데이터가 A로 이루어질지, B로 이루어질지를 결정하는 방법 중 하나이기 때문이다.  
즉, A 데이터 사이에는 A 데이터가 보간이되고, B 데이터 사이에는 B 데이터가 보간된다는 소리이다.

Double descent는 이러한 비선형 보간을 매끄럽게 해주는 역할을 한다고 추측된다.  
무한대에 가까운 파라미터 조합을 계속해서 최적화할 경우, 비선형 보간이 오히려 단순해지는 현상이 관측된다.  
즉, 모델이 일정 수준의 노이즈는 무시해버릴 수 있는 임계점이 존재할 수 있다는 것을 실험적으로 보여준다.  
아래 그림을 보면 그 효과가 한 눈에 들어온다.

![](/assets/img/posts/25/05.png){: width="992" height="447" }

왼쪽이 테스트 오차, 오른쪽이 학습 오차이다.  
오른쪽 그림에서 학습 오차는 이미 알고있는 대로 학습이 진행될 수록 (아래에서 위 방향), 모델이 커질 수록 (왼쪽에서 오른쪽 방향) 줄어드는 경향을 보인다.  
한 점선이 눈에 띄는데, 저자들은 interpolation threshold (보간 임계값)을 곡선으로 표시해놨다.  
이 선을 왼쪽에 그대로 가져다 대면, 테스트 오차가 하강하다가 잠깐 상승하고 다시 하강하는 모습이 시작되는 영역과 일치한다.  
즉, double descent는 인공지능이 최적의 비선형 보간을 찾기 위해 결정경계를 오히려 단순하게 만들 수도 있다는 것을 보여준다.

그림 1과 2를 종합해서 보면 다음과 같다.

![](/assets/img/posts/25/06.png){: width="699" height="691" }

학습 오차가 하강하는 구간, 상승하는 구간, 그리고 다시 하강하는 구간이 보간 임계값을 기준선으로 가지는 모습이 관찰된다.

위 내용들을 좀 더 쉽게 정리한 영상을 하나 추천한다.  
아래 영상은 길이가 30분정도 되긴 하지만 한 번 끝까지 보는 것을 추천한다.  
[https://www.youtube.com/watch?v=5ruiphjlOwo](https://www.youtube.com/watch?v=5ruiphjlOwo)

<iframe src="https://www.youtube.com/embed/5ruiphjlOwo" loading="lazy" allowfullscreen style="width:100%;aspect-ratio:16/9;border:0"></iframe>

## 마무리

이번 포스트에서는 double descent라고 불리우는 이중 하강현상에 대해서 알아보았다.  
신비로운 현상이며 아직까지 수학적으로 왜 이러한 현상이 발생하는지 증명되지 않아 더 흥미로운 주제이다.

요즘 필자가 가지고 있는 생각인 파라미터의 절대적인 수치가 0에 가까울 수록 성능이 좋다는 것과 유사해서 특히 더 보게되었다.  
이러한 생각은 파라미터의 수치들이 작을 수록 결정 경계 역시 변동성 (분산)이 작아져 부드러워지지 않을까라는 호기심에서 시작되었다.  
필자는 강화학습을 메인으로 다루고 있는데, 강화학습은 전통적으로 학습 분산 줄이기 챌린지라고 봐도 무방하기 때문에 위와 같은 고민들을 하게 되었다.

다음 포스트에서는 일반적인 인공지능 대비 학습 분산이 매우 큰 강화학습에서도  double descent가 일어나는지에 대해 알아보겠다.
