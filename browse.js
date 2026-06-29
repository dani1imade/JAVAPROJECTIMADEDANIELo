fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer YOUR_API_KEY"
    },
    body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{role: "user", content: "Your question here"}]
    })
})
.then(res => res.json())
.then(data => console.log(data));