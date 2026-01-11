// document.addEventListener('DOMContentLoaded', () => {

//     const loginForm = document.getElementById('loginForm');
//     const loginBtn = document.getElementById('loginBtn');
//     const errorMessage = document.getElementById('errorMessage');

//     loginForm.addEventListener('submit', async (e) => {
//         e.preventDefault();

//         const email = document.getElementById('email').value.trim();
//         const password = document.getElementById('password').value;

//         showLoading(true);
//         hideError();

//         try {
//             const response = await fetch("/api/login/", {
//                 method: "POST",
//                 credentials: "include",
//                 headers: { "Content-Type": "application/json" },
//                 body: JSON.stringify({ email, password })
//             });

//             const result = await response.json();

//             if (!response.ok) {
//                 showError(result.error || "Login failed");
//                 showLoading(false);
//                 return;
//             }

//             // SUCCESS — go to TEAM PAGE
//             window.location.href = "/team/";

//         } catch (err) {
//             showError("Something went wrong. Try again.");
//             showLoading(false);
//         }
//     });

//     function showLoading(loading) {
//         loginBtn.disabled = loading;
//         loginBtn.querySelector('.btn-text').style.display = loading ? 'none' : 'block';
//         loginBtn.querySelector('.btn-loader').style.display = loading ? 'block' : 'none';
//     }

//     function showError(message) {
//         errorMessage.textContent = message;
//         errorMessage.style.display = 'block';
//     }

//     function hideError() {
//         errorMessage.style.display = 'none';
//     }
// });

function getCSRFToken() {
    const name = "csrftoken=";
    const cookies = document.cookie.split(";");

    for (let cookie of cookies) {
        cookie = cookie.trim();
        if (cookie.startsWith(name)) {
            return cookie.substring(name.length, cookie.length);
        }
    }

    return document.querySelector('meta[name="csrf-token"]')?.getAttribute("content");
}


document.addEventListener("DOMContentLoaded", () => {

    const loginForm = document.getElementById("loginForm");
    const loginBtn = document.getElementById("loginBtn");
    const errorMessage = document.getElementById("errorMessage");

    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        showLoading(true);
        hideError();

        try {
            const response = await fetch("/api/login/", {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                    "X-CSRFToken": getCSRFToken()
                },
                body: JSON.stringify({ email, password })
            });

            const result = await response.json();

            if (!response.ok) {
                showError(result.error || "Login failed");
                showLoading(false);
                return;
            }

            // SUCCESS — go to TEAM PAGE
            window.location.href = "/team/";

        } catch (err) {
            showError("Something went wrong. Try again.");
            showLoading(false);
        }
    });


    function showLoading(loading) {
        loginBtn.disabled = loading;
        loginBtn.querySelector(".btn-text").style.display = loading ? "none" : "block";
        loginBtn.querySelector(".btn-loader").style.display = loading ? "block" : "none";
    }

    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.style.display = "block";
    }

    function hideError() {
        errorMessage.style.display = "none";
    }
});
