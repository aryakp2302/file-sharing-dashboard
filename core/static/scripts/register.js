// document.addEventListener('DOMContentLoaded', () => {
//     const registerForm = document.getElementById('registerForm');
//     const registerBtn = document.getElementById('registerBtn');
//     const errorMessage = document.getElementById('errorMessage');
//     const successMessage = document.getElementById('successMessage');
//     registerForm.addEventListener('submit', async (e) => {
//         e.preventDefault();
//         const fullName = document.getElementById('fullName').value.trim();
//         const email = document.getElementById('email').value.trim();
//         const password = document.getElementById('password').value;
//         const confirmPassword = document.getElementById('confirmPassword').value;
//         if (password !== confirmPassword) {
//             showError('Passwords do not match');
//             return;
//         }
//         if (password.length < 6) {
//             showError('Password must be at least 6 characters long');
//             return;
//         }
//         showLoading(true);
//         hideMessages();
//         try {
//                 const response = await fetch("/api/register/", {
//                 method: "POST",
//                 credentials: "include",
//                 headers: { "Content-Type": "application/json" },
//                 body: JSON.stringify({
//                     fullName,
//                     email,
//                     password
//                 })
//             });

//             const result = await response.json();

//             if (!response.ok) {
//                 showError(result.error || "Registration failed");
//                 showLoading(false);
//                 return;
//             }

//             showSuccess("Account created successfully! Redirecting...");

//             setTimeout(() => {
//                 window.location.href = "/dashboard/";
//             }, 1500);

//             if (error) {
//                 showError(error.message);
//                 showLoading(false);
//                 return;
//             }
//             if (data.user) {
//                 showSuccess('Account created successfully! Redirecting to login...');
//                 setTimeout(() => {
//                     window.location.href = 'login.html';
//                 }, 2000);
//             }
//         } catch (error) {
//             showError('An unexpected error occurred. Please try again.');
//             showLoading(false);
//         }
//     });
//     function showLoading(loading) {
//         registerBtn.disabled = loading;
//         const btnText = registerBtn.querySelector('.btn-text');
//         const btnLoader = registerBtn.querySelector('.btn-loader');
//         if (loading) {
//             btnText.style.display = 'none';
//             btnLoader.style.display = 'block';
//         } else {
//             btnText.style.display = 'block';
//             btnLoader.style.display = 'none';
//         }
//     }
//     function showError(message) {
//         errorMessage.textContent = message;
//         errorMessage.style.display = 'block';
//         successMessage.style.display = 'none';
//     }
//     function showSuccess(message) {
//         successMessage.textContent = message;
//         successMessage.style.display = 'block';
//         errorMessage.style.display = 'none';
//     }
//     function hideMessages() {
//         errorMessage.style.display = 'none';
//         successMessage.style.display = 'none';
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

    const registerForm = document.getElementById("registerForm");
    const registerBtn = document.getElementById("registerBtn");
    const errorMessage = document.getElementById("errorMessage");
    const successMessage = document.getElementById("successMessage");

    registerForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const fullName = document.getElementById("fullName").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        if (password !== confirmPassword) {
            showError("Passwords do not match");
            return;
        }

        if (password.length < 6) {
            showError("Password must be at least 6 characters long");
            return;
        }

        showLoading(true);
        hideMessages();

        try {
            const response = await fetch("/api/register/", {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                    "X-CSRFToken": getCSRFToken()
                },
                body: JSON.stringify({
                    fullName,
                    email,
                    password
                })
            });

            const result = await response.json();

            if (!response.ok) {
                showError(result.error || "Registration failed");
                showLoading(false);
                return;
            }

            showSuccess("Account created successfully! Redirecting...");

            setTimeout(() => {
                window.location.href = "/team/";
            }, 1500);

        } catch (error) {
            showError("An unexpected error occurred. Please try again.");
            showLoading(false);
        }
    });


    function showLoading(loading) {
        registerBtn.disabled = loading;

        const btnText = registerBtn.querySelector(".btn-text");
        const btnLoader = registerBtn.querySelector(".btn-loader");

        btnText.style.display = loading ? "none" : "block";
        btnLoader.style.display = loading ? "block" : "none";
    }

    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.style.display = "block";
        successMessage.style.display = "none";
    }

    function showSuccess(message) {
        successMessage.textContent = message;
        successMessage.style.display = "block";
        errorMessage.style.display = "none";
    }

    function hideMessages() {
        errorMessage.style.display = "none";
        successMessage.style.display = "none";
    }
});
