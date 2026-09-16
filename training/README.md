# 학습 노트북

`MobileNet_training.ipynb`는 실제 최종 웹 구현의 학습 코드입니다. HAM10000을 바탕으로 7개 병변 범주를 분류하는 MobileNet 모델과, 피부 이미지를 먼저 구분하는 이진 분류 모델을 각각 학습합니다.

## 공개본 정리 범위

- 실행 셀 출력, 원본 데이터 행과 로컬 절대 경로를 제거했습니다.
- 모델 가중치, 데이터셋, 실행 출력은 저장소에 포함하지 않습니다.
- 모델 저장 경로는 `../artifacts/`이며 Git에서 제외됩니다.

## 실행 전 준비

Python 환경에 다음 패키지가 필요합니다.

```bash
pip install tensorflow pandas seaborn scikit-learn matplotlib
```

HAM10000 데이터셋을 별도로 내려받은 뒤 환경 변수 `HAM10000_ROOT`를 메타데이터와 두 이미지 폴더가 들어 있는 디렉터리로 지정합니다. 피부 여부 필터를 재학습하려면 이진 분류용 이미지 폴더를 `SKIN_FILTER_DATASET_ROOT`에 지정합니다.

```powershell
$env:HAM10000_ROOT="C:\path\to\HAM10000"
$env:SKIN_FILTER_DATASET_ROOT="C:\path\to\skin_filter"
```

기본 경로는 저장소 밖의 `../data/HAM10000`, `../data/skin_filter`입니다. 노트북은 이 공개 정리 과정에서 재실행하지 않았습니다. 데이터셋 버전, TensorFlow 버전, 하드웨어와 무작위성에 따라 결과가 달라질 수 있습니다.
