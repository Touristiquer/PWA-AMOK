export function showView(viewId) {
    const views = document.querySelectorAll('[id$=View]');
    views.forEach(v => v.classList.add('d-none'));
    const target = document.getElementById(viewId);
    if (target) target.classList.remove('d-none');
}