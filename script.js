
// ===================================
// TRUSTLENS - TEAM NEBULA
// ===================================

// 1. PAGE NAVIGATION

function showPage(pageId) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    document.getElementById(pageId).classList.add("active");

    if (pageId === "dashboard") {
        updateDashboard();
    }
}


// 2. SUSPICIOUS CONTENT CHECKER

let totalChecks = 0;

function checkContent() {
    const type = document.getElementById("contentType").value;
    const content = document.getElementById("contentInput").value.trim();
    const result = document.getElementById("checkerResult");

    if (!content) {
        alert("Please enter some content first!");
        return;
    }

    let warnings = [];

    if (type === "url") {
        let url;

        try {
            url = new URL(content);
        } catch {
            result.innerHTML = "<p class='warning'>Invalid URL format. Please enter a complete URL.</p>";
            return;
        }

        if (url.protocol !== "https:") {
            warnings.push("Website does not use HTTPS.");
        }

        if (url.hostname.includes("@")) {
            warnings.push("URL contains an unusual @ symbol.");
        }

        if (url.hostname.split(".").length > 4) {
            warnings.push("URL contains many subdomains.");
        }

        if (url.hostname.startsWith("xn--")) {
            warnings.push("Domain uses an internationalized encoding.");
        }

        if (url.hostname.includes("-")) {
            warnings.push("Domain contains hyphens. Verify the domain carefully.");
        }

        const suspiciousWords = [
            "login", "verify", "secure", "account",
            "bank", "update", "free", "prize"
        ];

        if (suspiciousWords.some(word =>
            url.href.toLowerCase().includes(word))) {
            warnings.push("Contains words commonly used in deceptive links.");
        }

    } else {
        const lower = content.toLowerCase();

        const phrases = [
            "urgent",
            "immediately",
            "verify your account",
            "click here",
            "account blocked",
            "won a prize",
            "share otp",
            "send otp",
            "claim reward",
            "limited time"
        ];

        phrases.forEach(phrase => {
            if (lower.includes(phrase)) {
                warnings.push("Urgency or sensitive-information phrase: " + phrase);
            }
        });

        if (/\b\d{10,}\b/.test(content)) {
            warnings.push("Contains a long number. Verify whether it is being used to request sensitive information.");
        }
    }

    totalChecks++;

    const level = warnings.length >= 3
        ? "High"
        : warnings.length >= 1
        ? "Moderate"
        : "No matching warning signs";

    const color = warnings.length >= 3
        ? "#f87171"
        : warnings.length >= 1
        ? "#fbbf24"
        : "#4ade80";

    result.innerHTML = `
        <div class="result">
            <h2 style="color:${color}">
                ${level}
            </h2>

            <h3>Analysis results</h3>

            ${warnings.length > 0
                ? "<ul>" + warnings.map(w =>
                    `<li>${w}</li>`).join("") + "</ul>"
                : "<p>No warning signs matched our current rules.</p>"
            }

            <p style="margin-top:15px">
                Recommendation: Verify the sender and website independently.
                Never share your OTP, password or banking PIN.
            </p>

            <small>
                This is a basic rule-based educational check,
                not a definitive security assessment.
            </small>
        </div>
    `;

    localStorage.setItem("totalChecks", totalChecks);
}


// 3. FRAUD REPORTING

let reports = JSON.parse(localStorage.getItem("reports") || "[]");

document.getElementById("reportForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const category = document.getElementById("category").value;
    const description = document.getElementById("description").value;
    const evidence = document.getElementById("evidence").files[0];

    const report = {
        id: "TL-" + Date.now().toString().slice(-6),
        category: category,
        description: description,
        evidenceName: evidence ? evidence.name : "Not provided",
        status: "Submitted"
    };

    reports.push(report);

    localStorage.setItem("reports", JSON.stringify(reports));

    document.getElementById("reportMessage").innerHTML =
        "✅ Report submitted successfully! Reference: " + report.id;

    this.reset();
    updateDashboard();
});


// 4. DASHBOARD

function updateDashboard() {
    reports = JSON.parse(localStorage.getItem("reports") || "[]");

    document.getElementById("reportCount").textContent = reports.length;

    document.getElementById("checkCount").textContent =
        localStorage.getItem("totalChecks") || 0;

    document.getElementById("quizScore").textContent =
        localStorage.getItem("quizScore") || 0;

    const list = document.getElementById("reportList");

    if (reports.length === 0) {
        list.textContent = "No reports submitted yet.";
        return;
    }

    list.innerHTML = reports.map(report => `
        <div class="result">
            <h3>${report.id}</h3>
            <p>Category: ${report.category}</p>
            <p>Status: ${report.status}</p>
            <p>${report.description.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</p>
            <small>Evidence: ${report.evidenceName.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</small>
        </div>
    `).join("");
}


// 5. CYBERSECURITY QUIZ

const questions = [
    {
        question: "What should you do if you receive a suspicious banking link?",
        options: [
            "Click immediately",
            "Share with friends",
            "Verify the official website independently",
            "Enter your OTP"
        ],
        answer: 2,
        explanation: "Always independently verify banking links."
    },
    {
        question: "Should you share your OTP with anyone?",
        options: [
            "Yes",
            "Only with bank callers",
            "Only with friends",
            "Never"
        ],
        answer: 3,
        explanation: "Never share your OTP with anyone."
    },
    {
        question: "Which password is generally stronger?",
        options: [
            "123456",
            "password123",
            "Rohan@2026!Secure",
            "abcdef"
        ],
        answer: 2,
        explanation: "Long, unique passwords with varied characters are stronger."
    },
    {
        question: "What is phishing?",
        options: [
            "A type of computer",
            "A deceptive attempt to steal information",
            "A programming language",
            "A database"
        ],
        answer: 1,
        explanation: "Phishing tricks people into revealing sensitive information."
    }
];

let questionIndex = 0;
let score = 0;
let answered = false;

function nextQuestion() {
    const q = questions[questionIndex];

    if (!answered) {
        document.getElementById("quizResult").textContent =
            "Please answer the current question first.";
        return;
    }

    questionIndex++;

    if (questionIndex >= questions.length) {
        localStorage.setItem("quizScore", score);

        document.getElementById("quizQuestion").textContent =
            "Quiz completed! Your score: " + score + "/" + questions.length;

        document.getElementById("quizOptions").innerHTML = "";

        document.getElementById("quizResult").textContent =
            "Great work! You completed the cybersecurity quiz.";

        document.getElementById("quizResult").innerHTML +=
            ' <button onclick="restartQuiz()">Try Again</button>';

        updateDashboard();
        return;
    }

    loadQuestion();
}

function loadQuestion() {
    answered = false;

    const q = questions[questionIndex];

    document.getElementById("quizQuestion").textContent =
        (questionIndex + 1) + ". " + q.question;

    document.getElementById("quizResult").textContent = "";

    const options = document.getElementById("quizOptions");

    options.innerHTML = "";

    q.options.forEach((option, index) => {
        const button = document.createElement("button");

        button.textContent = option;
        button.style.display = "block";
        button.style.margin = "10px 0";
        button.style.width = "100%";

        button.onclick = () => checkAnswer(index);

        options.appendChild(button);
    });
}

function checkAnswer(selected) {
    if (answered) return;

    answered = true;

    const q = questions[questionIndex];

    const correct = selected === q.answer;

    if (correct) {
        score++;
    }

    document.getElementById("quizResult").textContent =
        (correct ? "Correct! " : "Incorrect. ") + q.explanation;
}

function restartQuiz() {
    questionIndex = 0;
    score = 0;
    answered = false;
    loadQuestion();
}

loadQuestion();
updateDashboard();
