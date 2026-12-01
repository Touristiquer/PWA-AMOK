export function showLogin() {
    document.getElementById('mainView').classList.add('d-none');
    document.getElementById('loginView').classList.remove('d-none');
    document.getElementById('loginForm').reset();
    document.getElementById('username').focus();
}

export function hideLogin() {
    document.getElementById('loginView').classList.add('d-none');
    document.getElementById('mainView').classList.remove('d-none');
    document.getElementById('loginError').classList.add('d-none');
}

export function showLoginError() {
    document.getElementById('loginError').classList.remove('d-none');
}
