const dialog = document.getElementById('confirm-clear');
document.getElementById('open-clear').addEventListener('click', () => dialog.showModal());
document.getElementById('cancel').addEventListener('click', () => dialog.close());
