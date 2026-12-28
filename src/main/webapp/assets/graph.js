const plot = (() => {
    const canvas = document.getElementById('graph');
    const ctx = canvas.getContext('2d');
    const form = document.getElementById('check-form');
    const table = document.querySelector('#result-table tbody');
    const limit = Number(canvas.dataset.limit);
    let cx, cy, scale, radius;

    function line(x1, y1, x2, y2) {
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
    }

    function drawAxes(size) {
        const width = 2 * cx;
        const height = 2 * cy;
        ctx.beginPath();
        ctx.setLineDash([2, 4]);
        ctx.strokeStyle = '#cccccc';
        ctx.lineWidth = 1;
        const step = size / 4;
        for (let d = step; d < Math.max(cx, cy); d += step) {
            line(cx + d, 0, cx + d, height);
            line(cx - d, 0, cx - d, height);
            line(0, cy - d, width, cy - d);
            line(0, cy + d, width, cy + d);
        }
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.beginPath();
        ctx.moveTo(cx - size, cy);
        ctx.lineTo(cx, cy - size);
        ctx.arc(cx, cy, size, -Math.PI / 2, 0);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx, cy + size);
        ctx.lineTo(cx - size / 2, cy + size);
        ctx.lineTo(cx - size / 2, cy);
        ctx.closePath();
        ctx.fillStyle = '#3399FF';
        ctx.fill();

        ctx.beginPath();
        ctx.strokeStyle = ctx.fillStyle = 'black';
        ctx.lineWidth = 1.5;
        line(0, cy, width, cy);
        line(cx, height, cx, 0);
        for (const sign of [-1, 1]) {
            line(width, cy, width - 10, cy + sign * 5);
            line(cx, 0, cx + sign * 5, 10);
        }
        ctx.font = 'bold 14px Arial';
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'center';
        ctx.fillText('X', width - 15, cy - 20);
        ctx.fillText('Y', cx + 20, 15);

        ctx.font = '12px Arial';
        for (const fraction of [-1, -0.5, 0.5, 1]) {
            const offset = fraction * size;
            const symbol = (fraction < 0 ? '−' : '') + (Math.abs(fraction) === 1 ? 'R' : 'R/2');
            const label = radius ? String(fraction * radius) : symbol;
            line(cx + offset, cy - 5, cx + offset, cy + 5);
            line(cx - 5, cy - offset, cx + 5, cy - offset);
            ctx.textAlign = 'center';
            ctx.fillText(label, cx + offset, cy + 15);
            ctx.textAlign = 'left';
            ctx.fillText(label, cx + 10, cy - offset);
        }
        ctx.stroke();
    }

    function isVisible(x, y) {
        return Math.abs(x * scale) <= cx && Math.abs(y * scale) <= cy;
    }

    function draw() {
        const ratio = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        cx = rect.width / 2;
        cy = rect.height / 2;
        if (cx < 40 || cy < 40) return;
        canvas.width = Math.round(rect.width * ratio);
        canvas.height = Math.round(rect.height * ratio);
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

        radius = Number(form.elements.r.value) || null;
        // Отрезок от −R до R занимает две трети графика при любом R.
        const radiusPixels = Math.min(cx, cy) * 2 / 3;
        scale = radiusPixels / (radius || 1);
        drawAxes(radiusPixels);
        if (!radius) return;
        for (let i = table.rows.length - 1; i >= 0; i--) {
            const point = table.rows[i].dataset;
            if (Number(point.r) !== radius || !isVisible(point.x, point.y)) continue;
            ctx.beginPath();
            ctx.arc(cx + point.x * scale, cy - point.y * scale, 5, 0, 2 * Math.PI);
            const hit = point.hit === 'true';
            ctx.fillStyle = hit ? '#2ecc71' : '#e74c3c';
            ctx.fill();
            ctx.strokeStyle = hit ? '#27ae60' : '#c0392b';
            ctx.lineWidth = 1;
            ctx.stroke();
        }
    }

    function toUnits(pixels) {
        const tick = Math.round(pixels / scale * 2) / 2;
        if (Math.abs(pixels - tick * scale) <= 1) return tick;
        return Number((pixels / scale).toFixed(5));
    }

    function coordinates(event) {
        const rect = canvas.getBoundingClientRect();
        const x = toUnits(event.clientX - rect.left - cx);
        const y = toUnits(cy - (event.clientY - rect.top));
        if (Math.abs(x) > limit || Math.abs(y) > limit) return null;
        return {x, y};
    }

    draw();
    new ResizeObserver(draw).observe(canvas);
    return {draw, coordinates, isVisible};
})();
