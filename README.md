# Skin Lesion Classification

> 피부 병변 이미지를 분석해 Top-3 분류 후보를 제공하는 웹 서비스

<p align="center">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/TensorFlow.js-FF6F00?style=flat-square&logo=tensorflow&logoColor=white" alt="TensorFlow.js">
  <img src="https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python">
  <img src="https://img.shields.io/badge/Keras-D00000?style=flat-square&logo=keras&logoColor=white" alt="Keras">
  <img src="https://img.shields.io/badge/Kotlin-7F52FF?style=flat-square&logo=kotlin&logoColor=white" alt="Kotlin">
</p>

- 진행 기간: 2025.03–2025.06
- 참여 인원: 4명

## 문제와 목적

피부 병변 이미지는 범주마다 외형이 비슷할 수 있어 단일 예측만으로 사용자가 불확실성을 파악하기 어렵습니다.
피부 이미지가 아닌 입력을 먼저 걸러내고, 병변 분류 결과에서 확률이 높은 세 후보를 함께 보여 주는 보조 흐름을 구현했습니다.

## 데이터셋 및 클래스 구성

HAM10000 데이터셋의 피부 병변 이미지와 7개 레이블 구성을 학습에 사용했습니다.
HAM10000의 원래 7개 레이블 체계를 사용해 학습 데이터와 결과 표시 기준을 일관되게 유지했습니다.
원본 데이터셋과 모델 가중치는 공개 저장소에 포함하지 않았습니다.

<table align="center">
  <thead>
    <tr>
      <th>코드</th>
      <th>분류 범주</th>
    </tr>
  </thead>
  <tbody>
    <tr><td align="center">akiec</td><td>광선각화증 및 상피내암</td></tr>
    <tr><td align="center">bcc</td><td>기저세포암</td></tr>
    <tr><td align="center">bkl</td><td>양성 각화증 계열 병변</td></tr>
    <tr><td align="center">df</td><td>피부 섬유종</td></tr>
    <tr><td align="center">mel</td><td>흑색종</td></tr>
    <tr><td align="center">nv</td><td>모반·점</td></tr>
    <tr><td align="center">vasc</td><td>혈관 병변</td></tr>
  </tbody>
</table>

## 웹 화면

<table align="center">
  <thead>
    <tr>
      <th>피부 병변 Top-3 결과</th>
      <th>비피부 입력 차단</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center"><img src="docs/images/classification-result.png" width="300" alt="피부 병변 Top-3 결과 화면"></td>
      <td align="center"><img src="docs/images/non-skin-block.png" width="300" alt="비피부 입력 차단 화면"></td>
    </tr>
  </tbody>
</table>

<p align="center">피부로 판정된 이미지는 Top-3 후보를 표시하고, 비피부 입력은 병변 분류 전에 차단합니다.</p>

위 화면은 팀의 최종 발표 자료에 기록된 동작 화면을 정리한 것입니다.
Top-3 결과와 진단 기록 예시에 사용된 병변 이미지는 `ISIC_0024319.jpg`입니다.

## 원본 구현 추가 화면

<table align="center">
  <thead>
    <tr>
      <th>프로젝트 안내</th>
      <th>원본 진단 기록 조회</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center"><img src="docs/images/project-guide.png" width="360" alt="프로젝트 안내 화면"></td>
      <td align="center"><img src="docs/images/diagnosis-history.png" width="360" alt="원본 진단 기록 조회 화면"></td>
    </tr>
    <tr>
      <td align="center">최종 발표 당시 사용 방법과 모델 한계를 안내한 화면입니다.</td>
      <td align="center">날짜·병변 유형 검색과 정렬 기능을 제공했습니다.</td>
    </tr>
  </tbody>
</table>

진단 기록 조회는 Firebase에 이미지와 예측 결과를 저장하던 원본 구현의 기능입니다.
공개본에서는 실제 피부 이미지와 기록을 보호하기 위해 해당 기능을 제외했습니다.

## 학습 과정 비교

<table align="center">
  <thead>
    <tr>
      <th>지표</th>
      <th>이전 실행</th>
      <th>현재 실행</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th>손실</th>
      <td align="center"><img src="docs/images/previous-loss.png" width="280" alt="이전 실행의 학습 및 검증 손실"></td>
      <td align="center"><img src="docs/images/current-loss.png" width="280" alt="현재 실행의 학습 및 검증 손실"></td>
    </tr>
    <tr>
      <th>정확도</th>
      <td align="center"><img src="docs/images/previous-accuracy.png" width="280" alt="이전 실행의 학습 및 검증 정확도"></td>
      <td align="center"><img src="docs/images/current-accuracy.png" width="280" alt="현재 실행의 학습 및 검증 정확도"></td>
    </tr>
  </tbody>
</table>

최종 발표 자료에 기록된 이전·현재 Top-3 학습 실행의 손실·정확도 곡선입니다.
그래프는 학습 과정의 추이를 보여 주는 자료이며, 독립 테스트 세트의 성능 지표가 아닙니다.

## 내가 담당한 역할

- MobileNet 기반 7개 병변 범주 분류 학습 코드 구성
- 클래스 가중치 적용, 검증 세트 평가와 혼동 행렬·분류 리포트 코드 작성
- 공개용 포트폴리오 정리 과정에서 학습 산출물, 원본 이미지와 외부 저장 연결을 분리

## 제한 사항과 출처

- 학습 결과의 원본 로그와 가중치를 공개하지 않아 성능 수치를 독립 재현할 수 없습니다.
- 발표 자료에서 흑색종(`mel`) 범주의 민감도가 낮을 수 있음을 확인했으며, 범주별 성능은 별도 검증이 필요합니다.
- 모바일 카메라 촬영 이미지, 조명·피부색·촬영 장치가 다른 환경에서의 성능을 이 프로젝트가 입증하지 않습니다.
- 병변 이미지 분류 결과는 의료 진단이나 치료 판단에 사용하면 안 됩니다.
- HAM10000 데이터셋은 [공식 저장소](https://doi.org/10.7910/DVN/DBW86T)의 이용 조건과 인용 지침에 따라 별도로 받아야 합니다.
