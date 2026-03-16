const taskInput = document.getElementById('taskInput');
const dateInput = document.getElementById('dateInput');
const timeInput = document.getElementById('timeInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const themeToggle = document.getElementById('themeToggle');
const deleteModal = document.getElementById('deleteModal');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
const cancelBtn = document.getElementById('cancelBtn');

const hiddenDateFilter = document.getElementById('hiddenDateFilter');
const filterIndicator = document.getElementById('filterIndicator');
const filterText = document.getElementById('filterText');
const daySummary = document.getElementById('daySummary');
const clearFilterBtn = document.getElementById('clearFilterBtn');
const todayBtn = document.getElementById('todayBtn');

const loginOverlay = document.getElementById('loginOverlay');
const loginBtn = document.getElementById('loginBtn');
const usernameInput = document.getElementById('usernameInput');
const logoutBtn = document.getElementById('logoutBtn');
const userWelcome = document.getElementById('userWelcome');

const editProfileBtn = document.getElementById('editProfileBtn');
const editProfileForm = document.getElementById('editProfileForm');
const saveProfileBtn = document.getElementById('saveProfileBtn');
const editNameInput = document.getElementById('editNameInput');
const editRoleInput = document.getElementById('editRoleInput');
const profileNameDisplay = document.getElementById('profileNameDisplay');
const profileRoleDisplay = document.getElementById('profileRoleDisplay');
const avatarDisplay = document.getElementById('avatarDisplay');
const avatarInput = document.getElementById('avatarInput');
const removePhotoBtn = document.getElementById('removePhotoBtn');

const selectionToolbar = document.getElementById('selectionToolbar');
const selectCountLabel = document.getElementById('selectCount');
const selectAllCheck = document.getElementById('selectAllCheck');
const bulkDeleteModal = document.getElementById('bulkDeleteModal');
const confirmBulkDeleteBtn = document.getElementById('confirmBulkDeleteBtn');
const cancelBulkBtn = document.getElementById('cancelBulkBtn');

let currentUser = localStorage.getItem('smartTask_activeUser');
let isDarkMode = localStorage.getItem('smartTask_darkMode') === 'true';
let activeDateFilter = null;
let taskToDeleteText = null;

const alarmSound = new Audio('AlarmCS.mp3');
alarmSound.loop = true;
let completedAlarms = new Set();

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
    if (isDarkMode) document.body.classList.add('dark-mode');
    if (!currentUser) {
        loginOverlay.style.display = "flex";
    } else {
        setupApp();
    }
    setInterval(checkAlarms, 1000);
});

function setupApp() {
    loginOverlay.style.display = "none";
    loadProfile();
    loadTasks();
}

// --- PROFILE & AVATAR LOGIC ---
editProfileBtn.onclick = () => {
    editProfileForm.style.display = editProfileForm.style.display === 'none' ? 'block' : 'none';
    editNameInput.value = profileNameDisplay.innerText;
    editRoleInput.value = profileRoleDisplay.innerText;
};

// Open file picker when clicking avatar
avatarDisplay.onclick = () => avatarInput.click();

avatarInput.onchange = (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
            const base64Image = event.target.result;
            localStorage.setItem(`smartTask_avatar_${currentUser}`, base64Image);
            updateAvatarUI(base64Image);
        };
        reader.readAsDataURL(file);
    }
};

removePhotoBtn.onclick = () => {
    localStorage.removeItem(`smartTask_avatar_${currentUser}`);
    updateAvatarUI(null);
};

saveProfileBtn.onclick = () => {
    const newName = editNameInput.value.trim();
    const newRole = editRoleInput.value.trim();
    if (newName) {
        localStorage.setItem(`smartTask_name_${currentUser}`, newName);
        localStorage.setItem(`smartTask_role_${currentUser}`, newRole || "Pro Account");
        loadProfile();
        editProfileForm.style.display = 'none';
        showToast("Profile Updated");
    }
};

function loadProfile() {
    const savedName = localStorage.getItem(`smartTask_name_${currentUser}`) || currentUser;
    const savedRole = localStorage.getItem(`smartTask_role_${currentUser}`) || "Pro Account";
    const savedAvatar = localStorage.getItem(`smartTask_avatar_${currentUser}`);
    
    profileNameDisplay.innerText = savedName;
    profileRoleDisplay.innerText = savedRole;
    userWelcome.innerText = `Signed in as ${savedName}`;
    updateAvatarUI(savedAvatar);
}

function updateAvatarUI(imgData) {
    if (imgData) {
        avatarDisplay.innerText = "";
        avatarDisplay.style.backgroundImage = `url(${imgData})`;
        avatarDisplay.style.backgroundSize = "cover";
        removePhotoBtn.style.display = "block";
    } else {
        avatarDisplay.innerText = "👤";
        avatarDisplay.style.backgroundImage = "none";
        removePhotoBtn.style.display = "none";
    }
}

// --- TASK LOGIC ---
function loadTasks() {
    taskList.innerHTML = "";
    let tasks = JSON.parse(localStorage.getItem(`tasks_${currentUser}`) || "[]");
    
    if (activeDateFilter) {
        const filteredTasks = tasks.filter(t => t.date === activeDateFilter);
        const completed = filteredTasks.filter(t => t.done).length;
        filterIndicator.style.display = "flex";
        filterText.innerText = `History: ${activeDateFilter}`;
        daySummary.innerText = `${completed}/${filteredTasks.length} Done`;
        filteredTasks.forEach(t => createTaskUI(t));
    } else {
        filterIndicator.style.display = "none";
        tasks.forEach(t => createTaskUI(t));
    }
    updateSelectionUI();
}

function createTaskUI(task) {
    const li = document.createElement('li');
    li.className = 'task-item';
    li.innerHTML = `
        <div style="display:flex; align-items:center;">
            <input type="checkbox" class="select-task-check" data-task-text="${task.text}">
            <div>
                <span class="task-text ${task.done ? 'completed-text' : ''}">${task.text}</span>
                <div style="font-size:0.7rem; color:var(--accent); font-weight:700; margin-top:4px; display:flex; gap:10px;">
                    <span>${task.date ? '📅 '+task.date : ''}</span><span>${task.time ? '⏰ '+task.time : ''}</span>
                </div>
            </div>
        </div>
        <div style="display:flex; gap:15px; align-items:center;">
            <input type="checkbox" class="complete-check" ${task.done ? 'checked' : ''} style="width:18px; height:18px; accent-color:var(--accent); cursor:pointer;">
            <span class="delete-icon" style="cursor:pointer; font-size:1.1rem; opacity:0.3;">🗑️</span>
        </div>
    `;

    li.querySelector('.complete-check').onclick = () => {
        let tasks = JSON.parse(localStorage.getItem(`tasks_${currentUser}`));
        tasks.forEach(t => { if (t.text === task.text) t.done = !t.done; });
        localStorage.setItem(`tasks_${currentUser}`, JSON.stringify(tasks));
        loadTasks();
    };

    li.querySelector('.delete-icon').onclick = () => {
        taskToDeleteText = task.text;
        deleteModal.style.display = "flex";
    };

    li.querySelector('.select-task-check').onchange = updateSelectionUI;
    taskList.appendChild(li);
}

addBtn.onclick = () => {
    const val = taskInput.value.trim();
    if (val) {
        let tasks = JSON.parse(localStorage.getItem(`tasks_${currentUser}`) || "[]");
        tasks.push({ text: val, done: false, date: dateInput.value, time: timeInput.value });
        localStorage.setItem(`tasks_${currentUser}`, JSON.stringify(tasks));
        taskInput.value = ""; loadTasks();
    }
};

// --- DELETE LOGIC ---
confirmDeleteBtn.onclick = () => {
    let tasks = JSON.parse(localStorage.getItem(`tasks_${currentUser}`));
    localStorage.setItem(`tasks_${currentUser}`, JSON.stringify(tasks.filter(t => t.text !== taskToDeleteText)));
    deleteModal.style.display = "none";
    loadTasks();
};

confirmBulkDeleteBtn.onclick = () => {
    const selectedChecks = document.querySelectorAll('.select-task-check:checked');
    const selectedTexts = Array.from(selectedChecks).map(cb => cb.dataset.taskText);
    let tasks = JSON.parse(localStorage.getItem(`tasks_${currentUser}`) || "[]");
    
    tasks = tasks.filter(t => !selectedTexts.includes(t.text));
    localStorage.setItem(`tasks_${currentUser}`, JSON.stringify(tasks));
    
    bulkDeleteModal.style.display = 'none';
    selectAllCheck.checked = false;
    loadTasks();
    showToast("Selected tasks removed");
};

cancelBtn.onclick = () => deleteModal.style.display = "none";
cancelBulkBtn.onclick = () => bulkDeleteModal.style.display = "none";

// --- SELECTION & FILTERS ---
function updateSelectionUI() {
    const checks = document.querySelectorAll('.select-task-check');
    const selected = document.querySelectorAll('.select-task-check:checked');
    
    selectionToolbar.style.display = selected.length > 0 ? "flex" : "none";
    selectCountLabel.innerText = `${selected.length} selected`;
    
    if (selectAllCheck) {
        selectAllCheck.checked = checks.length > 0 && selected.length === checks.length;
    }
}

selectAllCheck.onchange = () => {
    document.querySelectorAll('.select-task-check').forEach(cb => cb.checked = selectAllCheck.checked);
    updateSelectionUI();
};

selectionToolbar.querySelector('span[style*="opacity: 0.5"]').onclick = () => {
    bulkDeleteModal.style.display = "flex";
};

todayBtn.onclick = () => { dateInput.value = new Date().toISOString().split('T')[0]; };

hiddenDateFilter.onchange = (e) => {
    if (e.target.value) {
        activeDateFilter = e.target.value;
        loadTasks();
    }
};

clearFilterBtn.onclick = () => {
    activeDateFilter = null;
    hiddenDateFilter.value = "";
    loadTasks();
};

// --- THEME & UTILS ---
themeToggle.onclick = () => {
    isDarkMode = !isDarkMode;
    document.body.classList.toggle('dark-mode');
    localStorage.setItem('smartTask_darkMode', isDarkMode);
};

const applyTheme = (color) => {
    document.documentElement.style.setProperty('--accent', color);
    localStorage.setItem(`smartTask_accent_${currentUser}`, color);
};

document.querySelectorAll('.color-dot').forEach(dot => {
    dot.onclick = () => applyTheme(dot.dataset.color);
});

loginBtn.onclick = () => {
    const user = usernameInput.value.trim();
    if (user) { 
        localStorage.setItem('smartTask_activeUser', user); 
        currentUser = user; 
        setupApp(); 
    }
};

logoutBtn.onclick = () => { localStorage.removeItem('smartTask_activeUser'); location.reload(); };
document.getElementById('menuToggle').onclick = () => document.getElementById('settingsDrawer').style.display = "flex";
document.getElementById('closeDrawer').onclick = () => document.getElementById('settingsDrawer').style.display = "none";

function showToast(msg, isAlarm = false) {
    const area = document.getElementById('notification-area');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = isAlarm ? `<div>${msg}</div><button class="btn-stop-alarm" id="stopBtn">STOP</button>` : `<div>${msg}</div>`;
    area.appendChild(toast);

    if (isAlarm) {
        toast.querySelector('#stopBtn').onclick = () => {
            alarmSound.pause();
            alarmSound.currentTime = 0;
            toast.remove();
        };
    } else {
        setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 400); }, 2500);
    }
}

function checkAlarms() {
    if (!currentUser) return;
    const now = new Date();
    const d = now.toISOString().split('T')[0];
    const t = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    let tasks = JSON.parse(localStorage.getItem(`tasks_${currentUser}`) || "[]");
    
    tasks.forEach(task => {
        if (!task.done && task.date === d && task.time === t && !completedAlarms.has(task.text + d + t)) {
            completedAlarms.add(task.text + d + t);
            alarmSound.play().catch(() => {});
            showToast(`⏰ Reminder: ${task.text}`, true);
        }
    });
}