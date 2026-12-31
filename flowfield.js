


const canvas = document.getElementById("flowfield");
const ctx = canvas.getContext("2d");

let width, height;
let time = 0;

function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    canvas.style.width = width + "px";
    canvas.style.height = height + "px";

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function drawFlowField() {
    ctx.clearRect(0, 0, width, height);

    const spacing = 13;
    const lineCount = Math.ceil(height / spacing);

    for (let i = 0; i < lineCount; i++) {

        const baseY = i * spacing;

        ctx.beginPath();

        for (let x = -10; x <= width + 10; x += 5) {

            let y = baseY;

            // Broad flowing waves
            y += 17 * Math.sin(x * 0.003 + time + i * 0.025);
            y += 9 * Math.sin(x * 0.007 - time * 0.7);

            // Local contour distortions
            const centers = [
                [width * 0.18, height * 0.25, 65],
                [width * 0.52, height * 0.55, -85],
                [width * 0.82, height * 0.35, 70],
                [width * 0.72, height * 0.85, -55]
            ];

            for (const [cx, cy, strength] of centers) {

                const dx = (x - cx) / 150;
                const dy = (baseY - cy) / 100;

                const influence = Math.exp(
                    -(dx * dx + dy * dy)
                );

                y += strength * influence;
            }

            if (x === -10) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }

        const shade = 45 + (i % 5) * 15;

        ctx.strokeStyle = `rgb(${shade}, ${shade}, ${shade})`;
        ctx.lineWidth = 0.65;
        ctx.stroke();
    }

    time += 0.002;
    requestAnimationFrame(drawFlowField);
}

window.addEventListener("resize", resizeCanvas);

resizeCanvas();
drawFlowField();
