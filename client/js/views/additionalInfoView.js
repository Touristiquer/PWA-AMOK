export function showRoomField(visible) {
    const room = document.getElementById('roomField');
    if (room) room.style.display = visible ? 'block' : 'none';
}

export function updateCounter(id, direction) {
    const input = document.getElementById(id);
    if (!input) return;
    let value = parseInt(input.value) || 0;
    value = direction === 'up' ? value + 1 : Math.max(0, value - 1);
    if (id === 'personCount' && value < 1) value = 1;
    input.value = value;
}