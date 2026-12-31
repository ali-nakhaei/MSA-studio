
const canvas = document.getElementById("flowfield");
const ctx = canvas.getContext("2d");

let width;
let height;
let time = 0;

function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    width = rect.width;
    height = rect.height;

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function vectorField(x, y) {

    let vx = 1;
    let vy = 0;

    // Smooth background movement
    vx += 0.18 * Math.sin(y * 0.008 + time);
    vy += 0.22 * Math.sin(x * 0.006 + time * 0.7);

    // Organic magnetic centers
    const centers = [
        [0.22, 0.25, 1.5],
        [0.48, 0.65, -1.8],
        [0.76, 0.28, 1.6],
        [0.78, 0.78, -1.4],
        [0.35, 0.85, 0.9]
    ];

    for (const [cx, cy, strength] of centers) {

        const dx = x / width - cx;
        const dy = y / height - cy;

        const distance = dx * dx + dy * dy;
        const influence = Math.exp(-distance * 18);

        vx += -dy * strength * influence * 3;
        vy += dx * strength * influence * 3;
    }

    const length = Math.sqrt(vx * vx + vy * vy);

    return {
        x: vx / length,
        y: vy / length
    };
}

function drawStreamline(startY) {

    let x = 0;
    let y = startY;

    ctx.beginPath();
    ctx.moveTo(x, y);

    for (let i = 0; i < 260; i++) {

        const v1 = vectorField(x, y);

        const midX = x + v1.x * 3;
        const midY = y + v1.y * 3;

        const v2 = vectorField(midX, midY);

        x += v2.x * 4;
        y += v2.y * 4;

        if (
            x < 0 ||
            x > width ||
            y < 0 ||
            y > height
        ) {
            break;
        }

        ctx.lineTo(x, y);
    }

    ctx.stroke();
}

function draw() {

    ctx.clearRect(0, 0, width, height);

    const spacing = 12;

    ctx.lineWidth = 0.65;

    for (let y = 0; y < height; y += spacing) {

        ctx.strokeStyle = "rgba(35, 35, 35, 0.68)";

        drawStreamline(y);
    }

    time += 0.002;

    requestAnimationFrame(draw);
}

window.addEventListener("resize", resizeCanvas);

resizeCanvas();
draw();
