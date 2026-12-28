(() => {
    const form = document.getElementById('check-form');
    const buttons = form.querySelectorAll('.r-btn');
    const boxes = form.querySelectorAll('[name=y]');
    const xError = document.getElementById('x-error');
    const yError = document.getElementById('y-error');
    const rError = document.getElementById('r-error');
    const graph = document.getElementById('graph');
    const graphMsg = document.getElementById('graph-msg');
    const feedback = document.getElementById('feedback');
    const submit = form.querySelector('[type=submit]');
    const table = document.querySelector('#result-table tbody');

    form.elements.x.addEventListener('input', () => { xError.textContent = ''; });

    for (const box of boxes) {
        box.addEventListener('change', () => {
            if (box.checked) {
                for (const other of boxes) other.checked = other === box;
            }
            yError.textContent = '';
        });
    }

    for (const button of buttons) {
        button.addEventListener('click', () => {
            form.elements.r.value = button.dataset.r;
            for (const other of buttons) other.setAttribute('aria-pressed', String(other === button));
            rError.textContent = graphMsg.textContent = feedback.textContent = '';
            plot.draw();
        });
    }

    form.addEventListener('submit', event => {
        event.preventDefault();
        if (submit.disabled) return;
        const x = form.elements.x.value.trim().replace(',', '.').replace('−', '-');
        const y = form.querySelector('[name=y]:checked')?.value;
        const r = form.elements.r.value;
        xError.textContent = feedback.textContent = graphMsg.textContent = '';
        if (!/^-?\d+(\.\d+)?$/.test(x)) {
            xError.textContent = 'Введите число в поле X.';
        } else if (parseInt(x, 10) <= -3 || parseInt(x, 10) >= 5) {
            xError.textContent = 'X должен быть строго между −3 и 5.';
        }
        yError.textContent = y ? '' : 'Выберите координату Y.';
        rError.textContent = r ? '' : 'Выберите радиус R.';
        if (xError.textContent || yError.textContent || rError.textContent) return;
        send(form.action, {x, y, r});
    });

    graph.addEventListener('click', event => {
        if (submit.disabled) return;
        if (!form.elements.r.value) {
            graphMsg.textContent = 'Невозможно определить координаты. Сначала выберите радиус R.';
            return;
        }
        const point = plot.coordinates(event);
        if (!point) {
            graphMsg.textContent = 'Координаты на графике должны быть от −' + graph.dataset.limit + ' до ' + graph.dataset.limit + '.';
            return;
        }
        graphMsg.textContent = '';
        send(graph.dataset.url, {...point, r: form.elements.r.value});
    });

    async function send(url, data) {
        submit.disabled = true;
        for (const button of buttons) button.disabled = true;
        feedback.className = '';
        feedback.textContent = 'Проверяем…';
        try {
            const response = await fetch(url, {method: 'POST', body: new URLSearchParams(data)});
            const text = await response.text();
            if (!response.ok) {
                feedback.className = 'error-text';
                feedback.textContent = response.status === 400 ? text : 'Ошибка сервера HTTP ' + response.status;
                return;
            }
            const html = new DOMParser().parseFromString(text, 'text/html');
            const body = html.querySelector('#result-table tbody');
            if (!body?.querySelector('tr[data-hit]')) throw new Error('Нет результата');
            formatTimes(body);
            table.replaceChildren(...body.rows);
            const row = table.rows[0];
            feedback.className = row.dataset.hit === 'true' ? 'hit' : 'miss';
            feedback.textContent = row.cells[3].textContent + ' (' + row.dataset.x + ', ' + row.dataset.y + ')';
            plot.draw();
            if (!plot.isVisible(row.dataset.x, row.dataset.y)) {
                feedback.textContent += '. Точка за пределами графика, результат в таблице.';
            }
        } catch {
            feedback.className = 'error-text';
            feedback.textContent = 'Не удалось получить результат. Обновите страницу и проверьте соединение.';
        } finally {
            submit.disabled = false;
            for (const button of buttons) button.disabled = false;
        }
    }
})();
