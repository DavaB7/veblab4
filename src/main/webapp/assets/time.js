const formatter = new Intl.DateTimeFormat('ru-RU', {
    dateStyle: 'short', timeStyle: 'medium'
});

function formatTimes(root) {
    for (const time of root.querySelectorAll('time')) {
        time.textContent = formatter.format(new Date(time.dateTime));
        time.title = formatter.resolvedOptions().timeZone;
    }
}

formatTimes(document);
window.addEventListener('pageshow', event => {
    if (event.persisted) location.reload();
});
