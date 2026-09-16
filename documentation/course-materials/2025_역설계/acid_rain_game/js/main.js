const speedSettings = {
  easy: { fixed: 0.5 },
  normal: { fixed: 0.7 },
  hard: { fixed: 1.0 }
};

// 유사도 계산 함수
function calculateSimilarity(str1, str2) {
  const len = Math.max(str1.length, str2.length);
  if (len === 0) return 1.0;
  const distance = getLevenshteinDistance(str1, str2);
  return 1 - distance / len;
}

function getLevenshteinDistance(a, b) {
  const matrix = [];
  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
  
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      const cost = a[j-1] === b[i-1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i-1][j] + 1,
        matrix[i][j-1] + 1,
        matrix[i-1][j-1] + cost
      );
    }
  }
  return matrix[b.length][a.length];
}

// 화면 전환 시스템
function showScreen(screenId) {
  document.querySelectorAll('.screen').forEach(screen => {
    screen.classList.remove('active');
  });
  document.getElementById(screenId).classList.add('active');
}

// 일치율을 화면에 표시하는 함수
const updateAccuracyDisplay = (accuracy) => {
  const accuracyDisplay = document.getElementById('accuracy-display');
  if (accuracyDisplay) {
    accuracyDisplay.textContent = `일치율: ${(accuracy * 100).toFixed(2)}%`; // 퍼센트로 표시
  }
};

// 게임 상태 변수
let score = 0;
let activeWords = [];
let gameInterval;
let isGameRunning = false;

// 음성 인식 결과 처리
function checkSpokenWord(spokenWord) {
  let foundMatch = false;
  let totalSimilarity = 0; // 유사도 합산 변수

    // 역순 순회로 안전한 제거 보장
    for (let i = activeWords.length - 1; i >= 0; i--) {
      if (!activeWords[i].isActive) continue;
      
      const similarity = calculateSimilarity(
        activeWords[i].word.toLowerCase(),
        spokenWord.toLowerCase()
      );
      
      totalSimilarity += similarity; // 유사도 합산
      
      if (similarity >= 0.5) {
        activeWords[i].isActive = false;
        activeWords[i].element.classList.add('correct');
        
        setTimeout(() => {
          activeWords[i].element.remove();
          activeWords.splice(i, 1);
        }, 300);
  
        score += Math.floor(similarity * 10); // 유사도에 따른 가변 점수
        document.getElementById('score').textContent = score;
        foundMatch = true;
        break;
      }
    }
  
    // 일치율 업데이트
    if (activeWords.length > 0) {
      const accuracy = totalSimilarity / activeWords.length;
      updateAccuracyDisplay(accuracy); // 일치율 업데이트 함수 호출
    }
  
    if (!foundMatch) {
      showToast("일치하는 단어 없음", true);
    }
  }

// 이벤트 리스너 초기화
function initEventListeners() {
  document.getElementById('start-btn').addEventListener('click', () => {
    showScreen('difficulty-screen');
  });

  document.querySelectorAll('.difficulty-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const difficulty = btn.getAttribute('data-level');
      document.getElementById('level-display').textContent = difficulty.toUpperCase();
      showScreen('game-screen');
      startGame(difficulty);
    });
  });

  document.getElementById('restart-btn').addEventListener('click', () => {
    resetGame();
    showScreen('main-screen');
  });

  // 음성 버튼 핸들러 (단일 할당으로 중복 방지)
  document.getElementById('mic-btn').onclick = () => {
    if (isGameRunning) startSpeechRecognition(checkSpokenWord);
  };
}

// 게임 시작
function startGame(difficulty) {
  resetGame();
  isGameRunning = true;
  score = 0;
  document.getElementById('score').textContent = score;

  // 이제 mic-btn을 누를 때마다 단어 생성
  document.getElementById('mic-btn').addEventListener('click', () => {
    if (isGameRunning) {
      createFallingWord(difficulty); // 음성 버튼 클릭 시 한 번에 단어 하나 생성
    }
  });

  document.addEventListener('keydown', handleKeyEvents);
}


// 게임 리셋
function resetGame() {
  clearInterval(gameInterval);
  stopSpeechRecognition();
  isGameRunning = false;
  
  activeWords.forEach(word => {
    word.element.remove();
  });
  activeWords = [];
  
  document.removeEventListener('keydown', handleKeyEvents);
}

// 키 이벤트 핸들러
function handleKeyEvents(e) {
  if (e.key === 'Escape') {
    endGame();  // ESC 키로 게임 종료
  }
}

// 단어 생성 및 애니메이션
function createFallingWord(difficulty) {
  const word = getRandomWord(difficulty);
  const wordElement = document.createElement('div');
  wordElement.className = 'falling-word';
  wordElement.textContent = word;

  const container = document.getElementById('falling-words-container');
  
  // game-area의 실제 크기를 가져옴
  const containerWidth = container.clientWidth;
  const containerHeight = container.clientHeight;
  
  // 화면 크기 내에서 단어의 위치를 랜덤으로 설정
  const randomX = Math.floor(Math.random() * (containerWidth - 100)); // 단어 크기 고려
  const randomY = 0; // 단어가 항상 위에서 떨어짐
  
  // 단어의 위치 설정
  wordElement.style.left = `${randomX}px`;
  wordElement.style.top = `${randomY}px`;
  
  // 단어를 container에 추가
  container.appendChild(wordElement);

  const wordData = {
    element: wordElement,
    word: word,
    yPos: randomY,
    speed: speedSettings[difficulty].fixed,
    isActive: true
  };
  
  activeWords.push(wordData);
  animateWord(wordData);
}

function animateWord(wordData) {
  if (!wordData.isActive || !isGameRunning) return;

  const container = document.getElementById('falling-words-container');
  wordData.yPos += wordData.speed;
  wordData.element.style.top = `${wordData.yPos}px`;

  if (wordData.yPos >= container.clientHeight - 30) {
    endGame();
    return;
  }

  requestAnimationFrame(() => animateWord(wordData));
}

// 음성 인식 결과 처리
function checkSpokenWord(spokenWord) {
  let foundMatch = false;
  let totalSimilarity = 0; // 유사도 합산 변수
  
  // 역순 순회로 안전한 제거 보장
  for (let i = activeWords.length - 1; i >= 0; i--) {
    if (!activeWords[i].isActive) continue;
    
    const similarity = calculateSimilarity(
      activeWords[i].word.toLowerCase(),
      spokenWord.toLowerCase()
    );
    
    totalSimilarity += similarity; // 유사도 합산
    
    if (similarity >= 0.5) {
      activeWords[i].isActive = false;
      activeWords[i].element.classList.add('correct');
      
      setTimeout(() => {
        activeWords[i].element.remove();
        activeWords.splice(i, 1);
      }, 300);

      score += Math.floor(similarity * 10); // 유사도에 따른 가변 점수
      document.getElementById('score').textContent = score;
      foundMatch = true;
      break;
    }
  }

  // 일치율 업데이트 (activeWords.length가 0일 경우에도 일치율을 계속 계산)
  if (activeWords.length > 0 || totalSimilarity > 0) {
    const accuracy = totalSimilarity / activeWords.length; // activeWords.length가 0일 경우, accuracy = 0
    updateAccuracyDisplay(accuracy); // 일치율 업데이트 함수 호출
  }
  
  if (!foundMatch) {
    showToast("일치하는 단어 없음", true);
  }
}


// 게임 종료
function endGame() {
  isGameRunning = false;
  clearInterval(gameInterval);  // 게임 타이머 정지
  stopSpeechRecognition();     // 음성 인식 정지
  
  document.getElementById('final-score').textContent = score; // 최종 점수 표시
  showScreen('end-screen');     // 종료 화면으로 전환
  showToast("게임이 종료되었습니다."); // 게임 종료 알림
}

const exitButton = document.getElementById('exit-btn'); // 나가기 버튼 ID
if (exitButton) {
  exitButton.addEventListener('click', () => {
    endGame();  // 나가기 버튼 클릭 시 게임 종료
  });
}

// 초기화
document.addEventListener('DOMContentLoaded', () => {
  initEventListeners();
});