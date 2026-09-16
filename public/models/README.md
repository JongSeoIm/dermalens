# 로컬 모델 파일

공개 저장소에는 모델 가중치와 변환 산출물을 포함하지 않습니다.

권한이 있는 모델을 별도로 준비한 경우 아래 경로에 TensorFlow.js 형식으로 배치합니다.

```text
public/models/
├── skin-filter/model.json
└── lesion-classifier/model.json
```

각 `model.json`이 참조하는 가중치 shard도 같은 폴더에 둡니다. 모델을 제공하지 않으면 웹 UI는 열리지만 분류 실행 버튼은 비활성화됩니다.
