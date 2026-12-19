# DermaLens

> 피부 병변 이미지를 분석해 Top-3 분류 후보를 제공하는 웹 서비스

<p align="center">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/TensorFlow.js-FF6F00?style=flat-square&logo=tensorflow&logoColor=white" alt="TensorFlow.js">
  <img src="https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python">
  <img src="https://img.shields.io/badge/Keras-D00000?style=flat-square&logo=keras&logoColor=white" alt="Keras">
  <img src="https://img.shields.io/badge/Kotlin-7F52FF?style=flat-square&logo=kotlin&logoColor=white" alt="Kotlin">
</p>

- 진행 기간: 2025.03 – 2025.06
- 참여 인원: 4명

## 문제와 목적

피부 병변 이미지는 범주마다 외형이 비슷할 수 있어 단일 예측만으로 사용자가 불확실성을 파악하기 어렵습니다.
피부 이미지가 아닌 입력을 먼저 걸러내고, 병변 분류 결과에서 확률이 높은 세 후보를 함께 보여 주는 보조 흐름을 구현했습니다.

## 데이터셋 및 클래스 구성

- **데이터셋**: [HAM10000](https://doi.org/10.7910/DVN/DBW86T)
- **원 논문**: [Tschandl et al., 2018](https://doi.org/10.1038/sdata.2018.161)
- **구성**: 피부 병변 이미지와 7개 레이블
- **클래스**: `akiec`, `bcc`, `bkl`, `df`, `mel`, `nv`, `vasc`

### 7개 클래스 선정 이유

- [ISIC 2018 Challenge](https://challenge.isic-archive.com/data/)의 7개 범주 진단 분류 과제 활용
- 임상적으로 자주 다루는 색소성 피부 병변 범주의 포함
- 기존 연구와의 비교 및 재현 가능한 학습 기준 확보
- 클래스 간 시각적 유사성과 병변 형태의 다양성을 함께 다루기 위한 구성

## 웹 화면

<table align="center">
  <thead>
    <tr>
      <th width="600">피부 병변 Top-3 결과</th>
      <th width="600">비피부 입력 차단</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center"><img src="docs/images/classification-result.png" width="360" alt="피부 병변 Top-3 결과 화면"></td>
      <td align="center"><img src="docs/images/non-skin-block.png" width="360" alt="비피부 입력 차단 화면"></td>
    </tr>
  </tbody>
</table>

<p align="center">피부로 판정된 이미지는 Top-3 후보를 표시하고, 비피부 입력은 병변 분류 전에 차단합니다.</p>

## Top-3 선정 이유

- **후보 비교**: 외형이 유사한 병변을 단일 결과로 단정하지 않고, 가능성이 높은 후보를 함께 확인
- **판단 보조**: 첫 번째 후보 외에 두 번째·세 번째 후보도 제시해 분류 결과의 맥락 제공
- **정보량 균형**: 단일 결과의 한계와 너무 많은 후보로 인한 정보 과부하 사이에서 균형 고려

## 모델 선정

- **사용 모델**: MobileNet 기반 CNN
- **선정 이유**
  - Depthwise Separable Convolution으로 일반 합성곱보다 연산량과 파라미터 수를 줄일 수 있음
  - 모바일 환경의 이미지 분류 흐름에 적용하기 적합함
  - 사전학습 모델을 활용한 전이학습을 지원함

## 학습 방법

<table align="center">
  <thead>
    <tr><th width="300">데이터 증강</th><th width="300">클래스 가중치</th><th width="300">전이학습</th><th width="300">Early Stopping</th></tr>
  </thead>
  <tbody>
    <tr>
      <td>학습 중 실시간으로 이미지를 증강해 클래스 불균형을 완화하고 과적합을 줄였습니다.</td>
      <td><code>class_weight='balanced'</code>로 적은 클래스의 손실 비중을 높였습니다.</td>
      <td>사전학습 MobileNet의 전체 레이어를 학습해 피부 병변 데이터에 맞췄습니다.</td>
      <td>70 epoch까지 계속 학습되던 문제를 검증 성능이 멈추면 자동 중단하도록 바꾸고 최적 모델을 저장했습니다.</td>
    </tr>
  </tbody>
</table>

## 학습 과정 비교

<table align="center">
  <thead>
    <tr>
      <th width="120">지표</th>
      <th width="540">이전 실행</th>
      <th width="540">현재 실행</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th>손실</th>
      <td align="center"><img src="docs/images/previous-loss.png" width="420" alt="이전 실행의 학습 및 검증 손실"></td>
      <td align="center"><img src="docs/images/current-loss.png" width="420" alt="현재 실행의 학습 및 검증 손실"></td>
    </tr>
    <tr>
      <th>정확도</th>
      <td align="center"><img src="docs/images/previous-accuracy.png" width="420" alt="이전 실행의 학습 및 검증 정확도"></td>
      <td align="center"><img src="docs/images/current-accuracy.png" width="420" alt="현재 실행의 학습 및 검증 정확도"></td>
    </tr>
  </tbody>
</table>

<p align="center">최종 발표 자료에 기록된 이전·현재 Top-3 학습 실행의 손실·정확도 곡선입니다.<br>원본 학습 기록이 남아 있지 않아 발표 자료의 그래프에서 값을 읽어 같은 축으로 다시 그렸으며, 원본과 소수점 단위로 다를 수 있습니다.</p>

## 내가 담당한 역할

- MobileNet 전이학습 기반 7개 병변 범주 분류 모델 구성
- 클래스 가중치와 실시간 이미지 증강으로 클래스 불균형 보정, EarlyStopping 적용
- 피부/비피부 이진 분류 필터 모델 구성
- 검증 세트 평가와 혼동 행렬·분류 리포트 코드 작성

## 제한 사항과 출처

- 학습 결과의 원본 로그와 가중치를 공개하지 않아 성능 수치를 독립 재현할 수 없습니다.
- 발표 자료에서 흑색종(`mel`) 범주의 민감도가 낮을 수 있음을 확인했으며, 범주별 성능은 별도 검증이 필요합니다.
- 모바일 카메라 촬영 이미지, 조명·피부색·촬영 장치가 다른 환경에서의 성능을 이 프로젝트가 입증하지 않습니다.
- 병변 이미지 분류 결과는 의료 진단이나 치료 판단에 사용하면 안 됩니다.
- HAM10000 데이터셋은 [공식 저장소](https://doi.org/10.7910/DVN/DBW86T)의 이용 조건과 인용 지침에 따라 별도로 받아야 합니다.

---

© 2025 DermaLens 프로젝트 참여자. All rights reserved. 자세한 내용은 [LICENSE](LICENSE)를 참고하세요.
