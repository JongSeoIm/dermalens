# Skin Lesion Classification

> 피부 병변 이미지를 입력받아 피부 여부를 먼저 확인하고, 7개 병변 범주의 상위 3개 후보를 표시하도록 구성한 브라우저 기반 분류 보조 웹 서비스

<p align="center">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/TensorFlow.js-FF6F00?style=flat-square&logo=tensorflow&logoColor=white" alt="TensorFlow.js">
  <img src="https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python">
  <img src="https://img.shields.io/badge/Keras-D00000?style=flat-square&logo=keras&logoColor=white" alt="Keras">
  <img src="https://img.shields.io/badge/Kotlin-7F52FF?style=flat-square&logo=kotlin&logoColor=white" alt="Kotlin">
</p>

> 이 저장소는 2025.03–2025.06에 진행한 4인 팀 프로젝트를 포트폴리오용으로 다시 정리한 공개 버전입니다. 이미지 분류 결과는 의료 진단이나 치료 판단을 대체하지 않습니다.

- 진행 기간: 2025.03–2025.06
- 참여 인원: 4명

## 문제와 목적

피부 병변 이미지는 범주마다 외형이 비슷할 수 있어 단일 예측만으로 사용자가 불확실성을 파악하기 어렵습니다. 이 프로젝트는 피부 이미지가 아닌 입력을 먼저 걸러내고, 병변 분류 결과에서 확률이 높은 세 후보를 함께 보여 주는 보조 흐름을 구현하는 것을 목표로 했습니다.

## 시스템 구조

브라우저는 이미지 파일을 미리보기로 표시한 뒤, 로컬에 배치한 TensorFlow.js 모델로 피부 여부와 병변 범주를 차례로 추론합니다. 공개 저장소에는 데이터셋, 모델 가중치, 원본 병변 이미지와 외부 저장소 연결 정보를 넣지 않았습니다.

| 구성 요소 | 실제 역할 | 코드 근거 |
| --- | --- | --- |
| 공개용 웹 화면 | 사진 선택·촬영, 모델 상태, 결과 영역과 사용 범위 표시 | [`public/index.html`](public/index.html), [`public/styles.css`](public/styles.css) |
| 브라우저 추론 흐름 | 이미지 전처리, 피부 사전 필터, 7개 범주 확률 정렬과 Top-3 표시 | [`public/app.js`](public/app.js) |
| 모델 배치 안내 | 로컬 TensorFlow.js 모델 경로와 공개 제외 범위 설명 | [`public/models/README.md`](public/models/README.md) |
| 학습 코드 | HAM10000 기반 7개 병변 분류와 피부 여부 필터 학습·평가 흐름 | [`training/MobileNet_training.ipynb`](training/MobileNet_training.ipynb) |
| Android WebView | 웹 앱 주소를 설정해 사진 선택 기능을 제공하는 Android 클라이언트 | [`android/README.md`](android/README.md) |

추론 코드의 세부 흐름과 공개용 구조 선택은 [웹 구조와 데이터 경계](docs/architecture.md)에 정리했습니다.

## 웹 화면

| 사진 입력 | 피부 병변 Top-3 결과 | 비피부 입력 차단 |
| --- | --- | --- |
| ![사진 선택과 촬영 입력 화면](docs/images/image-input-screen.png) | ![피부 병변 Top-3 결과 화면](docs/images/classification-result.png) | ![비피부 이미지에서 분석을 중단한 화면](docs/images/non-skin-block.png) |
| 사진 파일을 선택하거나 모바일 카메라로 촬영할 수 있습니다. | 피부로 판정된 입력은 확률이 높은 세 병변 범주를 표시합니다. | 비피부로 판정된 입력은 병변 분류를 수행하지 않습니다. |

위 화면은 팀의 최종 발표 자료에 기록된 동작 화면을 정리한 것입니다. Top-3 결과와 진단 기록 예시에 사용된 병변 이미지는 `ISIC_0024319.jpg`이며, 원본 데이터는 아래 HAM10000 출처와 이용 조건을 따릅니다. 외부 이미지 워터마크가 포함된 원본 비피부 예시는 README에 사용하지 않았습니다.

## 원본 구현 추가 화면

| 프로젝트 안내 | 원본 진단 기록 조회 |
| --- | --- |
| ![사용 방법과 모델 한계를 안내하는 프로젝트 안내 화면](docs/images/project-guide.png) | ![날짜와 병변 유형으로 검색 및 정렬할 수 있는 원본 진단 기록 화면](docs/images/diagnosis-history.png) |
| 최종 발표 당시 이미지 입력 방법과 모델의 사용 범위·한계를 안내한 화면입니다. | 원본 구현에서는 날짜·병변 유형 검색과 최신순·오래된순 정렬로 기록을 확인할 수 있었습니다. |

진단 기록 조회는 Firebase에 이미지와 예측 결과를 저장하던 원본 구현의 기능입니다. 공개 저장소에서는 실제 피부 이미지와 기록을 보호하기 위해 저장·조회 연결을 제거했으므로, 위 이미지는 원본 기능 범위를 설명하기 위한 발표 화면이며 공개본에서 동작하지 않습니다.

## 핵심 기능과 확인 가능한 범위

### 두 단계 이미지 분류 흐름

이미지를 224×224 크기로 변환한 뒤 피부 여부 사전 필터를 먼저 실행합니다. 필터를 통과한 경우에만 7개 병변 범주의 확률을 내림차순으로 정렬해 상위 3개를 표시합니다.

### 공개용 데이터 경계

원본 구현에는 Firebase Realtime Database에 이미지와 예측 결과를 기록하는 기능이 있었습니다. 공개용 정리에서는 외부 저장·조회 코드를 제거해 이미지와 결과가 브라우저 밖으로 전송되지 않도록 바꿨습니다. 모델 가중치도 별도 보관하며, 가중치를 제공하지 않은 상태에서는 UI만 확인할 수 있습니다.

### 학습 코드 보존

노트북에는 HAM10000 메타데이터와 이미지 폴더를 기준으로 데이터 분할, 증강, MobileNet 전이학습, 클래스 불균형 보정, 검증 세트 평가를 구성한 코드가 남아 있습니다. 공개본에서는 원본 데이터 행, 실행 출력, 로컬 절대 경로와 학습 산출물을 제거했습니다.

### 학습 과정 비교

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

최종 발표 자료에 기록된 이전·현재 Top-3 학습 실행의 손실·정확도 곡선입니다. 그래프는 학습 과정의 추이를 보여 주는 자료이며, 독립 테스트 세트의 성능 지표가 아닙니다. 따라서 외부 연구의 정확도·민감도 수치나 그래프에서 읽은 근사값을 이 프로젝트의 성능으로 제시하지 않습니다.

## 내가 담당한 역할

기존 프로젝트 기록과 현재 학습 코드에서 확인되는 범위를 기준으로 다음을 정리했습니다.

- MobileNet 기반 7개 병변 범주 분류 학습 코드 구성
- 클래스 가중치 적용, 검증 세트 평가와 혼동 행렬·분류 리포트 코드 작성
- 공개용 포트폴리오 정리 과정에서 학습 산출물, 원본 이미지와 외부 저장 연결을 분리

팀 프로젝트의 공동 결과와 개인 기여를 구분하기 위해, 현재 코드와 기록으로 역할을 확인할 수 없는 화면 디자인·통합 작업은 개인 기여로 적지 않았습니다.

## 실행 방법

### 공개용 UI 확인

웹 화면은 정적 파일로 열 수 있습니다.

```powershell
cd public
python -m http.server 8080
```

브라우저에서 `http://127.0.0.1:8080`으로 접속합니다. 모델 가중치가 없는 공개본에서는 사진 미리보기만 가능하고 분류 결과가 표시되지 않는 것이 정상입니다.

### 로컬 모델을 보유한 경우

모델 사용 권한이 있는 경우 [`public/models/README.md`](public/models/README.md)의 경로에 TensorFlow.js 모델과 가중치 shard를 배치합니다. 가중치와 변환 산출물은 Git에서 제외됩니다.

### 학습 재현

데이터셋 준비와 패키지 설치, 경로 설정은 [`training/README.md`](training/README.md)를 따릅니다. 공개 저장소에는 HAM10000 원본 데이터와 모델 파일이 없으며, 정리 과정에서 노트북을 재실행하지 않았습니다.

### Android WebView 확인

Android Studio에서 [`android/`](android/) 폴더를 열고, `webAppUrl` Gradle 속성에 배포한 웹 앱의 HTTPS 주소를 지정합니다. 원본 Firebase 호스팅 주소는 공개본에 포함하지 않았습니다.

## 제한 사항과 출처

- 학습 결과의 원본 로그와 가중치를 공개하지 않아 성능 수치를 이 저장소만으로 독립 재현할 수 없습니다.
- 발표 자료에서 흑색종(`mel`) 범주의 민감도가 낮을 수 있음을 확인했으며, 범주별 성능은 별도 검증이 필요합니다.
- 모바일 카메라로 촬영한 이미지, 조명·피부색·촬영 장치가 다른 환경에서의 성능을 이 프로젝트가 입증하지 않습니다.
- 병변 이미지 분류 결과는 의료 진단이나 치료 판단에 사용하면 안 됩니다.
- 원본 구현의 Firebase 저장·조회 기능과 호스팅 주소는 공개본에서 제거했습니다.
- HAM10000 데이터셋은 [공식 저장소](https://doi.org/10.7910/DVN/DBW86T)의 이용 조건과 인용 지침에 따라 별도로 받아야 합니다.
- TensorFlow.js 모델과 Keras 학습 코드는 개인이 적법하게 보유한 모델과 데이터 환경에서만 실행해야 합니다.
