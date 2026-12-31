
const canvas = document.getElementById("flowfield");
const ctx = canvas.getContext("2d");

let width, height;
let time = 0;
let lastFrame = 0;

const GRID = 9;
const LEVELS = 22;
const FRAME_INTERVAL = 33;

// Organic elevation field
function field(x, y, t) {

    const hills = [
        [0.18, 0.28, 0.85, 0.15, 0.22],
        [0.48, 0.65, -0.95, 0.22, 0.28],
        [0.78, 0.27, 0.90, 0.19, 0.23],
        [0.78, 0.78, -0.75, 0.22, 0.20],
        [0.29, 0.85, 0.65, 0.20, 0.17]
    ];

    let value = 0;

    for (const [cx, cy, strength, sx, sy] of hills) {

        const dx = (x - cx) / sx;
        const dy = (y - cy) / sy;

        value += strength * Math.exp(
            -(dx * dx + dy * dy) * 1.2
        );
    }

    // Gentle organic distortion
    value += 0.10 * Math.sin(x * 13 + t * 0.7);
    value += 0.08 * Math.cos(y * 11 - t * 0.5);
    value += 0.07 * Math.sin((x + y) * 9 + t * 0.4);

    return value;
}

// Interpolate crossing point
function interpolate(a, b, va, vb, level) {

    const denominator = vb - va;

    const amount = Math.abs(denominator) < 0.00001
        ? 0.5
        : (level - va) / denominator;

    return {
        x: a.x + (b.x - a.x) * amount,
        y: a.y + (b.y - a.y) * amount
    };
}

// Draw contour lines using Marching Squares
function drawContours() {

    const cols = Math.ceil(width / GRID) + 1;
    const rows = Math.ceil(height / GRID) + 1;

    const values = [];

    // Sample the elevation field
    for (let j = 0; j < rows; j++) {

        values[j] = [];

        for (let i = 0; i < cols; i++) {

            const x = i * GRID / width;
            const y = j * GRID / height;

            values[j][i] = field(x, y, time);
        }
    }

    // Extract contour levels
    for (let k = 0; k < LEVELS; k++) {

        const level = -0.62 + k * 0.065;

        ctx.beginPath();

        for (let j = 0; j < rows - 1; j++) {

            for (let i = 0; i < cols - 1; i++) {

                const x = i * GRID;
                const y = j * GRID;

                const points = [
                    { x, y },
                    { x: x + GRID, y },
                    { x: x + GRID, y: y + GRID },
                    { x, y: y + GRID }
                ];

                const v = [
                    values[j][i],
                    values[j][i + 1],
                    values[j + 1][i + 1],
                    values[j + 1][i]
                ];

                const edges = [
                    [0, 1],
                    [1, 2],
                    [2, 3],
                    [3, 0]
                ];

                const crossings = [];

                for (let e = 0; e < 4; e++) {

                    const [a, b] = edges[e];

                    if ((v[a] > level) !== (v[b] > level)) {

                        crossings[e] = interpolate(
                            points[a],
                            points[b],
                            v[a],
                            v[b],
                            level
                        );
                    }
                }

                const active = crossings
                    .map((point, index) => point ? index : -1)
                    .filter(index => index !== -1);

                if (active.length === 2) {

                    const a = crossings[active[0]];
                    const b = crossings[active[1]];

                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(b.x, b.y);
                }

                else if (active.length === 4) {

                    const center = (v[0] + v[1] + v[2] + v[3]) / 4;

                    if ((v[0] > level) === (center > level)) {

                        ctx.moveTo(crossings[0].x, crossings[0].y);
                        ctx.lineTo(crossings[1].x, crossings[1].y);

                        ctx.moveTo(crossings[2].x, crossings[2].y);
                        ctx.lineTo(crossings[3].x, crossings[3].y);

                    } else {

                        ctx.moveTo(crossings[0].x, crossings[0].y);
                        ctx.lineTo(crossings[3].x, crossings[3].y);

                        ctx.moveTo(crossings[1].x, crossings[1].y);
                        ctx.lineTo(crossings[2].x, crossings[2].y);
                    }
                }
            }
        }

        ctx.strokeStyle = `rgba(35, 35, 35, ${0.38 + k % 4 * 0.07})`;
        ctx.lineWidth = 0.65;
        ctx.stroke();
    }
}

function resizeCanvas() {

    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    width = rect.width;
    height = rect.height;

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function animate(timestamp) {

    requestAnimationFrame(animate);

    if (timestamp - lastFrame < FRAME_INTERVAL) return;

    lastFrame = timestamp;

    ctx.clearRect(0, 0, width, height);

    ctx.fillStyle = "#fafaf8";
    ctx.fillRect(0, 0, width, height);

    drawContours();

    time += 0.002;
}

window.addEventListener("resize", resizeCanvas);

resizeCanvas();
requestAnimationFrame(animate);
