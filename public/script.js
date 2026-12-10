const chatBox = document.getElementById("chatBox");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");
const clearBtn = document.getElementById("clearBtn");

let conversation = [];

async function sendMessage() {

    const question = userInput.value.trim();

    if (!question) {
        alert("Please enter your question.");
        return;
    }

    addMessage(question, "user");

    userInput.value = "";

    sendBtn.disabled = true;

    const loading = addMessage("Thinking...", "bot");

    conversation.push({
        role: "user",
        parts: [{ text: question }]
    });

    try {

        const response = await fetch("/api/chat", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                conversation: conversation
            })

        });

        const data = await response.json();

        loading.remove();

        if (!response.ok) {
            throw new Error(data.error || "Something went wrong");
        }

        const answer = data.answer;

        conversation.push({
            role: "model",
            parts: [{ text: answer }]
        });

        addMessage(answer, "bot");

    }

    catch (error) {

        loading.remove();

        conversation.pop();

        addMessage("Error: " + error.message, "bot");

    }

    finally {

        sendBtn.disabled = false;

    }

}


function addMessage(text, type) {

    const message = document.createElement("div");

    message.className = "message " + type;

    message.textContent = text;

    chatBox.appendChild(message);

    chatBox.scrollTop = chatBox.scrollHeight;

    return message;

}


function askQuestion(question) {

    userInput.value = question;

    sendMessage();

}


sendBtn.addEventListener("click", sendMessage);


userInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter" && !event.shiftKey) {

        event.preventDefault();

        sendMessage();

    }

});


clearBtn.addEventListener("click", function() {

    conversation = [];

    chatBox.innerHTML = "";

    addMessage(
        "Hello! I am your AI Study Buddy. Ask me anything!",
        "bot"
    );

});