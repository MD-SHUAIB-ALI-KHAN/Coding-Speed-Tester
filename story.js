const codeSnippetElement = document.getElementById('code-snippet');
const inputArea = document.getElementById('input-area');
const timerElement = document.getElementById('timer');
const wpmElement = document.getElementById('wpm');
const accuracyElement = document.getElementById('accuracy');
const resultsArea = document.querySelector('.results');

const snippets = [
    'function fibonacci(n) {\n  if (n <= 1) return n;\n  return fibonacci(n - 1) + fibonacci(n - 2);\n}',
    'const greet = (name) => {\n  console.log(`Hello, ${name}!`);\n};\ngreet("World");',
    '#include <iostream>\nusing namespace std;\nint main() {\n   cout << "Hello Coder!";\n   return 0;\n}',
    'def factorial(n):\n    if n == 0:\n        return 1\n    else:\n        return n * factorial(n-1)'
];

let currentSnippet = '';
let timer;
let timeLeft = 60; 
let isTestRunning = false;
const HIGH_SCORES_KEY = 'vibeCodingHighScores';

function animateValue(id, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        document.getElementById(id).textContent = Math.floor(progress * (end - start) + start);
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}

function startTest() {
    if (isTestRunning) return;
    isTestRunning = true;
    
    timeLeft = 60;
    timerElement.textContent = `${timeLeft}s`;
    wpmElement.textContent = 0;
    accuracyElement.textContent = `0%`;
    inputArea.value = '';
    inputArea.disabled = false;
    inputArea.focus();

    currentSnippet = snippets[Math.floor(Math.random() * snippets.length)];
    codeSnippetElement.innerHTML = currentSnippet
        .split('')
        .map(char => `<span>${char}</span>`)
        .join('');

    timer = setInterval(() => {
        timeLeft--;
        timerElement.textContent = `${timeLeft}s`;
        if (timeLeft === 0) {
            endTest();
        }
    }, 1000);
}

function endTest() {
    
    if (!isTestRunning && timeLeft === 0) return; 

    clearInterval(timer);
    isTestRunning = false;
    inputArea.disabled = true;

    const snippetSpans = codeSnippetElement.querySelectorAll('span');
    snippetSpans.forEach(span => {
        if (!span.classList.contains('correct') && !span.classList.contains('incorrect')) {
             span.style.color = '#d4d4d4';
        }
    });

    const typedText = inputArea.value;
    const originalText = currentSnippet;
    
    let correctChars = 0;
    for (let i = 0; i < Math.min(typedText.length, originalText.length); i++) {
        if (typedText[i] === originalText[i]) {
            correctChars++;
        }
    }
    
    const totalTypedChars = typedText.length;
    const wordsTyped = totalTypedChars / 5; 
    const minutes = (60 - timeLeft) / 60; 
    const finalWpm = minutes > 0 ? Math.round(wordsTyped / minutes) : 0;
    const finalAccuracy = totalTypedChars > 0 ? Math.round((correctChars / totalTypedChars) * 100) : 0;

    animateValue('wpm', 0, finalWpm, 500);
    animateValue('accuracy', 0, finalAccuracy, 500);
    setTimeout(() => accuracyElement.textContent += '%', 500);

    saveHighScore(finalWpm); 
}

inputArea.addEventListener('input', () => {
    if (!isTestRunning && timeLeft > 0) {
        startTest(); 
    }

    const typedText = inputArea.value;
    const snippetSpans = codeSnippetElement.querySelectorAll('span');
    let allTypedCorrectly = true; 

    snippetSpans.forEach((charSpan, index) => {
        const character = typedText[index];

        if (character == null) {
            charSpan.classList.remove('correct');
            charSpan.classList.remove('incorrect');
            allTypedCorrectly = false; 
        } else if (character === charSpan.innerText) {
            charSpan.classList.add('correct');
            charSpan.classList.remove('incorrect');
        } else {
            charSpan.classList.remove('correct');
            charSpan.classList.add('incorrect');
            allTypedCorrectly = false; 
        }
    });

    
    if (allTypedCorrectly && typedText.length === currentSnippet.length) {
        endTest(); 
    }
    
});


function saveHighScore(score) {
    const userName = prompt("Test finished! Enter your name for the leaderboard:", "Anonymous Coder") || "Anonymous Coder";
    const highScores = JSON.parse(localStorage.getItem(HIGH_SCORES_KEY)) || [];
    highScores.push({ score: score, name: userName });
    highScores.sort((a, b) => b.score - a.score);
    const topTen = highScores.slice(0, 10);
    localStorage.setItem(HIGH_SCORES_KEY, JSON.stringify(topTen));
    displayHighScores(topTen);
}

function displayHighScores(scores) {
    let leaderboardHtml = '<h3>Top 10 High Scores (Local)</h3><ol>';
    scores.forEach(score => {
        
        leaderboardHtml += `<li>${score.score} WPM - ${score.name}</li>`; 
    });
    leaderboardHtml += '</ol>';
    
    let leaderboardContainer = document.getElementById('leaderboard-container');
    if (leaderboardContainer) {
  
        leaderboardContainer.innerHTML = leaderboardHtml;
    }
}


document.addEventListener('DOMContentLoaded', () => {
    const highScores = JSON.parse(localStorage.getItem(HIGH_SCORES_KEY)) || [];
    displayHighScores(highScores);
    startTitleWave();
});

function startTitleWave() {
    const spans = document.querySelectorAll('#main-title span');
    const numSpans = spans.length;
    let index = 0;

    setInterval(() => {
        if (index > 0) {
            spans[index - 1].classList.remove('glow-wave');
        } else {
            spans[numSpans - 1].classList.remove('glow-wave');
        }

        spans[index].classList.add('glow-wave');

        index = (index + 1) % numSpans;
    }, 80);
}
