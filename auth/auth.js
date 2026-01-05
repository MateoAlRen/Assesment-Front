const authForm = document.getElementById('authForm');
const loginBtn = document.getElementById('loginBtn');
const registerBtn = document.getElementById('registerBtn');
const authMsg = document.getElementById('authMsg');

const API_URL = "http://localhost:8080/api"; 

// ---------- LOGIN ----------
loginBtn.addEventListener('click', async (e) => {
    e.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();

    if (!email || !password) {
        authMsg.textContent = "Todos los campos son obligatorios";
        authMsg.className = "text-danger mt-3";
        return;
    }

    try {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }) // <-- enviamos email
        });

        if (res.ok) {
            const data = await res.json();
            if (!data.token) {
                authMsg.textContent = "Error: no se recibió token";
                authMsg.className = "text-danger mt-3";
                return;
            }
            localStorage.setItem("token", data.token);
            window.location.href = "dashboard.html";
        } else {
            const errorData = await res.json().catch(() => ({}));
            authMsg.textContent = errorData.message || "Credenciales incorrectas";
            authMsg.className = "text-danger mt-3";
        }
    } catch (err) {
        authMsg.textContent = "Error de conexión con el servidor";
        authMsg.className = "text-danger mt-3";
        console.error(err);
    }
});

// ---------- REGISTER ----------
registerBtn.addEventListener('click', async (e) => {
    e.preventDefault();

    const email = document.getElementById('email').value.trim();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();

    if (!email || !username || !password) {
        authMsg.textContent = "Todos los campos son obligatorios";
        authMsg.className = "text-danger mt-3";
        return;
    }

    try {
        const res = await fetch(`${API_URL}/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, username, password })
        });

        if (res.ok) {
            authMsg.textContent = "Usuario registrado con éxito, ahora inicia sesión";
            authMsg.className = "text-success mt-3";
        } else {
            const errorData = await res.json().catch(() => ({}));
            authMsg.textContent = errorData.message || "Error en el registro";
            authMsg.className = "text-danger mt-3";
        }
    } catch (err) {
        authMsg.textContent = "Error de conexión con el servidor";
        authMsg.className = "text-danger mt-3";
        console.error(err);
    }
});
