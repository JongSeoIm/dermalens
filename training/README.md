# 학습 노트북

`Final_SkinDisease.ipynb`는 HAM10000 메타데이터와 이미지 폴더를 바탕으로 MobileNet 전이학습, 클래스 불균형 보정, 검증 세트 평가와 TensorFlow.js 변환 전 모델 저장 흐름을 정리한 원본 학습 코드입니다.

## 공개본 정리 범위

- 실행 셀 출력, 원본 데이터 행과 로컬 절대 경로를 제거했습니다.
- 모델 파일과 데이터셋은 저장소에 포함하지 않습니다.
- 저장 경로는 `../artifacts/`이며 Git에서 제외됩니다.

## 실행 전 준비

Python 환경에 다음 패키지가 필요합니다.

```bash
pip install tensorflow pandas seaborn scikit-learn matplotlib
```

HAM10000 데이터셋을 별도로 내려받은 뒤 환경 변수 `HAM10000_DIR`을 메타데이터와 두 이미지 폴더가 들어 있는 디렉터리로 지정합니다.

```powershell
$env:HAM10000_DIR="C:\path\to\HAM10000"
```

기본 경로는 저장소 밖의 `../data/HAM10000`입니다. 노트북은 이 공개 정리 과정에서 재실행하지 않았습니다. 데이터셋 버전, TensorFlow 버전, 하드웨어와 무작위성에 따라 결과가 달라질 수 있습니다.
