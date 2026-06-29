/* ==========================================================================
   PURE JAVASCRIPT SCREEN READER - TOGGLE BUTTON CONTROL & FEMALE VOICE
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
    // 1. Inject visual styles for both highlights AND the floating toggle button
    const style = document.createElement("style");
    style.innerHTML = `
        .tts-highlight {
            outline: 3px solid #38bdf8 !important;
            outline-offset: 4px !important;
            background-color: rgba(56, 189, 248, 0.15) !important;
            transition: all 0.12s ease-in-out;
            cursor: pointer;
        }
        /* Floating Audio Control Button Styles */
        .speech-toggle-btn {
            position: fixed;
            top: 20px;
            left: 20px; /* Placed top-left (out of the way of your clock) */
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
        /* Style for when mode is OFF */
        .speech-toggle-btn.mode-off {
            background-color: #64748b;
            color: #ffffff;
        }
        /* Style for when mode is ON */
        .speech-toggle-btn.mode-on {
            background-color: #10b981; /* Emerald Green */
            color: #ffffff;
            box-shadow: 0 4px 15px rgba(16, 185, 129, 0.4);
        }
    `;
    document.head.appendChild(style);

    // 2. Create and inject the button dynamically onto the screen
    const toggleBtn = document.createElement("button");
    toggleBtn.id = "globalSpeechToggle";
    toggleBtn.className = "speech-toggle-btn mode-off";
    toggleBtn.innerHTML = "🔈 Speech Mode: OFF";
    document.body.appendChild(toggleBtn);

    // Master switch boolean state
    let isSpeechModeActive = false;
    let lastSpokenText = "";

    // 3. Toggle button functionality on click
    toggleBtn.addEventListener("click", () => {
        isSpeechModeActive = !isSpeechModeActive;
        
        if (isSpeechModeActive) {
            toggleBtn.className = "speech-toggle-btn mode-on";
            toggleBtn.innerHTML = "🔊 Speech Mode: ON";
            
            // Welcome audio hint
            speakText("Speech mode activated.");
        } else {
            toggleBtn.className = "speech-toggle-btn mode-off";
            toggleBtn.innerHTML = "🔈 Speech Mode: OFF";
            
            // Cut off speech instantly and clear outlines
            window.speechSynthesis.cancel();
            document.querySelectorAll(".tts-highlight").forEach(el => el.classList.remove("tts-highlight"));
            lastSpokenText = "";
        }
    });

    // 4. Mouse Over Trigger Logic (Only works if master switch is true)
    document.body.addEventListener("mouseover", (event) => {
        if (!isSpeechModeActive) return; // Completely halts engine if OFF

        const target = event.target.closest("p, h1, h2, h3, h4, h5, h6, li, button, a, input, label, .card, .main-btn, img");
        if (!target || target.id === "globalSpeechToggle") return; // Ignore the button itself

        document.querySelectorAll(".tts-highlight").forEach(el => el.classList.remove("tts-highlight"));
        target.classList.add("tts-highlight");

        let textToSpeak = "";
        if (target.tagName === "IMG") {
            textToSpeak = target.alt ? target.alt.trim() : "";
        } else if (target.tagName === "INPUT") {
            textToSpeak = target.placeholder || target.value || "Input field";
        } else {
            textToSpeak = target.innerText || target.textContent;
        }

        if (textToSpeak) {
            textToSpeak = textToSpeak.trim().replace(/[\n\r]+/g, " ");
            
            // Avoid reading image paths/links
            if (/\.(jpg|jpeg|png|gif|webp|svg)$/i.test(textToSpeak)) {
                textToSpeak = "";
            }
        }

        if (textToSpeak && textToSpeak !== lastSpokenText) {
            lastSpokenText = textToSpeak;
            speakText(textToSpeak);
        }
    });

    // 5. Mouse Out: Clean outline highlight
    document.body.addEventListener("mouseout", (event) => {
        const target = event.target.closest(".tts-highlight");
        if (target) {
            target.classList.remove("tts-highlight");
        }
    });

    // 6. Safe Viewport Exit Check
    document.addEventListener("mouseleave", () => {
        window.speechSynthesis.cancel();
        lastSpokenText = "";
    });

    // Unified Female TTS core function
    function speakText(text) {
        window.speechSynthesis.cancel(); // Clears queue overlaps

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.0;
        utterance.pitch = 1.1; // Slightly higher pitch for female character tone

        const voices = window.speechSynthesis.getVoices();
        const femaleVoice = voices.find(v => {
            const name = v.name.toLowerCase();
            const lang = v.lang.toLowerCase();
            return lang.includes("en") && (
                name.includes("female") || 
                name.includes("zira") || 
                name.includes("google us english") || 
                name.includes("samantha") || 
                name.includes("hazel") ||
                name.includes("susan")
            );
        });

        if (femaleVoice) {
            utterance.voice = femaleVoice;
        } else {
            const fallbackEnglish = voices.find(v => v.lang.includes("en"));
            if (fallbackEnglish) utterance.voice = fallbackEnglish;
        }

        window.speechSynthesis.speak(utterance);
    }
});

if (typeof speechSynthesis !== 'undefined' && speechSynthesis.onvoiceschanged !== undefined) {
    speechSynthesis.onvoiceschanged = () => {};
}