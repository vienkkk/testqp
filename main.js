const questionTextElement = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const nextButton = document.getElementById('next-button');
const timerElement = document.getElementById('timer');
const questionCountElement = document.getElementById('question-count');
const resultArea = document.getElementById('result-area');
const correctCountElement = document.getElementById('correct-count');
const scoreElement = document.getElementById('score');
const startButton = document.getElementById('start-button');
const restartButton = document.getElementById('restart-button');
const quizHeader = document.getElementById('quiz-header');
const questionArea = document.getElementById('question-area');
const navigationButtons = document.getElementById('navigation-buttons');


let allQuestions = [];
let currentQuizQuestions = [];
let currentQuestionIndex = 0;
let score = 0;
let userAnswers = []; // To store user answers for each question [{ questionIndex, selectedOptionIndex }]
let timerInterval;
let timeLeft = 15 * 60; // 15 minutes in seconds

// --- Fetch and Load Quiz Data ---
async function loadQuestions() {
    try {
        // *** Quan trọng: Đảm bảo tệp quiz_data.json nằm cùng thư mục ***
        const response = await fetch('quiz_data.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        allQuestions = await response.json();
        console.log("Questions loaded successfully:", allQuestions.length);
        startButton.disabled = false;
        startButton.textContent = "Bắt đầu làm bài";
    } catch (error) {
        console.error("Error loading questions:", error);
        questionTextElement.textContent = "Lỗi tải câu hỏi. Vui lòng kiểm tra tệp quiz_data.json.";
        startButton.disabled = true;
        startButton.textContent = "Lỗi tải dữ liệu";
    }
}

// --- Utility Functions ---
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`;
}

// --- Timer Functions ---
function startTimer() {
    timeLeft = 15 * 60; // Reset time
    timerElement.textContent = formatTime(timeLeft);
    clearInterval(timerInterval); // Clear any existing timer

    timerInterval = setInterval(() => {
        timeLeft--;
        timerElement.textContent = formatTime(timeLeft);
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            alert("Hết giờ!");
            submitQuiz();
        }
    }, 1000);
}

// --- Quiz Logic Functions ---
function startQuiz() {
    if (allQuestions.length === 0) {
        alert("Chưa có dữ liệu câu hỏi!");
        return;
    }
     // Hide start button, show quiz elements
    startButton.style.display = 'none';
    resultArea.style.display = 'none'; // Hide results if restarting
    quizHeader.style.display = 'flex';
    questionArea.style.display = 'block';
    navigationButtons.style.display = 'block'; // Show navigation

    currentQuestionIndex = 0;
    score = 0;
    userAnswers = [];

    // Shuffle all questions and select 20
    const shuffledAllQuestions = shuffleArray([...allQuestions]);
    currentQuizQuestions = shuffledAllQuestions.slice(0, 20);

    // Reset and display first question
    displayQuestion();
    startTimer(); // Start the timer when quiz starts
}

function displayQuestion() {
    if (currentQuestionIndex >= currentQuizQuestions.length) {
        submitQuiz(); // Auto-submit if index goes beyond limits
        return;
    }

    const currentQuestionData = currentQuizQuestions[currentQuestionIndex];
    questionTextElement.textContent = `Câu ${currentQuestionIndex + 1}: ${currentQuestionData.question}`;
    questionCountElement.textContent = `${currentQuestionIndex + 1}`;
    optionsContainer.innerHTML = ''; // Clear previous options

    // Shuffle options for the current question
    const optionsWithOriginalIndex = currentQuestionData.options.map((option, index) => ({
        text: option,
        originalIndex: index // Store original index to compare with correctAnswerLetter later
    }));
    const shuffledOptions = shuffleArray(optionsWithOriginalIndex);

    // Store the shuffled order and correct answer info for scoring
    currentQuestionData.shuffledOptionsMap = shuffledOptions; // Store shuffled options with original index
    currentQuestionData.correctOriginalIndex = currentQuestionData.correctAnswerLetter.charCodeAt(0) - 'A'.charCodeAt(0);


    shuffledOptions.forEach((optionData, displayIndex) => {
        const optionId = `option_${currentQuestionIndex}_${displayIndex}`;
        const optionLabel = document.createElement('label');
        optionLabel.htmlFor = optionId;
        optionLabel.classList.add('option');

        const optionInput = document.createElement('input');
        optionInput.type = 'radio';
        optionInput.name = `question_${currentQuestionIndex}`;
        optionInput.id = optionId;
        optionInput.value = displayIndex; // Value is the index in the *shuffled* array

        optionInput.addEventListener('change', () => {
             handleAnswerSelection(displayIndex);
        });

        optionLabel.appendChild(optionInput);
        optionLabel.appendChild(document.createTextNode(optionData.text));
        optionsContainer.appendChild(optionLabel);
    });

    // Update button text for the last question
     if (currentQuestionIndex === currentQuizQuestions.length - 1) {
        nextButton.textContent = "Nộp bài";
    } else {
        nextButton.textContent = "Câu tiếp theo";
    }

     // Disable next button initially until an answer is selected (optional but good UX)
     // nextButton.disabled = true;
}


function handleAnswerSelection(selectedDisplayIndex) {
    // Find if an answer already exists for this question index
    const existingAnswerIndex = userAnswers.findIndex(ans => ans.questionIndex === currentQuestionIndex);
    const selectedOptionData = currentQuizQuestions[currentQuestionIndex].shuffledOptionsMap[selectedDisplayIndex];

    const answerDetail = {
        questionIndex: currentQuestionIndex,
        selectedOptionOriginalIndex: selectedOptionData.originalIndex, // Store the ORIGINAL index of the selected option
        selectedOptionText: selectedOptionData.text, // Optional: store text
        correctOptionOriginalIndex: currentQuizQuestions[currentQuestionIndex].correctOriginalIndex // Store the correct ORIGINAL index
    };


    if (existingAnswerIndex > -1) {
        userAnswers[existingAnswerIndex] = answerDetail; // Update existing answer
    } else {
        userAnswers.push(answerDetail); // Add new answer
    }
     // Enable the next button once an answer is selected
     // nextButton.disabled = false;
    console.log("User Answers:", userAnswers); // For debugging
}


function nextQuestionHandler() {
    // Check if an answer was selected for the current question
    const currentAnswer = userAnswers.find(ans => ans.questionIndex === currentQuestionIndex);
     if (!currentAnswer && currentQuestionIndex < currentQuizQuestions.length) {
         alert("Bạn chưa chọn đáp án!");
         return; // Prevent moving to next question if no answer is selected
     }

    if (currentQuestionIndex < currentQuizQuestions.length - 1) {
        currentQuestionIndex++;
        displayQuestion();
    } else {
        // This is the last question, button now means "Submit"
        submitQuiz();
    }
}


function submitQuiz() {
    clearInterval(timerInterval); // Stop the timer

    // Calculate score
    score = 0;
    userAnswers.forEach(answer => {
        if (answer.selectedOptionOriginalIndex === answer.correctOptionOriginalIndex) {
            score++;
        }
    });

    // Display results
    correctCountElement.textContent = score;
    // Calculate points (10 points total for 20 questions = 0.5 points per question)
    const points = (score / 20) * 10;
    scoreElement.textContent = points.toFixed(1); // Show score with one decimal place

    // Hide quiz, show results
    quizHeader.style.display = 'none';
    questionArea.style.display = 'none';
    navigationButtons.style.display = 'none';
    resultArea.style.display = 'block';
    startButton.style.display = 'none'; // Keep start button hidden
}

// --- Event Listeners ---
startButton.addEventListener('click', startQuiz);
nextButton.addEventListener('click', nextQuestionHandler);
restartButton.addEventListener('click', startQuiz); // Restart button calls startQuiz again

// --- Initial Load ---
startButton.disabled = true; // Disable start until questions load
startButton.textContent = "Đang tải câu hỏi...";
loadQuestions(); // Load questions when the script runs