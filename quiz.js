let activeQuestions = [];
let currentQuestionIdx = 0;
let score = 0;

document.addEventListener("DOMContentLoaded", () => {
    const generateBtn = document.getElementById("generateBtn");
    const resetBtn = document.querySelector("#score-screen .action-btn");

    if (generateBtn) generateBtn.addEventListener("click", generateQuiz);
    if (resetBtn) resetBtn.addEventListener("click", resetQuiz);
});

// Helper function to talk using a clean female voice
function speakQuizText(text) {
    window.speechSynthesis.cancel(); // Stop any previous sentence instantly
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95; // Slightly slower pacing for better listening
    utterance.pitch = 1.1; 

    const voices = window.speechSynthesis.getVoices();
    const femaleVoice = voices.find(v => {
        const name = v.name.toLowerCase();
        const lang = v.lang.toLowerCase();
        return lang.includes("en") && (
            name.includes("female") || name.includes("zira") || 
            name.includes("google us english") || name.includes("samantha") || 
            name.includes("hazel")
        );
    });
    if (femaleVoice) utterance.voice = femaleVoice;
    window.speechSynthesis.speak(utterance);
}

async function generateQuiz() {
    const notesInput = document.getElementById("notesInput");
    const numQuestionsSelect = document.getElementById("numQuestions");
    const generateBtn = document.getElementById("generateBtn");
    
    if (!notesInput || !numQuestionsSelect) {
        alert("System Error: Form components could not be found.");
        return;
    }

    const notesText = notesInput.value.trim();
    const countValue = numQuestionsSelect.value;

    if (!notesText) {
        alert("Please paste some content notes first!");
        return;
    }

    generateBtn.disabled = true;
    generateBtn.innerText = `Analyzing Notes & Crafting ${countValue} Questions...`;

    try {
        const response = await fetch('http://localhost:5000/api/generate-quiz', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                notes: notesText,
                count: parseInt(countValue, 10)
            })
        });

        const data = await response.json();

        if (response.ok && Array.isArray(data)) {
            activeQuestions = data;
            currentQuestionIdx = 0;
            score = 0;
            
            document.getElementById("setup-area").style.display = "none";
            document.getElementById("quiz-area").style.display = "block";
            renderQuestion();
        } else {
            alert(data.error || "Failed to structure clean question sets. Try expanding your reference notes.");
        }
    } catch (err) {
        console.error("Fetch Failure:", err);
        alert("Could not reach backend. Verify your terminal says 'Server running on port 5000'!");
    } finally {
        generateBtn.disabled = false;
        generateBtn.innerText = "Generate Quiz";
    }
}

function renderQuestion() {
    const currentQ = activeQuestions[currentQuestionIdx];
    document.getElementById("questionNumber").innerText = `Question ${currentQuestionIdx + 1} of ${activeQuestions.length}`;
    document.getElementById("questionText").innerText = currentQ.question;

    // --- NEW: CRAFT THE SPEECH SEQUENCE FOR QUESTION AND OPTIONS ---
    const optionLetters = ["A", "B", "C", "D"];
    let fullQuizSpeech = `Question number ${currentQuestionIdx + 1}. ${currentQ.question}. Here are your options: `;
    
    const optionsBox = document.getElementById("optionsBox");
    optionsBox.innerHTML = ""; 

    currentQ.options.forEach((option, index) => {
        const button = document.createElement("button");
        button.className = "option-btn";
        
        // Formats UI display button to say "A: Option Text"
        const letter = optionLetters[index] || "";
        button.innerText = `${letter}: ${option}`;
        button.onclick = () => checkAnswer(index, button);
        optionsBox.appendChild(button);

        // Appends options directly to the voice queue string
        fullQuizSpeech += `Option ${letter}: ${option}. `;
    });

    // Speak everything at once natively
    speakQuizText(fullQuizSpeech);
}

function checkAnswer(selectedIndex, clickedButton) {
    const currentQ = activeQuestions[currentQuestionIdx];
    const allButtons = document.querySelectorAll(".option-btn");
    
    allButtons.forEach(btn => btn.disabled = true);

    if (selectedIndex === currentQ.correct) {
        clickedButton.classList.add("correct");
        score++;
        speakQuizText("That is correct!"); // --- NEW: Speak correction feedback
    } else {
        clickedButton.classList.add("wrong");
        allButtons[currentQ.correct].classList.add("correct");
        
        const optionLetters = ["A", "B", "C", "D"];
        const correctLetter = optionLetters[currentQ.correct];
        // --- NEW: Speak wrong alert and reveal correct mapping aloud
        speakQuizText(`Incorrect. The correct answer is option ${correctLetter}: ${currentQ.options[currentQ.correct]}.`);
    }

    // Increased timeout to 2.5 seconds to give the voice engine plenty of time to speak feedback
    setTimeout(() => {
        currentQuestionIdx++;
        if (currentQuestionIdx < activeQuestions.length) {
            renderQuestion();
        } else {
            showResults();
        }
    }, 2500);
}

function showResults() {
    window.speechSynthesis.cancel();
    document.getElementById("quiz-area").style.display = "none";
    document.getElementById("score-screen").style.display = "block";
    document.getElementById("finalScore").innerText = `Result Score: ${score} / ${activeQuestions.length}`;
    
    // Announce final score summary aloud
    speakQuizText(`Quiz complete! Your final result score is ${score} out of ${activeQuestions.length}.`);
}

function resetQuiz() {
    window.speechSynthesis.cancel();
    document.getElementById("notesInput").value = "";
    document.getElementById("score-screen").style.display = "none";
    document.getElementById("setup-area").style.display = "block";
}

// Warm up Chrome/Edge speech queues
if (typeof speechSynthesis !== 'undefined' && speechSynthesis.onvoiceschanged !== undefined) {
    speechSynthesis.onvoiceschanged = () => {};
}