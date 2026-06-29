/* ==========================================================================
   SELF-CONTAINED INTERACTIVE AI VOICE COMPANION (AUTOMATIC HANDS-FREE LOOP)
   ========================================================================== */

// ⚠️ PASTE YOUR GEMINI API KEY FROM GOOGLE AI STUDIO HERE:
const GEMINI_API_KEY = "GEMINI_API_KEY";

document.addEventListener("DOMContentLoaded", () => {
    // 1. DYNAMIC PANEL AND STYLING INJECTION
    const style = document.createElement("style");
    style.innerHTML = `
        .ai-voice-panel {
            position: fixed;
            top: 20px;
            left: 20px;
            z-index: 10000;
            background: #1e293b;
            border: 1px solid #475569;
            border-radius: 12px;
            padding: 14px;
            width: 220px;
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
            font-family: 'Segoe UI', system-ui, sans-serif;
            display: flex;
            justify-content: space-between;
            align-items: center;
            color: #f8fafc;
        }
        .ai-title {
            font-size: 13px;
            font-weight: 600;
        }
        .ai-toggle-btn {
            padding: 6px 12px;
            font-size: 12px;
            font-weight: bold;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            color: #ffffff;
            transition: all 0.2s ease;
            min-width: 80px;
            background-color: #64748b;
        }
        .ai-toggle-btn.active { 
            background-color: #10b981; 
            box-shadow: 0 0 8px rgba(16, 185, 129, 0.4); 
        }
    `;
    document.head.appendChild(style);

    const panel = document.createElement("div");
    panel.className = "ai-voice-panel";
    panel.innerHTML = `
        <span class="ai-title">🤖 Daniel Voice</span>
        <button id="aiMicToggle" class="ai-toggle-btn">OFF</button>
    `;
    document.body.appendChild(panel);

    let isAiMicActive = false;
    let recognition = null;
    let conversationHistory = []; 
    const aiMicToggle = document.getElementById("aiMicToggle");

    // 2. DIRECT CLIENT-SIDE GEMINI API CALLER
    async function fetchGeminiReply(userInput) {
        if (!GEMINI_API_KEY || GEMINI_API_KEY.trim() === "" || GEMINI_API_KEY.includes("YOUR_GEMINI_API_KEY")) {
            return "Please open talk.js and paste your Gemini API Key at the top of the file.";
        }

        if (conversationHistory.length > 12) conversationHistory.shift();
        conversationHistory.push({ role: "user", parts: [{ text: userInput }] });

        try {
            const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=${GEMINI_API_KEY.trim()}`;
            
            const response = await fetch(endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contents: conversationHistory,
                    systemInstruction: {
                        parts: [{ text: "You are a friendly, concise voice assistant having a real-time vocal conversation. Keep responses under 2 short sentences. Avoid list formats or markdown symbols." }]
                    }
                })
            });

            const data = await response.json();
            
            if (data.error) {
                console.error("Gemini API Error details:", data.error);
                return `Gemini API Error: ${data.error.message}`;
            }

            const aiText = data.candidates[0].content.parts[0].text;
            conversationHistory.push({ role: "model", parts: [{ text: aiText }] });
            return aiText;

        } catch (error) {
            console.error("Gemini Error:", error);
            return "Sorry, I had trouble processing that with Gemini.";
        }
    }

    // 3. INITIALIZE SPEECH RECOGNITION (CONVERSATIONAL CADENCE MODE)
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
        recognition = new SpeechRecognition();
        // Set to false so it automatically finishes and submits the sentence when you pause talking
        recognition.continuous = false; 
        recognition.lang = 'en-US';
        recognition.interimResults = false;

        // Triggers automatically the moment you stop speaking
        recognition.onresult = async (event) => {
            const spokenText = event.results[0][0].transcript.trim();
            if (!spokenText) return;

            console.log("Finished sentence detected:", spokenText);
            aiMicToggle.innerText = "Thinking...";

            const aiReply = await fetchGeminiReply(spokenText);
            
            // Speak response aloud, then restart microphone listening loop instantly on completion
            speakText(aiReply, () => {
                if (isAiMicActive) {
                    aiMicToggle.innerText = "Listening...";
                    try { recognition.start(); } catch(e) {}
                }
            });
        };

        // Safety net to restart mic if it stops without giving a result
        recognition.onend = () => {
            if (isAiMicActive && !window.speechSynthesis.speaking) {
                try { recognition.start(); } catch(e) {}
            }
        };
    }

    // 4. MAIN POWER SWITCH CONTROL
    aiMicToggle.addEventListener("click", () => {
        if (!SpeechRecognition) {
            alert("Your browser doesn't support live voice captures. Please try Google Chrome!");
            return;
        }

        isAiMicActive = !isAiMicActive;

        if (isAiMicActive) {
            window.speechSynthesis.cancel();
            aiMicToggle.classList.add("active");
            aiMicToggle.innerText = "Listening...";
            
            speakText("Welcome! I'm here to help you, Daniel Portal active .", () => {
                if (isAiMicActive) {
                    try { recognition.start(); } catch(e) {}
                }
            });
        } else {
            aiMicToggle.classList.remove("active");
            aiMicToggle.innerText = "OFF";
            try { recognition.stop(); } catch(e) {}
            window.speechSynthesis.cancel();
        }
    });

    // 5. SPEAKER ENGINE
    function speakText(text, callback) {
        window.speechSynthesis.cancel(); 

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.0;
        utterance.pitch = 1.1; 

        if (callback) {
            utterance.onend = callback;
        }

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
    }

    document.addEventListener("mouseleave", () => {
        window.speechSynthesis.cancel();
    });
});

if (typeof speechSynthesis !== 'undefined' && speechSynthesis.onvoiceschanged !== undefined) {
    speechSynthesis.onvoiceschanged = () => {};
}