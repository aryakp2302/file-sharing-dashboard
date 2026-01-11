
// ================= GLOBAL =================
let currentTeam = null;
let currentUser = null;
let currentFolderId = null;
let currentViewType = "grid";
let sortField = "name";
let sortAsc = true;
let moveTarget = null;
let moveItemData = null;
let files = [];
let folders = [];
let pathStack = [];
let currentFilter = "all";   // all | important | recent
let activeMenuItem = null;   // stores {type, id, name}



// ================= STARTUP =================
document.addEventListener("DOMContentLoaded", async () => {

    // USER
    const meRes = await fetch("/api/me/", { credentials: "include" });
    if (meRes.status === 401) return window.location.href = "/login/";
    currentUser = await meRes.json();

    // TEAM
    const teamRes = await fetch("/api/current-team/", { credentials: "include" });
    if (teamRes.status === 403) return window.location.href = "/team/";
    currentTeam = await teamRes.json();

    initUI();
    setupListeners();
    setupDragAndDrop();
    loadContent();
});

// ================= CSRF =================
function getCSRFToken() {
    const name = "csrftoken=";
    return document.cookie
        .split(";")
        .map(c => c.trim())
        .find(c => c.startsWith(name))
        ?.substring(name.length);
}
// ================= UI =================
function initUI(){

    document.getElementById("teamName").textContent = currentTeam.name;
    document.getElementById("userName").textContent = currentUser.name || currentUser.email;
    document.getElementById("userRole").textContent = currentTeam.role;

    const initials = (currentUser.name || currentUser.email || "U")
        .split(" ").map(x => x[0]).join("").toUpperCase().slice(0,2);

    document.getElementById("userAvatar").textContent = initials;

    if(currentTeam.role === "viewer"){
        document.getElementById("uploadBtn").style.display = "none";
        document.getElementById("newFolderBtn").style.display = "none";
    }
}

function sortItems() {

    const compare = (a, b, field) => {

        if(field === "size"){
            return (a.size || 0) - (b.size || 0);
        }

        if(field === "date"){
            return new Date(a.updated || 0) - new Date(b.updated || 0);
        }

        // default = name
        return (a.name || "").localeCompare(b.name || "", undefined, { sensitivity: "base" });
    };

    folders.sort((a,b) => compare(a,b,sortField));
    files.sort((a,b) => compare(a,b,sortField));

    if(!sortAsc){
        folders.reverse();
        files.reverse();
    }
}

// ================= LISTENERS =================
function setupListeners(){

    document.getElementById("logoutBtn").onclick = async ()=>{
        await fetch("/logout/",{credentials:"include"});
        window.location.href="/login/";
    };

    document.getElementById("sortSelect").ondblclick = () => {
    sortAsc = !sortAsc;
    renderContent();
};

    document.getElementById("changeTeamBtn").onclick = ()=> window.location.href="/team/";

    document.getElementById("backBtn").onclick = goBack;

    document.getElementById("searchInput").oninput = filterSearch;
document.querySelectorAll(".nav-item").forEach(link => {

    link.onclick = async (e) => {
        e.preventDefault();

        // UI highlight
        document
            .querySelectorAll(".nav-item")
            .forEach(l => l.classList.remove("active"));

        link.classList.add("active");

        // Which filter clicked?
        const newFilter = link.dataset.view;   // files / important / recent

        // If same filter clicked — ignore
        if (currentFilter === newFilter) return;

        // Update filter
        currentFilter = newFilter;

        // Reset navigation to root
        pathStack = [];
        currentFolderId = null;

        // Update breadcrumb title
        updateViewTitle();

        // Reload data from server
        await loadContent();

        // Re-render
        renderContent();

        // Disable back button at root
        updateBackButton();
    };
});


    document.querySelectorAll(".view-btn").forEach(btn=>{
        btn.onclick = ()=>{
            document.querySelectorAll(".view-btn").forEach(b=>b.classList.remove("active"));
            btn.classList.add("active");
            currentViewType = btn.dataset.view;
            renderContent();
        }
    });

    if(currentTeam.role !== "viewer"){
        document.getElementById("uploadBtn").onclick = ()=> document.getElementById("fileInput").click();
        document.getElementById("fileInput").onchange = uploadFiles;
        document.getElementById("newFolderBtn").onclick = createFolder;
    }
}

// ================= LOAD =================
async function loadContent(){

    const res = await fetch(`/api/files/?team=${currentTeam.id}&folder=${currentFolderId || ""}`,{
        credentials:"include"
    });

    const data = await res.json();

    folders = data.folders || [];
    files = data.files || [];

    renderContent();
}

document.getElementById("sortSelect").onchange = (e) => {

    const value = e.target.value;

    if(value === "name") sortField = "name";
    else if(value === "size") sortField = "size";
    else if(value === "date") sortField = "date";

    sortAsc = true;   // reset ascending first

    renderContent();
};

// ================= RENDER =================
function renderContent(){

    let displayFolders = [...folders];
    let displayFiles = [...files];

    // ---------- FILTER ----------
    if(currentFilter === "important"){

        displayFolders = displayFolders.filter(f => f.is_starred);
        displayFiles   = displayFiles.filter(f => f.is_starred);
    }

    if(currentFilter === "recent"){

        const cutoff = Date.now() - (7 * 24 * 60 * 60 * 1000); // last 7 days

        displayFolders = displayFolders.filter(f =>
            new Date(f.updated || 0).getTime() >= cutoff
        );

        displayFiles = displayFiles.filter(f =>
            new Date(f.updated || 0).getTime() >= cutoff
        );
    }

    // ---------- SORT ----------
    folders = displayFolders;
    files = displayFiles;

    sortItems(); 
    const grid = document.getElementById("gridContainer");
    const list = document.getElementById("listContainer");

    if(currentViewType==="grid"){
        grid.style.display="grid";
        list.style.display="none";
        renderGridView(grid);
    }
    else{
        grid.style.display="none";
        list.style.display="block";
        renderListView(list);
    }
}

function renderGridView(container){

    container.className = "files-container grid";
    container.innerHTML = "";

    // ---------- FOLDERS ----------
    folders.forEach(f => {

        const card = document.createElement("div");
        card.className = "file-card folder-card";
        card.onclick = () => openFolder(f.id, f.name);

        card.innerHTML = `
            <div class="card-top">
                <div class="icon">📁</div>

                <div class="actions">
                    <button class="menu-btn"
                        onclick="event.stopPropagation(); openMenu(event, 'folder', ${f.id}, '${f.name}')">⋮</button>
                </div>
            </div>

            <div class="card-name">${f.name}</div>
            <div class="card-meta">${f.updated || "-"}</div>
        `;

        container.appendChild(card);
    });


    // ---------- FILES ----------
    files.forEach(f => {

        const card = document.createElement("div");
        card.className = "file-card";

        card.onclick = () => openFile && openFile(f.id);   // optional

        card.innerHTML = `
            <div class="card-top">
                <div class="icon">📄</div>

                <div class="actions">
                    <button class="menu-btn"
                        onclick="event.stopPropagation(); openMenu(event, 'file', ${f.id}, '${f.name}')">⋮</button>
                </div>
            </div>

            <div class="card-name">${f.name}</div>
            <div class="card-meta">${formatSize(f.size)}</div>
        `;

        container.appendChild(card);
    });

    lucide.createIcons();
}

function renderListView(container){

    container.innerHTML = `
        <table class="file-table">
            <thead>
                <tr>
                    <th></th>
                    <th>Name</th>
                    <th>Type</th>
                    <th>Size</th>
                    <th>Updated</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody></tbody>
        </table>
    `;

    const tbody = container.querySelector("tbody");

    // ---------- FOLDERS ----------
    folders.forEach(f => {

        const tr = document.createElement("tr");

        tr.innerHTML = `
            <td>
                <button class="icon-btn"
                    onclick="toggleStar('folder', ${f.id}, this)">
                    <i data-lucide="${f.is_starred ? 'star' : 'star-off'}"></i>
                </button>
            </td>

            <td class="folder-link">📁 ${f.name}</td>
            <td>Folder</td>
            <td>-</td>
            <td>${f.updated || "-"}</td>

            <td>
                <button class="menu-btn"
                    onclick="event.stopPropagation(); openMenu(event, 'folder', ${f.id}, '${f.name}')">⋮</button>
            </td>


        `;

        tr.querySelector(".folder-link").onclick = () => openFolder(f.id, f.name);

        tbody.appendChild(tr);
    });


    // ---------- FILES ----------
    files.forEach(f => {

        const tr = document.createElement("tr");

        tr.innerHTML = `
            <td>
                <button class="icon-btn"
                    onclick="toggleStar('file', ${f.id}, this)">
                    <i data-lucide="${f.is_starred ? 'star' : 'star-off'}"></i>
                </button>
            </td>

            <td>📄 ${f.name}</td>
            <td>File</td>
            <td>${formatSize(f.size)}</td>
            <td>${f.updated || "-"}</td>
            <td>
                <button class="menu-btn"
                    onclick="event.stopPropagation(); openMenu(event, 'file', ${f.id}, '${f.name}')">⋮</button>
            </td>

        `;

        tbody.appendChild(tr);
    });

    lucide.createIcons();
}

function moveItem(type, id){
    moveItemData = { type, id };
    openMoveModal();
}
function openMoveModal(){
    moveTarget = null;

    const modal = document.getElementById("moveModal");
    modal.classList.remove("hidden");
    modal.style.display = "flex";   // force visible

    fetch(`/api/folders/?team=${currentTeam.id}`)
        .then(r => r.json())
        .then(data => renderMoveFolders(data.folders));
}
function closeMoveModal(){
    const modal = document.getElementById("moveModal");
    modal.classList.add("hidden");
    modal.style.display = "none";
}
function getMenu(){
    return document.getElementById("overflowMenu");
}

function openMenu(e, type, id, name){
    console.log("Open menu", type, id, name);
    e.stopPropagation();

    activeMenuItem = { type, id, name };

    const menu = getMenu();
    if(!menu) return;

    menu.classList.remove("hidden");

    menu.style.top = e.clientY + "px";
    menu.style.left = e.clientX + "px";
    //lucide.createIcons();
    if (window.lucide) window.lucide.createIcons();
}
// Close menu when clicking outside
window.addEventListener("click", (e) => {
    const menu = getMenu();
    if(!menu) return;

    if(!menu.contains(e.target)){
        menu.classList.add("hidden");
    }
});

// Prevent clicks inside menu from closing it
const menu = getMenu();
if(menu){
    menu.addEventListener("click", e => {
        e.stopPropagation();
    });
}

function closeOverflowMenu(){
    const menu = document.getElementById("overflowMenu");
    if(menu) menu.classList.add("hidden");
}
// document.getElementById("moveModal").addEventListener("click", e => {
//     if(e.target.id === "moveModal") closeMoveModal();
// });
document.getElementById("moveModal").addEventListener("click", e => {
    if (e.target.id === "moveModal") {
        closeMoveModal();
    }
});


// Close menu when clicking anywhere else
document.addEventListener("click", () => {
    const menu = getMenu();
    if(menu) menu.classList.add("hidden");
});

// Handle menu button clicks
document.addEventListener("DOMContentLoaded", () => {

    const menu = getMenu();
    if(!menu) return;

    menu.addEventListener("click", e => {
        e.stopPropagation();

        const btn = e.target.closest("button");
        if(!btn) return;

        const action = btn.dataset.action;
        if(!action) return;

        const { type, id, name } = activeMenuItem;

        if(action === "rename") renameItem(type, id, name);
        if(action === "move") moveItem(type, id);
        if(action === "star") toggleStar(type, id, btn);
        if(action === "delete") deleteItem(type, id);

        menu.classList.add("hidden");
    });

});



function renderMoveFolders(folders){
    const box = document.getElementById("moveFolderList");
    box.innerHTML = "";

    folders.forEach(f => {
        const div = document.createElement("div");
        div.className = "move-item";
        div.dataset.name = f.name.toLowerCase();

        div.innerHTML = `
            <i data-lucide="folder"></i>
            <span>${f.name}</span>
        `;

        div.onclick = () => {
            document.querySelectorAll(".move-item").forEach(i=>i.classList.remove("active"));
            div.classList.add("active");
            moveTarget = f.id;
        };

        box.appendChild(div);
    });

    lucide.createIcons();
}

function confirmMove(){
    if(!moveTarget) return alert("Select a folder");

    fetch("/api/move/", {
        method:"POST",
        headers:{
            "Content-Type":"application/json",
            "X-CSRFToken": getCSRFToken()
        },
        body: JSON.stringify({
            type: moveItemData.type,
            id: moveItemData.id,
            folder_id: moveTarget     // 👈 MUST match backend
        })


    })
    .then(() => {
        closeMoveModal();
        loadContent();
    });
}
function setupDragAndDrop(){

    if(currentTeam.role === "viewer") return; // no upload allowed

    const dropZone = document.getElementById("dropZone");

    window.addEventListener("dragover", e => {
        e.preventDefault();
        dropZone.classList.remove("hidden");
    });

    window.addEventListener("dragleave", e => {
        if(e.target === document.body)
            dropZone.classList.add("hidden");
    });

    window.addEventListener("drop", e => {
        e.preventDefault();
        dropZone.classList.add("hidden");

        if(!e.dataTransfer.files.length) return;

        handleDroppedFiles(e.dataTransfer.files);
    });
}
function downloadFile(id){
    window.location.href=`/api/download/${id}/`;
}
// ================= NAVIGATION =================
function openFolder(id,name){
    currentFolderId=id;
    pathStack.push({id,name});
    updateBreadcrumb();
    loadContent();
    updateViewTitle();

}
function filterMoveFolders(q){
    q = q.toLowerCase();
    document.querySelectorAll(".move-item").forEach(item=>{
        item.style.display = item.dataset.name.includes(q) ? "flex" : "none";
    });
}

function goBack(){
    if(pathStack.length===0) return;
    pathStack.pop();
    currentFolderId = pathStack.length ? pathStack[pathStack.length-1].id : null;
    updateBreadcrumb();
    loadContent();
    updateViewTitle();

}
function updateViewTitle(){

    const t = document.getElementById("currentFolder");

    if(currentFilter === "important") {
        t.textContent = "Important Files";
    }
    else if(currentFilter === "recent") {
        t.textContent = "Recent Files";
    }
    else {
        t.textContent = "All Files";
    }
}

function updateBreadcrumb(){

    const el=document.getElementById("currentFolder");

    if(pathStack.length===0){
        el.textContent="All Files";
        return;
    }

    el.innerHTML = pathStack
        .map((x,i)=>`<span class="crumb" data-i="${i}">${x.name}</span>`)
        .join(" / ");

    el.querySelectorAll(".crumb").forEach(c=>{
        c.onclick=()=>{
            const i=Number(c.dataset.i);
            pathStack=pathStack.slice(0,i+1);
            currentFolderId=pathStack[i].id;
            updateBreadcrumb();
            loadContent();
        }
    });
}

// ================= UTIL =================
function filterSearch(){
    const q=document.getElementById("searchInput").value.toLowerCase();
    document.querySelectorAll("tbody tr,.file-card").forEach(el=>{
        el.style.display = el.innerText.toLowerCase().includes(q) ? "" : "none";
    });
}

function formatSize(bytes){
    if(!bytes) return "-";
    const s=["B","KB","MB","GB","TB"];
    let i=Math.floor(Math.log(bytes)/Math.log(1024));
    return (bytes/Math.pow(1024,i)).toFixed(1)+" "+s[i];
}

// // Close menu on outside click
// window.addEventListener("click", () => {
//     document.getElementById("overflowMenu").classList.add("hidden");
// });

// document.getElementById("overflowMenu").addEventListener("click", e => {
//     e.stopPropagation();
// });

// document.getElementById("overflowMenu").onclick = e => {

//     const btn = e.target.closest("button");
//     if (!btn) return;

//     const action = btn.dataset.action;

//     if(!action) return;

//     const { type, id, name } = activeMenuItem;

//     if(action === "rename") renameItem(type, id, name);
//     if(action === "move") moveItem(type, id);
//     if(action === "star") toggleStar(type, id, e.target);
//     if(action === "delete") deleteItem(type, id);

//     document.getElementById("overflowMenu").classList.add("hidden");
// };


async function deleteItem(type, id){

    if(!confirm("Delete permanently?")) return;

    await fetch("/api/delete/", {
        method: "POST",
        credentials: "include",
        headers:{
            "Content-Type":"application/json",
            "X-CSRFToken": getCSRFToken()
        },
        body: JSON.stringify({ type, id })
    });

    loadContent();
}
async function uploadSelectedFiles(e) {

    const selectedFiles = Array.from(e.target.files);

    for (const file of selectedFiles) {

        const form = new FormData();
        form.append("file", file);
        form.append("team_id", currentTeam.id);
        form.append("folder_id", currentFolderId || "");

        await fetch("/api/upload/", {
            method: "POST",
            body: form,
            credentials: "include",
            headers: { "X-CSRFToken": getCSRFToken() }
        });
    }

    e.target.value = "";

    loadContent();
}
async function handleDroppedFiles(fileList){

    const selectedFiles = Array.from(fileList);

    for (const file of selectedFiles){

        const form = new FormData();
        form.append("file", file);
        form.append("team_id", currentTeam.id);
        form.append("folder_id", currentFolderId || "");

        await fetch("/api/upload/", {
            method: "POST",
            body: form,
            credentials: "include",
            headers:{ "X-CSRFToken": getCSRFToken() }
        });
    }

    loadContent();
}

async function renameItem(type, id, oldName){

    const name = prompt("Enter new name", oldName);
    if(!name) return;

    await fetch("/api/rename/", {
        method: "POST",
        credentials: "include",
        headers:{
            "Content-Type":"application/json",
            "X-CSRFToken": getCSRFToken()
        },
        body: JSON.stringify({ type, id, name })
    });

    loadContent();
}
// ================= ACTIONS =================
async function uploadFiles(e){

    for(const file of e.target.files){
        const form=new FormData();
        form.append("file",file);
        form.append("team_id",currentTeam.id);
        form.append("folder_id",currentFolderId||"");

        await fetch("/api/upload/",{
            method:"POST",
            body:form,
            credentials:"include",
            headers:{ "X-CSRFToken":getCSRFToken() }
        });
    }

    e.target.value="";
    loadContent();
}
async function createFolder(){

    const name = prompt("Folder name?");
    if(!name) return;

    await fetch("/api/create-folder/",{
        method:"POST",
        credentials:"include",
        headers:{
            "Content-Type":"application/json",
            "X-CSRFToken":getCSRFToken()
        },
        body:JSON.stringify({
            name,
            team_id:currentTeam.id,
            parent:currentFolderId
        })
    });

    loadContent();
}
async function toggleStar(type,id,btn){

    const res = await fetch("/api/toggle-star/",{
        method:"POST",
        credentials:"include",
        headers:{
            "Content-Type":"application/json",
            "X-CSRFToken":getCSRFToken()
        },
        body:JSON.stringify({type,id})
    });

    const data = await res.json();
    btn.textContent = data.starred ? "⭐" : "☆";
}


window.toggleStar = toggleStar;
window.deleteItem = deleteItem;
window.moveItem = moveItem;
window.renameItem = renameItem;
window.openMenu = openMenu;
window.downloadFile = downloadFile;
window.closeOverflowMenu = closeOverflowMenu;
window.confirmMove = confirmMove;
window.openMoveModal = openMoveModal;
window.closeMoveModal = closeMoveModal;   // 👈 THIS WAS MISSING
window.filterMoveFolders = filterMoveFolders;