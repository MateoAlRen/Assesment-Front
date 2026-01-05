const API_URL = "http://localhost:8080/api/projects";
// Tasks endpoint - GET /project/{projectId}
const TASKS_API = "http://localhost:8080/api/tasks";
const token = localStorage.getItem("token");

const projectsList = document.getElementById("projectsList");
const createProjectBtn = document.getElementById("createProjectBtn");
const projectNameInput = document.getElementById("projectName");
const logoutBtn = document.getElementById("logoutBtn");

// Toast helper
function showToast(message) {
    const toastEl = document.getElementById('liveToast');
    const toastBody = document.getElementById('toastBody');
    if (!toastEl || !toastBody || typeof bootstrap === 'undefined') {
        // Fallback to alert if Bootstrap toast not available
        try { alert(message); } catch (e) { console.log(message); }
        return;
    }
    toastBody.textContent = message;
    const toast = new bootstrap.Toast(toastEl);
    toast.show();
}

// Read response body and try to extract a human-friendly error message
async function extractErrorMessage(res) {
    try {
        const txt = await res.text();
        if (!txt) return null;
        try {
            const j = JSON.parse(txt);
            // common fields
            if (j.message) return j.message;
            if (j.error) return j.error;
            if (j.detail) return j.detail;
            // fallback: join keys
            if (j.timestamp && j.status && j.error) return `${j.status} ${j.error}`;
            return JSON.stringify(j);
        } catch (e) {
            return txt;
        }
    } catch (e) {
        return 'Error desconocido del servidor';
    }
}

// --- LOGOUT ---
logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("token");
    window.location.href = "index.html";
});

// --- CREATE PROJECT ---
if (createProjectBtn) {
    createProjectBtn.addEventListener("click", async () => {
        const name = projectNameInput.value;
        if (!name) return showToast("Please enter a name");

        createProjectBtn.disabled = true;
        try {
            const res = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ name })
            });

            if (res.status === 401) {
                showToast('Session expired, please log in again');
                localStorage.removeItem('token');
                return window.location.href = 'index.html';
            }

            if (res.ok) {
                projectNameInput.value = "";
                showToast('Project created');
                loadProjects();
            } else {
                const txt = await res.text();
                const msg = await extractErrorMessage(res);
                showToast(msg || 'Error creating project');
                console.error(msg || txt);
            }
        } catch (err) {
            console.error(err);
            showToast('Error creating project');
        } finally {
            createProjectBtn.disabled = false;
        }
    });
}

// --- MODALS ---
const updateModalEl = document.getElementById('updateModal');
const deleteModalEl = document.getElementById('deleteModal');
const activateModalEl = document.getElementById('activateModal');

const updateModal = (typeof bootstrap !== 'undefined' && updateModalEl) ? new bootstrap.Modal(updateModalEl) : null;
const deleteModal = (typeof bootstrap !== 'undefined' && deleteModalEl) ? new bootstrap.Modal(deleteModalEl) : null;
const activateModal = (typeof bootstrap !== 'undefined' && activateModalEl) ? new bootstrap.Modal(activateModalEl) : null;

const updateProjectIdInput = document.getElementById('updateProjectId');
const updateProjectNameInput = document.getElementById('updateProjectName');
const confirmUpdateBtn = document.getElementById('confirmUpdateBtn');

const deleteProjectIdInput = document.getElementById('deleteProjectId');
const deleteProjectNameEl = document.getElementById('deleteProjectName');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');

const activateProjectIdInput = document.getElementById('activateProjectId');
const activateProjectNameEl = document.getElementById('activateProjectName');
const confirmActivateBtn = document.getElementById('confirmActivateBtn');

// --- TASK MODAL ELEMENTS ---
const taskModalEl = document.getElementById('taskModal');
const taskModal = (typeof bootstrap !== 'undefined' && taskModalEl) ? new bootstrap.Modal(taskModalEl) : null;
const taskProjectIdInput = document.getElementById('taskProjectId');
const taskTitleInput = document.getElementById('taskTitleInput');
const confirmTaskBtn = document.getElementById('confirmTaskBtn');

let _currentTaskProjectId = null;
let _currentTaskAddBtn = null;
let _currentTasksListEl = null;

// --- FUNCTIONS TO OPEN MODALS ---
function activateProject(id, name) {
    if (activateProjectIdInput) activateProjectIdInput.value = id;
    if (activateProjectNameEl) activateProjectNameEl.textContent = name;
    if (activateModal) activateModal.show();
}

function updateProject(id, currentName) {
    if (updateProjectIdInput) updateProjectIdInput.value = id;
    if (updateProjectNameInput) updateProjectNameInput.value = currentName;
    if (updateModal) updateModal.show();
}

function deleteProject(id, name) {
    if (deleteProjectIdInput) deleteProjectIdInput.value = id;
    if (deleteProjectNameEl) deleteProjectNameEl.textContent = name;
    if (deleteModal) deleteModal.show();
}

// --- CONFIRM HANDLERS ---
// Update project
if (confirmUpdateBtn) {
    confirmUpdateBtn.addEventListener('click', async () => {
        const id = updateProjectIdInput.value;
        const newName = updateProjectNameInput.value.trim();
        if (!newName) return alert('Please enter a name');

        confirmUpdateBtn.disabled = true;
        try {
            const res = await fetch(`${API_URL}/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ name: newName })
            });

            if (res.status === 401) {
                alert('Session expired, please log in again');
                localStorage.removeItem('token');
                return window.location.href = 'index.html';
            }

            if (res.ok) {
                if (updateModal) updateModal.hide();
                showToast('Project updated');
                loadProjects();
            } else {
                const msg = await extractErrorMessage(res);
                showToast(msg || 'Error updating project');
                console.error(msg);
            }
        } catch (err) {
            console.error(err);
            showToast('Error updating project');
        } finally {
            confirmUpdateBtn.disabled = false;
        }
    });
}

// Delete project
if (confirmDeleteBtn) {
    confirmDeleteBtn.addEventListener('click', async () => {
        const id = deleteProjectIdInput.value;
        confirmDeleteBtn.disabled = true;
        const li = document.querySelector(`[data-project-id="${id}"]`);
        if (li) li.querySelectorAll('.project-action-btn').forEach(b => b.disabled = true);
        try {
            const res = await fetch(`${API_URL}/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (res.status === 401) {
                alert('Session expired, please log in again');
                localStorage.removeItem('token');
                return window.location.href = 'index.html';
            }

            if (res.ok) {
                if (deleteModal) deleteModal.hide();
                showToast('Project deleted');
                loadProjects();
            } else {
                const msg = await extractErrorMessage(res);
                showToast(msg || 'Error deleting project');
                console.error(msg);
            }
        } catch (err) {
            console.error(err);
            showToast('Error deleting project');
        } finally {
            confirmDeleteBtn.disabled = false;
            if (li) li.querySelectorAll('.project-action-btn').forEach(b => b.disabled = false);
        }
    });
}

// Activate project
if (confirmActivateBtn) {
    confirmActivateBtn.addEventListener('click', async () => {
        const id = activateProjectIdInput.value;
        confirmActivateBtn.disabled = true;
        const li = document.querySelector(`[data-project-id="${id}"]`);
        if (li) li.querySelectorAll('.project-action-btn').forEach(b => b.disabled = true);
        try {
            const res = await fetch(`${API_URL}/${id}/activate`, {
                method: 'PATCH',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (res.status === 401) {
                alert('Session expired, please log in again');
                localStorage.removeItem('token');
                return window.location.href = 'index.html';
            }

            if (res.ok) {
                if (activateModal) activateModal.hide();
                showToast('Project activated');
                loadProjects();
            } else {
                const msg = await extractErrorMessage(res);
                showToast(msg || 'Error activating project');
                console.error(msg);
            }
        } catch (err) {
            console.error(err);
            showToast('Error activating project');
        } finally {
            confirmActivateBtn.disabled = false;
            if (li) li.querySelectorAll('.project-action-btn').forEach(b => b.disabled = false);
        }
    });
}

async function loadProjects() {
    if (!projectsList) return;
    projectsList.innerHTML = "<li class='list-group-item'>Loading...</li>";

    try {
        const res = await fetch(API_URL, { headers: { 'Authorization': `Bearer ${token}` } });

        if (res.status === 401) {
            showToast('Session expired, please log in again');
            localStorage.removeItem('token');
            return window.location.href = 'index.html';
        }

        const projects = await res.json();
        projectsList.innerHTML = '';

        projects.forEach(p => {
            const li = document.createElement('li');
            li.className = 'list-group-item d-flex justify-content-between align-items-center';
            li.dataset.projectId = p.id;

            const textSpan = document.createElement('span');
            textSpan.textContent = `${p.name} (${p.status})`;
            li.appendChild(textSpan);

            // note shown for DRAFT projects (encourage adding a task before activating)
            const noteEl = document.createElement('div');
            noteEl.className = 'small text-muted project-note';
            if (p.status === 'DRAFT') noteEl.textContent = 'Add at least one task before activating';
            li.appendChild(noteEl);

            const btnGroup = document.createElement('div');
            btnGroup.className = 'btn-group btn-group-sm';

            if (p.status === 'DRAFT') {
                const activateBtn = document.createElement('button');
                activateBtn.className = 'btn btn-success btn-sm project-action-btn';
                activateBtn.innerHTML = '<i class="bi bi-toggle-on me-1"></i>Activate';
                activateBtn.onclick = () => activateProject(p.id, p.name);
                btnGroup.appendChild(activateBtn);
            }

            const updateBtn = document.createElement('button');
            updateBtn.className = 'btn btn-primary btn-sm project-action-btn';
            updateBtn.innerHTML = '<i class="bi bi-pencil-square me-1"></i>Update';
            updateBtn.onclick = () => updateProject(p.id, p.name);
            btnGroup.appendChild(updateBtn);
            // tasks container (hidden/empty unless ACTIVE)
            const tasksContainer = document.createElement('div');
            tasksContainer.className = 'w-100 mt-2';
            const tasksList = document.createElement('ul');
            tasksList.className = 'list-group list-group-flush';
            tasksContainer.appendChild(tasksList);

            // Add Task button (always visible) - tasks only loaded/shown for ACTIVE projects
            const addTaskBtn = document.createElement('button');
            addTaskBtn.className = 'btn btn-outline-success btn-sm ms-1 project-action-btn';
            addTaskBtn.innerHTML = '<i class="bi bi-plus-lg me-1"></i>Task';
            addTaskBtn.onclick = () => {
                // open modal and store context (allowed even if DRAFT)
                _currentTaskProjectId = p.id;
                _currentTaskAddBtn = addTaskBtn;
                _currentTasksListEl = tasksList;
                if (taskProjectIdInput) taskProjectIdInput.value = p.id;
                if (taskTitleInput) taskTitleInput.value = '';
                if (taskModal) taskModal.show();
            };
            btnGroup.appendChild(addTaskBtn);

            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'btn btn-danger btn-sm project-action-btn';
            deleteBtn.innerHTML = '<i class="bi bi-trash me-1"></i>Delete';
            deleteBtn.onclick = () => deleteProject(p.id, p.name);
            btnGroup.appendChild(deleteBtn);

            // append button group once
            li.appendChild(btnGroup);
            li.appendChild(tasksContainer);

            projectsList.appendChild(li);

            // Load tasks for the project (tasks may exist before activation)
            loadTasks(p.id, tasksList);
        });
    } catch (err) {
        projectsList.innerHTML = "<li class='list-group-item text-danger'>Error loading projects</li>";
        console.error(err);
        showToast('Error loading projects');
    }
}

// Initial call
loadProjects();

// --- TASKS: load and add ---
async function loadTasks(projectId, tasksListEl) {
    if (!tasksListEl) return;
    tasksListEl.innerHTML = '<li class="list-group-item">Loading tasks...</li>';
    try {
        const res = await fetch(`${TASKS_API}/project/${projectId}`, { headers: { 'Authorization': `Bearer ${token}` } });

        if (res.status === 401) {
            showToast('Session expired, please log in again');
            localStorage.removeItem('token');
            return window.location.href = 'index.html';
        }

        if (!res.ok) {
            // handle method not allowed or other server errors without printing raw JSON
            const msg = await extractErrorMessage(res);
            const display = msg || 'Error loading tasks';
            // if 405 specifically, give a clearer message
            if (res.status === 405) {
                tasksListEl.innerHTML = `<li class="list-group-item text-danger">Task listing not available on server (405)</li>`;
            } else {
                tasksListEl.innerHTML = `<li class="list-group-item text-danger">${display}</li>`;
            }
            return;
        }

        const tasks = await res.json();
        // filter out deleted tasks according to backend model
        const visibleTasks = Array.isArray(tasks) ? tasks.filter(t => !t.deleted) : [];
        tasksListEl.innerHTML = '';
        if (!visibleTasks || visibleTasks.length === 0) {
            // empty state
            tasksListEl.innerHTML = '<li class="list-group-item text-muted small">No tasks</li>';
            // show note if project is DRAFT (the note element was added in loadProjects)
            const note = document.querySelector(`[data-project-id="${projectId}"] .project-note`);
            if (note && note.textContent) note.style.display = 'block';
            return;
        }
        // hide the DRAFT note if tasks exist
        const note = document.querySelector(`[data-project-id="${projectId}"] .project-note`);
        if (note) note.style.display = 'none';

        visibleTasks.forEach(t => {
            const tli = document.createElement('li');
            tli.className = 'list-group-item d-flex justify-content-between align-items-center py-1 ps-4';

            const title = t.title || 'Task';
            const completed = !!t.completed;

            const left = document.createElement('div');
            left.className = 'd-flex align-items-center';
            const titleSpan = document.createElement('span');
            titleSpan.textContent = title;
            if (completed) titleSpan.className = 'text-decoration-line-through text-muted';
            left.appendChild(titleSpan);

            const right = document.createElement('div');

            if (completed) {
                const badge = document.createElement('span');
                badge.className = 'badge bg-success ms-2';
                badge.textContent = 'Completed';
                right.appendChild(badge);
            } else {
                const completeBtn = document.createElement('button');
                completeBtn.className = 'btn btn-outline-success btn-sm project-action-btn';
                completeBtn.innerHTML = '<i class="bi bi-check-lg"></i> Complete';
                completeBtn.onclick = async () => {
                    await completeTask(t.id, projectId, tasksListEl);
                };
                right.appendChild(completeBtn);
            }

            tli.appendChild(left);
            tli.appendChild(right);
            tasksListEl.appendChild(tli);
        });
    } catch (err) {
        console.error(err);
        tasksListEl.innerHTML = '<li class="list-group-item text-danger">Error loading tasks</li>';
        showToast('Error loading tasks');
    }
}

// Task modal confirm handler (create task)
if (confirmTaskBtn) {
    confirmTaskBtn.addEventListener('click', async () => {
            const projectId = _currentTaskProjectId || (taskProjectIdInput && taskProjectIdInput.value);
            const title = taskTitleInput ? taskTitleInput.value.trim() : '';
            if (!title) return showToast('Enter a title for the task');

        confirmTaskBtn.disabled = true;
        const addBtn = _currentTaskAddBtn;
        const tasksListEl = _currentTasksListEl;
        const li = projectId ? document.querySelector(`[data-project-id="${projectId}"]`) : null;
        if (li) li.querySelectorAll('.project-action-btn').forEach(b => b.disabled = true);
        if (addBtn) addBtn.disabled = true;

        try {
            const res = await fetch(`${API_URL}/${projectId}/tasks`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ title })
            });

            if (res.status === 401) {
                showToast('Session expired, please log in again');
                localStorage.removeItem('token');
                return window.location.href = 'index.html';
            }

            if (res.ok) {
                if (taskModal) taskModal.hide();
                showToast('Task added');
                if (tasksListEl) await loadTasks(projectId, tasksListEl);
            } else {
                const txt = await res.text();
                showToast(txt || 'Error adding task');
                console.error(txt);
            }
        } catch (err) {
            console.error(err);
            showToast('Error adding task');
        } finally {
            confirmTaskBtn.disabled = false;
            if (li) li.querySelectorAll('.project-action-btn').forEach(b => b.disabled = false);
            if (addBtn) addBtn.disabled = false;
            _currentTaskProjectId = null;
            _currentTaskAddBtn = null;
            _currentTasksListEl = null;
        }
    });
}

// Mark a task as complete
async function completeTask(taskId, projectId, tasksListEl) {
    if (!taskId) return;
    // disable buttons for project
    const li = document.querySelector(`[data-project-id="${projectId}"]`);
    if (li) li.querySelectorAll('.project-action-btn').forEach(b => b.disabled = true);
    try {
        const res = await fetch(`${TASKS_API}/${taskId}/complete`, {
            method: 'PATCH',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (res.status === 401) {
            showToast('Session expired, please log in again');
            localStorage.removeItem('token');
            return window.location.href = 'index.html';
        }

        if (res.ok) {
            showToast('Task marked as completed');
            if (tasksListEl) await loadTasks(projectId, tasksListEl);
        } else {
            const txt = await res.text();
            showToast(txt || 'Error completing task');
            console.error(txt);
        }
    } catch (err) {
        console.error(err);
        showToast('Error completing task');
    } finally {
        if (li) li.querySelectorAll('.project-action-btn').forEach(b => b.disabled = false);
    }
}
