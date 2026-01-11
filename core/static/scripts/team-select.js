// // // // let currentTeam = null;
// // // // let currentUser = null;
// // // // let currentFolderId = null;
// // // // let currentViewType = "grid";

// // // // let files = [];
// // // // let folders = [];

// // // // document.addEventListener("DOMContentLoaded", async () => {

// // // //     // -------- GET USER --------
// // // //     const meRes = await fetch("/api/me/", { credentials: "include" });

// // // //     if (!meRes.ok) {
// // // //         window.location.href = "/login/";
// // // //         return;
// // // //     }

// // // //     currentUser = await meRes.json();


// // // //     // -------- GET CURRENT TEAM --------
// // // //     const teamRes = await fetch("/api/current-team/", { credentials: "include" });

// // // //     // if no team selected → go select team
// // // //     if (teamRes.status === 403) {
// // // //         window.location.href = "/team/";
// // // //         return;
// // // //     }

// // // //     if (!teamRes.ok) {
// // // //         alert("Unable to load team");
// // // //         return;
// // // //     }

// // // //     currentTeam = await teamRes.json();


// // // //     // -------- INIT UI --------
// // // //     initUI();
// // // //     setupListeners();
// // // //     loadContent();
// // // // });


// // // // // ================= UI INIT =================
// // // // function initUI() {
// // // //     // TEAM
// // // //     document.getElementById("teamName").textContent = currentTeam.name;

// // // //     // USER
// // // //     document.getElementById("userName").textContent =
// // // //         currentUser.name || currentUser.email;

// // // //     document.getElementById("userRole").textContent = currentTeam.role;

// // // //     // Avatar initials
// // // //     const initials = (currentUser.name || currentUser.email || "U")
// // // //         .split(" ")
// // // //         .map(w => w[0])
// // // //         .join("")
// // // //         .toUpperCase()
// // // //         .slice(0, 2);

// // // //     document.getElementById("userAvatar").textContent = initials;


// // // //     // Viewer cannot upload / create folder
// // // //     if (currentTeam.role === "viewer") {
// // // //         document.getElementById("uploadBtn").style.display = "none";
// // // //         document.getElementById("newFolderBtn").style.display = "none";
// // // //     }
// // // // }



// // // // // ================= LOAD FILES =================
// // // // async function loadContent() {

// // // //     document.getElementById("filesContainer").innerHTML =
// // // //         `<div class="loading-state">
// // // //             <div class="spinner-large"></div>
// // // //             <p>Loading...</p>
// // // //         </div>`;

// // // //     const res = await fetch(`/api/files/?team=${currentTeam.id}&folder=${currentFolderId || ""}`, {
// // // //         credentials: "include"
// // // //     });

// // // //     if (!res.ok) {
// // // //         document.getElementById("filesContainer").innerHTML =
// // // //             `<p style="padding:20px;">Failed to load files</p>`;
// // // //         return;
// // // //     }

// // // //     const data = await res.json();

// // // //     folders = data.folders || [];
// // // //     files = data.files || [];

// // // //     renderContent();
// // // // }



// // // // // ================= RENDER =================
// // // // function renderContent() {

// // // //     const container = document.getElementById("filesContainer");

// // // //     if (!folders.length && !files.length) {
// // // //         container.innerHTML = `
// // // //         <div class="empty-state">
// // // //             <h3>No files yet</h3>
// // // //             <p>Upload files or create folders to begin</p>
// // // //         </div>`;
// // // //         return;
// // // //     }

// // // //     if (currentViewType === "grid") renderGrid();
// // // //     else renderList();
// // // // }



// // // // function renderGrid() {

// // // //     const container = document.getElementById("filesContainer");
// // // //     container.innerHTML = `<div class="files-grid"></div>`;
// // // //     const grid = container.querySelector(".files-grid");

// // // //     folders.forEach(f => {
// // // //         const el = document.createElement("div");
// // // //         el.className = "folder-item";
// // // //         el.innerHTML = `
// // // //             <div class="folder-icon"></div>
// // // //             <div>${f.name}</div>`;
// // // //         el.onclick = () => openFolder(f.id, f.name);
// // // //         grid.appendChild(el);
// // // //     });

// // // //     files.forEach(f => {
// // // //         const el = document.createElement("div");
// // // //         el.className = "file-item";
// // // //         el.innerHTML = `
// // // //             <div class="file-icon"></div>
// // // //             <div>${f.name}</div>`;
// // // //         grid.appendChild(el);
// // // //     });
// // // // }



// // // // function renderList() {
// // // //     // (optional to implement later)
// // // // }



// // // // // ================= EVENT LISTENERS =================
// // // // function setupListeners() {

// // // //     // LOGOUT
// // // //     document.getElementById("logoutBtn").onclick = async () => {
// // // //         await fetch("/logout/", { credentials: "include" });
// // // //         window.location.href = "/login/";
// // // //     };

// // // //     // CHANGE TEAM
// // // //     document.getElementById("changeTeamBtn").onclick = () => {
// // // //         window.location.href = "/team/";
// // // //     };

// // // //     // VIEW SWITCH
// // // //     document.querySelectorAll(".view-btn").forEach(btn => {
// // // //         btn.onclick = () => {
// // // //             document.querySelectorAll(".view-btn").forEach(b => b.classList.remove("active"));
// // // //             btn.classList.add("active");
// // // //             currentViewType = btn.dataset.view;
// // // //             renderContent();
// // // //         };
// // // //     });


// // // //     // ===== Upload / New Folder only for non-viewers =====
// // // //     if (currentTeam.role !== "viewer") {

// // // //         document.getElementById("uploadBtn").onclick = () =>
// // // //             document.getElementById("fileInput").click();

// // // //         document.getElementById("fileInput").onchange = uploadSelectedFiles;

// // // //         document.getElementById("newFolderBtn").onclick = createFolder;
// // // //     }
// // // // }



// // // // // ================= UPLOAD =================
// // // // async function uploadSelectedFiles(e) {

// // // //     const selected = Array.from(e.target.files);

// // // //     for (const file of selected) {

// // // //         const form = new FormData();
// // // //         form.append("file", file);
// // // //         form.append("team_id", currentTeam.id);
// // // //         form.append("folder_id", currentFolderId || "");

// // // //         await fetch("/api/upload/", {
// // // //             method: "POST",
// // // //             body: form,
// // // //             credentials: "include"
// // // //         });
// // // //     }

// // // //     e.target.value = "";
// // // //     loadContent();
// // // // }



// // // // // ================= CREATE FOLDER =================
// // // // async function createFolder() {

// // // //     const name = prompt("Folder name?");
// // // //     if (!name) return;

// // // //     await fetch("/api/create-folder/", {
// // // //         method: "POST",
// // // //         credentials: "include",
// // // //         headers: { "Content-Type": "application/json" },
// // // //         body: JSON.stringify({
// // // //             name,
// // // //             team_id: currentTeam.id,
// // // //             parent: currentFolderId
// // // //         })
// // // //     });

// // // //     loadContent();
// // // // }



// // // // // ================= OPEN FOLDER =================
// // // // function openFolder(id, name) {
// // // //     currentFolderId = id;
// // // //     document.getElementById("currentFolder").textContent = name;
// // // //     loadContent();
// // // // }
// // // let currentTeam = null;
// // // let currentUser = null;
// // // let currentFolderId = null;
// // // let currentViewType = "grid";

// // // let files = [];
// // // let folders = [];

// // // document.addEventListener("DOMContentLoaded", async () => {

// // //     // -------- GET USER --------
// // //     const meRes = await fetch("/api/me/", { credentials: "include" });

// // //     if (!meRes.ok) {
// // //         window.location.href = "/login/";
// // //         return;
// // //     }

// // //     currentUser = await meRes.json();


// // //     // -------- GET CURRENT TEAM --------
// // //     const teamRes = await fetch("/api/current-team/", { credentials: "include" });

// // //     // no team = redirect to selection
// // //     if (teamRes.status === 403) {
// // //         window.location.href = "/team/";
// // //         return;
// // //     }

// // //     if (!teamRes.ok) {
// // //         alert("Unable to load team");
// // //         return;
// // //     }

// // //     currentTeam = await teamRes.json();


// // //     // -------- INIT --------
// // //     initUI();
// // //     setupListeners();
// // //     loadContent();
// // // });


// // // // ================= UI INIT =================
// // // function initUI() {

// // //     document.getElementById("teamName").textContent = currentTeam.name;

// // //     document.getElementById("userName").textContent =
// // //         currentUser.name || currentUser.email;

// // //     document.getElementById("userRole").textContent = currentTeam.role;

// // //     const initials = (currentUser.name || currentUser.email || "U")
// // //         .split(" ")[0][0]
// // //         .toUpperCase();

// // //     document.getElementById("userAvatar").textContent = initials;

// // //     if (currentTeam.role === "viewer") {
// // //         document.getElementById("uploadBtn").style.display = "none";
// // //         document.getElementById("newFolderBtn").style.display = "none";
// // //     }
// // // }



// // // // ================= LOAD FILES =================
// // // async function loadContent() {

// // //     const box = document.getElementById("filesContainer");

// // //     box.innerHTML = `
// // //         <div class="loading-state">
// // //             <div class="spinner-large"></div>
// // //             <p>Loading...</p>
// // //         </div>`;

// // //     const res = await fetch(
// // //         `/api/files/?team=${currentTeam.id}&folder=${currentFolderId || ""}`,
// // //         { credentials: "include" }
// // //     );

// // //     if (!res.ok) {
// // //         box.innerHTML = `<p style="padding:20px;">Failed to load files</p>`;
// // //         return;
// // //     }

// // //     const data = await res.json();

// // //     folders = data.folders || [];
// // //     files = data.files || [];

// // //     renderContent();
// // // }



// // // // ================= RENDER =================
// // // function renderContent() {

// // //     const container = document.getElementById("filesContainer");

// // //     if (!folders.length && !files.length) {
// // //         container.innerHTML = `
// // //         <div class="empty-state">
// // //             <h3>No files yet</h3>
// // //             <p>Upload files or create folders to begin</p>
// // //         </div>`;
// // //         return;
// // //     }

// // //     if (currentViewType === "grid") renderGrid();
// // //     else renderList();
// // // }



// // // function renderGrid() {

// // //     const container = document.getElementById("filesContainer");
// // //     container.innerHTML = `<div class="files-grid"></div>`;
// // //     const grid = container.querySelector(".files-grid");

// // //     folders.forEach(f => {
// // //         const el = document.createElement("div");
// // //         el.className = "folder-item";
// // //         el.innerHTML = `
// // //             <div class="folder-icon"></div>
// // //             <div>${f.name}</div>`;
// // //         el.onclick = () => openFolder(f.id, f.name);
// // //         grid.appendChild(el);
// // //     });

// // //     files.forEach(f => {
// // //         const el = document.createElement("div");
// // //         el.className = "file-item";
// // //         el.innerHTML = `
// // //             <div class="file-icon"></div>
// // //             <div>${f.name}</div>`;
// // //         grid.appendChild(el);
// // //     });
// // // }



// // // function renderList() {
// // //     // (optional later)
// // // }



// // // // ================= EVENT LISTENERS =================
// // // function setupListeners() {

// // //     document.getElementById("logoutBtn").onclick = async () => {
// // //         await fetch("/logout/", { credentials: "include" });
// // //         window.location.href = "/login/";
// // //     };

// // //     document.getElementById("changeTeamBtn").onclick = () =>
// // //         window.location.href = "/team/";


// // //     document.querySelectorAll(".view-btn").forEach(btn => {
// // //         btn.onclick = () => {
// // //             document.querySelectorAll(".view-btn").forEach(b => b.classList.remove("active"));
// // //             btn.classList.add("active");
// // //             currentViewType = btn.dataset.view;
// // //             renderContent();
// // //         };
// // //     });


// // //     if (currentTeam.role !== "viewer") {

// // //         document.getElementById("uploadBtn").onclick =
// // //             () => document.getElementById("fileInput").click();

// // //         document.getElementById("fileInput").onchange =
// // //             uploadSelectedFiles;

// // //         document.getElementById("newFolderBtn").onclick =
// // //             createFolder;
// // //     }
// // // }



// // // // ================= UPLOAD =================
// // // async function uploadSelectedFiles(e) {

// // //     const selected = Array.from(e.target.files);

// // //     for (const f of selected) {

// // //         const fd = new FormData();
// // //         fd.append("file", f);
// // //         fd.append("team_id", currentTeam.id);
// // //         fd.append("folder_id", currentFolderId || "");

// // //         await fetch("/api/upload/", {
// // //             method: "POST",
// // //             body: fd,
// // //             credentials: "include"
// // //         });
// // //     }

// // //     e.target.value = "";
// // //     loadContent();
// // // }



// // // // ================= CREATE FOLDER =================
// // // async function createFolder() {

// // //     const name = prompt("Folder name?");
// // //     if (!name) return;

// // //     await fetch("/api/create-folder/", {
// // //         method: "POST",
// // //         headers: {
// // //             "Content-Type": "application/json",
// // //             "X-CSRFToken": getCookie("csrftoken")
// // //         },
// // //         credentials: "include",
// // //         body: JSON.stringify({
// // //             name,
// // //             team_id: currentTeam.id,
// // //             parent: currentFolderId
// // //         })
// // //     });

// // //     loadContent();
// // // }



// // // // ================= OPEN FOLDER =================
// // // function openFolder(id, name) {
// // //     currentFolderId = id;
// // //     document.getElementById("currentFolder").textContent = name;
// // //     loadContent();
// // // }



// // // // ================= CSRF =================
// // // function getCookie(name) {
// // //     let value = null;
// // //     if (document.cookie) {
// // //         document.cookie.split(";").forEach(c => {
// // //             c = c.trim();
// // //             if (c.startsWith(name + "="))
// // //                 value = decodeURIComponent(c.split("=")[1]);
// // //         });
// // //     }
// // //     return value;
// // // }

// // document.addEventListener("DOMContentLoaded", async () => {

// //     const userName = document.getElementById("userName");
// //     const teamsContainer = document.getElementById("teamsContainer");
// //     const logoutBtn = document.getElementById("logoutBtn");

// //     // ---------- LOAD USER ----------
// //     const meRes = await fetch("/api/me/", { credentials: "include" });

// //     if (!meRes.ok) {
// //         window.location.href = "/login/";
// //         return;
// //     }

// //     const user = await meRes.json();
// //     userName.textContent = user.name || user.email;


// //     // ---------- LOAD USER TEAMS ----------
// //     const teamRes = await fetch("/api/my-teams/", { credentials: "include" });

// //     if (!teamRes.ok) {
// //         teamsContainer.innerHTML = `<p style="padding:30px;">Unable to load teams</p>`;
// //         return;
// //     }

// //     const data = await teamRes.json();
// //     const teams = data.teams || [];


// //     // ---------- NO TEAMS ----------
// //     if (teams.length === 0) {
// //         teamsContainer.innerHTML = `
// //             <div style="grid-column:1/-1;text-align:center;padding:60px;">
// //                 <p>You are not part of any team yet.</p>
// //             </div>`;
// //         return;
// //     }

// //     // ---------- RENDER TEAMS ----------
// //     teamsContainer.innerHTML = "";

// //     teams.forEach(team => {

// //         const card = document.createElement("div");
// //         card.className = "team-card";

// //         card.innerHTML = `
// //             <div class="team-icon">${team.name[0].toUpperCase()}</div>
// //             <h3>${team.name}</h3>
// //             <p>${team.role}</p>
// //         `;

// //         card.onclick = () => selectTeam(team.id);

// //         teamsContainer.appendChild(card);
// //     });


// //     // ---------- LOGOUT ----------
// //     logoutBtn.onclick = async () => {
// //         await fetch("/logout/", { credentials: "include" });
// //         window.location.href = "/login/";
// //     };

// // });


// // // ============== SELECT TEAM ==============
// // async function selectTeam(team_id) {

// //     await fetch("/api/select-team/", {
// //         method: "POST",
// //         credentials: "include",
// //         headers: { "Content-Type": "application/json" },
// //         body: JSON.stringify({ team_id })
// //     });

// //     window.location.href = "/dashboard/";
// // }
// document.addEventListener("DOMContentLoaded", async () => {

//     const userName = document.getElementById("userName");
//     const teamsContainer = document.getElementById("teamsContainer");
//     const logoutBtn = document.getElementById("logoutBtn");
//     const createBtn = document.getElementById("createTeamBtn");

//     const modal = document.getElementById("createTeamModal");
//     const cancelCreate = document.getElementById("cancelCreate");
//     const createForm = document.getElementById("createTeamForm");


// // OPEN MODAL
// createBtn.onclick = () => {
//     modal.classList.remove("hidden");
// };

// // CLOSE MODAL
// cancelCreate.onclick = () => {
//     modal.classList.add("hidden");
// };

// // CREATE TEAM
// createForm.onsubmit = async (e) => {
//     e.preventDefault();

//     const name = document.getElementById("teamName").value.trim();
//     const description = document.getElementById("teamDescription").value.trim();

//     if (!name) return alert("Team name is required");

//     await fetch("/api/create-team/", {
//         method: "POST",
//         credentials: "include",
//         headers: { "Content-Type":"application/json" },
//         body: JSON.stringify({
//             name,
//             description
//         })
//     });

//     modal.classList.add("hidden");
//     location.reload();
// };
//     // ---------- LOAD USER ----------
//     const meRes = await fetch("/api/me/", { credentials: "include" });

//     if (!meRes.ok) {
//         window.location.href = "/login/";
//         return;
//     }

//     const user = await meRes.json();
//     userName.textContent = user.name || user.email;


//     // ---------- LOAD USER TEAMS ----------
//     const teamRes = await fetch("/api/my-teams/", { credentials: "include" });

//     const data = await teamRes.json();
//     const teams = data.teams || [];


//     // ---------- NO TEAMS ----------
//     if (teams.length === 0) {
//         teamsContainer.innerHTML = `
//             <div style="grid-column:1/-1;text-align:center;padding:60px;">
//                 <p>You are not part of any team yet.</p>
//                 <p><strong>Create one to get started!</strong></p>
//             </div>`;
//     } else {

//         // ---------- RENDER TEAMS ----------
//         teamsContainer.innerHTML = "";

//         teams.forEach(team => {

//             const card = document.createElement("div");
//             card.className = "team-card";

//             card.innerHTML = `
//                 <div class="team-icon">${team.name[0].toUpperCase()}</div>
//                 <h3>${team.name}</h3>
//                 <p>${team.role}</p>
//             `;

//             card.onclick = () => selectTeam(team.id);

//             teamsContainer.appendChild(card);
//         });
//     }


//     // ---------- LOGOUT ----------
//     logoutBtn.onclick = async () => {
//         await fetch("/logout/", { credentials: "include" });
//         window.location.href = "/login/";
//     };


//     // ---------- OPEN MODAL ----------
//     createBtn.onclick = () => {
//         modal.classList.remove("hidden");
//     };


//     // ---------- CLOSE MODAL ----------
//     cancelCreate.onclick = () => {
//         modal.classList.add("hidden");
//     };


//     // ---------- CREATE TEAM ----------
//     createForm.onsubmit = async (e) => {
//         e.preventDefault();

//         const name = document.getElementById("teamName").value.trim();
//         const description = document.getElementById("teamDescription").value.trim();

//         if (!name) return alert("Team name is required");

//         await fetch("/api/create-team/", {
//             method: "POST",
//             credentials: "include",
//             headers: { "Content-Type":"application/json" },
//             body: JSON.stringify({
//                 name,
//                 description
//             })
//         });

//         modal.classList.add("hidden");

//         // reload to show new team
//         location.reload();
//     };

// });


// // ============== SELECT TEAM ==============
// async function selectTeam(team_id) {

//     await fetch("/api/select-team/", {
//         method: "POST",
//         credentials: "include",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ team_id })
//     });

//     window.location.href = "/dashboard/";
// }
function getCSRFToken() {
    const name = "csrftoken=";
    return document.cookie
        .split(";")
        .map(c => c.trim())
        .find(c => c.startsWith(name))
        ?.substring(name.length);
}


document.addEventListener("DOMContentLoaded", async () => {

    const userName = document.getElementById("userName");
    const teamsContainer = document.getElementById("teamsContainer");
    const logoutBtn = document.getElementById("logoutBtn");
    const createBtn = document.getElementById("createTeamBtn");

    const modal = document.getElementById("createTeamModal");
    const cancelCreate = document.getElementById("cancelCreate");
    const createForm = document.getElementById("createTeamForm");


    // ========= CSRF TOKEN =========
    function getCSRFToken() {
        const name = "csrftoken=";
        const cookies = document.cookie.split(";");

        for (let cookie of cookies) {
            cookie = cookie.trim();
            if (cookie.startsWith(name)) {
                return cookie.substring(name.length);
            }
        }

        return document
            .querySelector('meta[name="csrf-token"]')
            ?.getAttribute("content");
    }


    // ========= LOAD USER =========
    const meRes = await fetch("/api/me/", { credentials: "include" });

    if (!meRes.ok) {
        window.location.href = "/login/";
        return;
    }

    const user = await meRes.json();
    userName.textContent = user.name || user.email;


    // ========= LOAD TEAMS =========
    const teamRes = await fetch("/api/my-teams/", { credentials: "include" });
    const data = await teamRes.json();
    const teams = data.teams || [];


    if (teams.length === 0) {
        teamsContainer.innerHTML = `
            <div style="grid-column:1/-1;text-align:center;padding:60px;">
                <p>You are not part of any team yet.</p>
                <p><strong>Create one to get started!</strong></p>
            </div>`;
    } else {

        teamsContainer.innerHTML = "";

        teams.forEach(team => {

            const card = document.createElement("div");
            card.className = "team-card";

            card.innerHTML = `
                <div class="team-icon">${team.name[0].toUpperCase()}</div>
                <h3>${team.name}</h3>
                <p>${team.role}</p>
            `;

            card.onclick = () => selectTeam(team.id);

            teamsContainer.appendChild(card);
        });
    }


    // ========= LOGOUT =========
    logoutBtn.onclick = async () => {
        await fetch("/api/logout/", { credentials: "include" });
        window.location.href = "/login/";
    };


    // ========= OPEN MODAL =========
    createBtn.onclick = () => modal.classList.remove("hidden");

    // ========= CLOSE MODAL =========
    cancelCreate.onclick = () => modal.classList.add("hidden");


    // ========= CREATE TEAM =========
    createForm.onsubmit = async (e) => {
        e.preventDefault();

        const name = document.getElementById("teamName").value.trim();
        const description = document.getElementById("teamDescription").value.trim();

        if (!name) return alert("Team name is required");

        await fetch("/api/create-team/", {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                "X-CSRFToken": getCSRFToken(),
            },
            body: JSON.stringify({ name, description }),
        });

        modal.classList.add("hidden");

        location.reload();
    };

});


async function selectTeam(team_id) {

    await fetch("/api/select-team/", {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
            "X-CSRFToken": getCSRFToken()
        },
        body: JSON.stringify({ team_id })
    });

    window.location.href = "/dashboard/";
}

