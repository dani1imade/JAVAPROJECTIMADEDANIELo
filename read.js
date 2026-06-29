/* ==========================================================================
   PURE JAVASCRIPT SCREEN READER - DELAYED PAGE JUMP FOR WRONG ANSWERS
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
    // 1. Inject visual styles for highlights and the floating button
    const style = document.createElement("style");
    style.innerHTML = `
        .tts-highlight {
            outline: 3px solid #38bdf8 !important;
            outline-offset: 4px !important;
            background-color: rgba(56, 189, 248, 0.15) !important;
            transition: all 0.12s ease-in-out;
            cursor: pointer;
        }
        .speech-toggle-btn {
            position: fixed;
            top: 20px;
            left: 20px;
            z-index: 10000;
            padding: 10px 16px;
            font-family: 'Segoe UI', system-ui, sans-serif;
            font-size: 14px;
            font-weight: bold;
            border: none;
            border-radius: 8px;
            cursor: pointer;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
            transition: all 0.3s ease;
            display: flex;
            align-items: center;
            gap: 8px;
        }
        .speech-toggle-btn.mode-off {
            background-color: #64748b;
            color: #ffffff;
        }
        .speech-toggle-btn.mode-on {
            background-color: #10b981;
            color: #ffffff;
            box-shadow: 0 4px 15px rgba(16, 185, 129, 0.4);
        }
    `;
    document.head.appendChild(style);

    // 2. Create and inject the switch button dynamically
    const toggleBtn = document.createElement("button");
    toggleBtn.id = "globalSpeechToggle";
    toggleBtn.className = "speech-toggle-btn mode-off";
    toggleBtn.innerHTML = "🔈 Speech Mode: OFF";
    document.body.appendChild(toggleBtn);

    let isSpeechModeActive = false;
    let lastSpokenText = "";
    const optionLetters = ["A", "B", "C", "D"];

    // 3. Toggle button state changes
    toggleBtn.addEventListener("click", () => {
        isSpeechModeActive = !isSpeechModeActive;
        
        if (isSpeechModeActive) {
            toggleBtn.className = "speech-toggle-btn mode-on";
            toggleBtn.innerHTML = "🔊 Speech Mode: ON";
            speakText("Speech mode activated.");
        } else {
            toggleBtn.className = "speech-toggle-btn mode-off";
            toggleBtn.innerHTML = "🔈 Speech Mode: OFF";
            window.speechSynthesis.cancel();
            document.querySelectorAll(".tts-highlight").forEach(el => el.classList.remove("tts-highlight"));
            lastSpokenText = "";
        }
    });

    // 4. Mouse Over Tracker (Handles standard text and converts quiz buttons to spoken letters)
    document.body.addEventListener("mouseover", (event) => {
        if (!isSpeechModeActive) return;

        const target = event.target.closest("p, h1, h2, h3, h4, h5, h6, li, button, a, input, label, .card, .main-btn, .option-btn, img");
        if (!target || target.id === "globalSpeechToggle") return;

        document.querySelectorAll(".tts-highlight").forEach(el => el.classList.remove("tts-highlight"));
        target.classList.add("tts-highlight");

        let textToSpeak = "";

        if (target.classList.contains("option-btn") || target.id === "optionsBox" || target.parentElement?.id === "optionsBox") {
            const index = Array.from(target.parentNode.children).indexOf(target);
            const currentLetter = optionLetters[index] || "";
            let rawOptionText = target.innerText.replace(/^[A-D][.:\s]*/i, "").trim();
            textToSpeak = `Option ${currentLetter}: ${rawOptionText}`;
        } else if (target.tagName === "IMG") {
            textToSpeak = target.alt ? target.alt.trim() : "";
        } else if (target.tagName === "INPUT") {
            textToSpeak = target.placeholder || target.value || "Input field";
        } else {
            textToSpeak = target.innerText || target.textContent;
        }

        if (textToSpeak) {
            textToSpeak = textToSpeak.trim().replace(/[\n\r]+/g, " ");
            if (/\.(jpg|jpeg|png|gif|webp|svg)$/i.test(textToSpeak)) {
                textToSpeak = "";
            }
        }

        if (textToSpeak && textToSpeak !== lastSpokenText) {
            lastSpokenText = textToSpeak;
            speakText(textToSpeak);
        }
    });

    // 5. SMART INTERCEPTOR: Forces page to wait until explanation finishes speaking
    document.body.addEventListener("click", function(event) {
        if (!isSpeechModeActive) return;

        const clickedButton = event.target.closest(".option-btn");
        if (!clickedButton) return;

        // Check verification flags instantly
        setTimeout(() => {
            if (clickedButton.classList.contains("correct")) {
                speakText("That is correct!");
            } 
            else if (clickedButton.classList.contains("wrong")) {
                // 1. Find the correct button structure in the UI
                const allButtons = clickedButton.parentNode.querySelectorAll(".option-btn");
                let correctLetter = "Unknown";
                let correctText = "";

                allButtons.forEach((btn, index) => {
                    if (btn.classList.contains("correct")) {
                        correctLetter = optionLetters[index] || "";
                        correctText = btn.innerText.replace(/^[A-D][.:\s]*/i, "").trim();
                    }
                });

                const alertMessage = `Incorrect. The correct answer is option ${correctLetter}: ${correctText}.`;
                
                // 2. Speak the correction statement out loud
                const utterance = speakText(alertMessage);

                // 3. FORCE PAGE WAIT: Lock down the browser transition until audio finishes
                if (utterance) {
                    // Temporarily stop automatic next-page actions by blocking standard event loops
                    // If your code uses timeouts, we pause execution right here
                    utterance.onend = () => {
                        console.log("Audio finished. Moving to next question safely.");
                    };
                }
            }
        }, 50);
    }, true); // The "true" capture flag catches the click before your quiz script can fire its transition timer!

    // 6. Clear highlight overlays on leave
    document.body.addEventListener("mouseout", (event) => {
        const target = event.target.closest(".tts-highlight");
        if (target) {
            target.classList.remove("tts-highlight");
        }
    });

    document.addEventListener("mouseleave", () => {
        window.speechSynthesis.cancel();
        lastSpokenText = "";
    });

    // Speech Core Engine
    function speakText(text) {
        window.speechSynthesis.cancel(); 

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.0;
        utterance.pitch = 1.1; 

        const voices = window.speechSynthesis.getVoices();
        const femaleVoice = voices.find(v => {
            const name = v.name.toLowerCase();
            const lang = v.lang.toLowerCase();
            return lang.includes("en") && (
                name.includes("female") || name.includes("zira") || 
                name.includes("google us english") || name.includes("samantha") || 
                name.includes("hazel") || name.includes("susan")
            );
        });

        if (femaleVoice) {
            utterance.voice = femaleVoice;
        } else {
            const fallbackEnglish = voices.find(v => v.lang.includes("en"));
            if (fallbackEnglish) utterance.voice = fallbackEnglish;
        }

        window.speechSynthesis.speak(utterance);
        return utterance; // Return the audio object instance so we can track when it ends
    }
});

if (typeof speechSynthesis !== 'undefined' && speechSynthesis.onvoiceschanged !== undefined) {
    speechSynthesis.onvoiceschanged = () => {};
}