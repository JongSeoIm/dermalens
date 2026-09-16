// 상수 정의
const GOOGLE_API_KEY = 'YOUR_GOOGLE_CLOUD_API_KEY';
const AUDIO_CONFIG = {
  echoCancellation: true,
  noiseSuppression: true,
  sampleRate: 16000,
  channelCount: 1
};
const MEDIA_RECORDER_OPTS = {
  mimeType: MediaRecorder.isTypeSupported('audio/webm;codecs=opus') 
    ? 'audio/webm;codecs=opus' 
    : 'audio/webm',
  audioBitsPerSecond: 128000
};

const RECORDING_DURATION = 3000;

// 상태 변수
let isRecognizing = false;
let mediaRecorder = null;
let audioChunks = [];
let audioContext = null;
let currentStream = null;

// Base64 변환
const convertBlobToBase64 = blob => new Promise(resolve => {
  const reader = new FileReader();
  reader.onloadend = () => resolve(reader.result.split(',')[1]);
  reader.readAsDataURL(blob);
});

// Google STT 호출
const callGoogleSTT = async (audioBase64) => {
  const pureBase64 = audioBase64.replace(/^data:audio\/\w+;base64,/, '');
  const response = await fetch(
    `https://speech.googleapis.com/v1/speech:recognize?key=${GOOGLE_API_KEY}`, 
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        config: {
          encoding: 'WEBM_OPUS',
          sampleRateHertz: 48000,
          languageCode: 'ko-KR',
          audioChannelCount: 1
        },
        audio: { content: pureBase64 }
      })
    }
  );
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
};

// iOS 호환성 처리
const setupAudioContextResume = () => {
  const resumeAudio = () => {
    ['click', 'touchstart'].forEach(evt => 
      document.removeEventListener(evt, resumeAudio)
    );
    if (audioContext?.state === 'suspended') {
      audioContext.resume().catch(console.error);
    }
  };
  ['click', 'touchstart'].forEach(evt => 
    document.addEventListener(evt, resumeAudio, { once: true })
  );
};

// 리소스 정리 (안전한 버전)
const cleanupResources = async () => {
  try {
    // MediaRecorder 정리 (안전한 체크 추가)
    if (mediaRecorder instanceof MediaRecorder && mediaRecorder.state !== 'inactive') {
      try {
        mediaRecorder.ondataavailable = null;
        mediaRecorder.onstop = null;
        mediaRecorder.stop();
        await new Promise(resolve => setTimeout(resolve, 100));
      } catch (e) {
        console.warn('MediaRecorder 정리 중 경고:', e);
      }
    }

    // 스트림 정리
    if (currentStream instanceof MediaStream) {
      currentStream.getTracks().forEach(track => track.stop());
    }

    // AudioContext 정리
    if (audioContext instanceof (window.AudioContext || window.webkitAudioContext)) {
      if (audioContext.state !== 'closed') {
        await audioContext.close().catch(e => console.warn('AudioContext 닫기 실패:', e));
      }
    }
    
    // 상태 초기화
    mediaRecorder = null;
    currentStream = null;
    audioContext = null;
    isRecognizing = false;
    audioChunks = [];
  } catch (e) {
    console.error('리소스 정리 오류:', e);
  }
};

// Web Speech 폴백 (안전한 버전)
const fallbackToWebSpeech = () => new Promise(resolve => {
  if (!('webkitSpeechRecognition' in window)) {
    console.warn('Web Speech API를 지원하지 않는 브라우저');
    return resolve(null);
  }

  try {
    const recognition = new webkitSpeechRecognition();
    recognition.lang = 'ko-KR';
    recognition.maxAlternatives = 1;

    recognition.onresult = e => {
      try {
        const transcript = e.results[0][0].transcript.trim();
        resolve(transcript);
      } catch (e) {
        console.error('Web Speech 결과 처리 오류:', e);
        resolve(null);
      }
    };

    recognition.onerror = e => {
      console.error('Web Speech 오류:', e.error);
      resolve(null);
    };

    recognition.start();
  } catch (e) {
    console.error('Web Speech 초기화 오류:', e);
    resolve(null);
  }
});

// 음성 인식 핵심 로직 (안전한 버전)
const startSpeechRecognition = async (callback) => {
  if (isRecognizing) {
    console.warn('이미 인식 중인 상태');
    return;
  }

  const micBtn = document.getElementById('mic-btn');
  if (!micBtn) {
    console.error('마이크 버튼을 찾을 수 없음');
    return;
  }

  try {
    await cleanupResources();
    isRecognizing = true;
    audioChunks = [];
    
    micBtn.textContent = '🎤 인식 중...';
    micBtn.disabled = true;
    showToast("마이크 접근 시도 중...");

    // AudioContext 생성
    try {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
      setupAudioContextResume();
    } catch (e) {
      throw new Error('오디오 컨텍스트 생성 실패: ' + e.message);
    }

    // 마이크 스트림 획득
    try {
      currentStream = await navigator.mediaDevices.getUserMedia({ 
        audio: AUDIO_CONFIG,
        video: false 
      });
    } catch (e) {
      throw new Error('마이크 접근 실패: ' + e.message);
    }

    // MediaRecorder 설정
    try {
      mediaRecorder = new MediaRecorder(currentStream, MEDIA_RECORDER_OPTS);

      mediaRecorder.ondataavailable = e => {
        if (e.data.size > 0) {
          audioChunks.push(e.data);
          console.log("수집된 오디오 데이터:", e.data.size, "bytes");
        }
      };

      mediaRecorder.onstop = async () => {
        try {
          if (!audioChunks.length) {
            showToast("녹음된 오디오 없음", true);
            throw new Error("빈 오디오 데이터");
          }

          const audioBlob = new Blob(audioChunks, { type: MEDIA_RECORDER_OPTS.mimeType });
          const audioBase64 = await convertBlobToBase64(audioBlob);
          showToast("음성 분석 중...");

          let retryCount = 0;
          const maxRetries = 2;
          let lastError = null;

          while (retryCount < maxRetries) {
            try {
              const result = await callGoogleSTT(audioBase64);
              const text = result.results?.[0]?.alternatives?.[0]?.transcript?.trim();
              
              if (text && text.length > 0) { // 빈 문자열 체크 강화
                showToast(`인식 완료: ${text}`);
                return callback(text);
              }
              lastError = new Error("빈 인식 결과");
            } catch (error) {
              lastError = error;
            }
            retryCount++;
            if (retryCount < maxRetries) {
              await new Promise(r => setTimeout(r, 300 * (retryCount + 1)));
            }
          }

          // 모든 재시도 실패 시
          if (lastError.message.includes("빈 인식 결과")) {
            showToast("말씀이 인식되지 않았습니다", true);
          } else {
            console.error('STT 최종 오류:', lastError);
            showToast("음성 분석 실패", true);
          }
          
          // Web Speech 폴백 시도
          const fallbackResult = await fallbackToWebSpeech();
          if (fallbackResult) {
            callback(fallbackResult);
          }

        } catch (error) {
          console.error('STT 처리 오류:', error);
          if (!error.message.includes("빈")) {
            showToast("처리 중 오류 발생", true);
          }
        } finally {
          await cleanupResources();
          resetMicButton(micBtn);
        }
      };

      mediaRecorder.start();
      console.log('녹음 시작됨. 상태:', mediaRecorder.state);

      setTimeout(() => {
        if (isRecognizing && mediaRecorder?.state === 'recording') {
          mediaRecorder.stop();
        }
      }, RECORDING_DURATION);

    } catch (e) {
      throw new Error('MediaRecorder 설정 실패: ' + e.message);
    }

  } catch (error) {
    console.error('음성 인식 초기화 오류:', error);
    showToast("마이크 설정 실패", true);
    await cleanupResources();
    resetMicButton(micBtn);
  }
};


// UI 관련 함수
const resetMicButton = (button) => {
  if (button instanceof HTMLElement) {
    button.textContent = '🎤 음성 인식 시작';
    button.disabled = false;
  }
};

const showToast = (message, isError = false) => {
  const toast = document.getElementById('toast');
  if (toast instanceof HTMLElement) {
    toast.textContent = message;
    toast.className = isError ? 'toast-visible error' : 'toast-visible';
    setTimeout(() => {
      if (toast instanceof HTMLElement) {
        toast.className = 'toast-hidden';
      }
    }, 3000);
  }
};

// 전역 노출 (안전한 버전)
if (typeof window !== 'undefined') {
  window.startSpeechRecognition = (callback) => {
    if (typeof callback === 'function') {
      startSpeechRecognition(callback).catch(e => {
        console.error('음성 인식 시작 오류:', e);
      });
    } else {
      console.error('유효하지 않은 콜백 함수');
    }
  };
  
  window.stopSpeechRecognition = () => {
    cleanupResources().catch(e => {
      console.error('음성 인식 중지 오류:', e);
    });
  };
}
