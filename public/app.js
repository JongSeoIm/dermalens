const CLASS_LABELS = {
  0: '광선각화증 (akiec)',
  1: '기저세포암 (bcc)',
  2: '양성 각화증 (bkl)',
  3: '피부 섬유종 (df)',
  4: '흑색종 (mel)',
  5: '모반 / 점 (nv)',
  6: '혈관 병변 (vasc)'
};

const MODEL_PATHS = {
  skinFilter: 'models/skin-filter/model.json',
  lesionClassifier: 'models/lesion-classifier/model.json'
};

let selectedImage;
let skinFilterModel;
let lesionClassifierModel;

const runtimeStatus = document.querySelector('#runtime-status');
const preview = document.querySelector('#image-preview');
const uploadInput = document.querySelector('#upload-input');
const cameraInput = document.querySelector('#camera-input');
const predictionList = document.querySelector('#prediction-list');
const imageSources = document.querySelectorAll('.image-source');

function setStatus(message, kind = 'neutral') {
  runtimeStatus.textContent = message;
  runtimeStatus.dataset.kind = kind;
}

function renderMessage(message) {
  predictionList.replaceChildren();
  const item = document.createElement('li');
  item.textContent = message;
  predictionList.append(item);
}

function renderPredictions(values) {
  predictionList.replaceChildren();
  values
    .map((probability, index) => ({ probability, label: CLASS_LABELS[index] }))
    .sort((left, right) => right.probability - left.probability)
    .slice(0, 3)
    .forEach(({ probability, label }) => {
      const item = document.createElement('li');
      item.textContent = `${label}: ${(probability * 100).toFixed(2)}%`;
      predictionList.append(item);
    });
}

function setImageSourcesDisabled(disabled) {
  imageSources.forEach((source) => {
    source.toggleAttribute('aria-disabled', disabled);
    source.classList.toggle('is-disabled', disabled);
  });
}

async function loadModels() {
  if (!window.tf) {
    setStatus('TensorFlow.js를 불러오지 못했습니다.', 'error');
    return;
  }

  try {
    [skinFilterModel, lesionClassifierModel] = await Promise.all([
      tf.loadLayersModel(MODEL_PATHS.skinFilter),
      tf.loadLayersModel(MODEL_PATHS.lesionClassifier)
    ]);
    setStatus('로컬 모델 파일을 불러왔습니다. 사진을 선택하거나 촬영해 보세요.', 'success');
  } catch {
    setStatus('공개본에는 모델 가중치가 포함되지 않아 분류 결과를 표시하지 않습니다.', 'neutral');
  }
}

function handleImageSelection(event) {
  const [file] = event.target.files;
  if (!file) return;

  selectedImage = new Image();
  selectedImage.alt = '선택한 이미지 미리보기';
  selectedImage.onload = () => {
    URL.revokeObjectURL(selectedImage.src);
    runPrediction();
  };
  selectedImage.src = URL.createObjectURL(file);
  preview.replaceChildren(selectedImage);
  renderMessage(skinFilterModel ? '이미지를 처리하는 중입니다.' : '이미지는 브라우저에서만 미리보기로 표시됩니다.');
}

async function runPrediction() {
  if (!selectedImage || !skinFilterModel || !lesionClassifierModel) {
    renderMessage('공개본에는 모델 가중치가 포함되지 않아 결과를 표시하지 않습니다.');
    return;
  }

  setImageSourcesDisabled(true);
  setStatus('브라우저에서 이미지를 처리하는 중입니다.', 'neutral');

  const input = tf.browser.fromPixels(selectedImage)
    .resizeNearestNeighbor([224, 224])
    .toFloat()
    .sub(tf.scalar(127.5))
    .div(tf.scalar(127.5))
    .expandDims();

  try {
    const skinProbability = (await skinFilterModel.predict(input).data())[0];
    if (skinProbability < 0.5) {
      renderMessage('피부 이미지로 판별되지 않아 병변 분류를 진행하지 않았습니다.');
      return;
    }

    const probabilities = await lesionClassifierModel.predict(input).data();
    renderPredictions(Array.from(probabilities));
  } catch {
    renderMessage('분류 중 오류가 발생했습니다. 모델 파일과 입력 형식을 확인하세요.');
  } finally {
    input.dispose();
    setImageSourcesDisabled(false);
    setStatus('처리가 끝났습니다. 이미지와 결과는 외부에 저장하지 않습니다.', 'success');
  }
}

uploadInput.addEventListener('change', handleImageSelection);
cameraInput.addEventListener('change', handleImageSelection);
loadModels();
