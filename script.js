
// ==========================================
// SPACE PORTFOLIO
// Starfield, spaceship and asteroid avoidance
// ==========================================

const canvas = document.getElementById("space");
const ctx = canvas.getContext("2d");
const statusText = document.getElementById("flight-status");

const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);

let width;
let height;
let lastTime = 0;
let elapsed = 0;

let mouseX = 0;
let mouseY = 0;

let shipOffset = 0;
let shipTilt = 0;

let asteroids = [];
let nextAsteroid = 0;
let asteroidCount = 0;

// ==========================================
// CANVAS SIZE
// ==========================================

function resize() {

    width = window.innerWidth;
    height = window.innerHeight;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    asteroids = [];
    shipOffset = 0;
    shipTilt = 0;
    nextAsteroid = elapsed;

}

resize();

window.addEventListener("resize", resize);

// ==========================================
// MOUSE PARALLAX
// ==========================================

window.addEventListener("pointermove", (event) => {

    mouseX = event.clientX / width - 0.5;
    mouseY = event.clientY / height - 0.5;

});

// ==========================================
// STARS
// ==========================================

const stars = Array.from({ length: 300 }, () => ({

    x: Math.random(),
    y: Math.random(),
    radius: Math.random() * 1.3 + 0.2,
    phase: Math.random() * Math.PI * 2,
    speed: Math.random() * 0.09 + 0.025

}));

function drawStars(time) {

    for (const star of stars) {

        const x =
            ((star.x + elapsed * star.speed) % 1) * width
            + mouseX * 12 * star.radius;

        const y =
            star.y * height
            + mouseY * 12 * star.radius;

        const opacity =
            0.22 + 0.65 *
            (0.5 + 0.5 * Math.sin(time * 0.0018 + star.phase));

        ctx.fillStyle = `rgba(225, 220, 255, ${opacity})`;

        ctx.beginPath();

        ctx.arc(
            x,
            y,
            star.radius,
            0,
            Math.PI * 2
        );

        ctx.fill();

    }

}

// ==========================================
// PURPLE SPACE GLOW
// ==========================================

function drawGlow() {

    const glow = ctx.createRadialGradient(
        width * 0.78,
        height * 0.5,
        0,
        width * 0.78,
        height * 0.5,
        Math.max(width, height) * 0.55
    );

    glow.addColorStop(0, "rgba(91, 45, 145, 0.18)");
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");

    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

}

// ==========================================
// ROTATING GEOMETRIC SHAPES
// ==========================================

function drawShape(x, y, radius, rotation) {

    const points = [];

    for (let i = 0; i < 8; i++) {

        const angle = rotation + i * Math.PI / 4;

        points.push([
            x + Math.cos(angle) * radius,
            y + Math.sin(angle) * radius * 0.75
        ]);

    }

    ctx.strokeStyle = "rgba(190, 165, 240, 0.3)";
    ctx.lineWidth = 0.7;

    ctx.beginPath();

    for (let i = 0; i < 8; i++) {

        ctx.moveTo(...points[i]);
        ctx.lineTo(...points[(i + 1) % 8]);

        ctx.moveTo(...points[i]);
        ctx.lineTo(...points[(i + 3) % 8]);

    }

    ctx.stroke();

}

// ==========================================
// SPACESHIP
// ==========================================

function drawSpaceship(x, y, time) {

    ctx.save();

    ctx.translate(x, y);

    // Spaceship faces left

    ctx.rotate(Math.PI + shipTilt);

    const scale = width < 600 ? 0.8 : 1.15;

    ctx.scale(scale, scale);

    // Engine trail

    const engine = ctx.createLinearGradient(
        -125, 0, -15, 0
    );

    engine.addColorStop(0, "transparent");

    engine.addColorStop(
        0.6,
        "rgba(124, 58, 237, 0.45)"
    );

    engine.addColorStop(1, "#e9d5ff");

    ctx.fillStyle = engine;

    ctx.beginPath();
    ctx.moveTo(-15, -4);

    ctx.lineTo(
        -110 - Math.sin(time * 0.02) * 12,
        0
    );

    ctx.lineTo(-15, 4);
    ctx.closePath();
    ctx.fill();

    // Engine glow

    ctx.shadowColor = "#a78bfa";
    ctx.shadowBlur = 18;

    ctx.fillStyle = "#c4b5fd";
    ctx.fillRect(-21, -3, 10, 6);

    ctx.shadowBlur = 0;

    // Spaceship wings

    ctx.fillStyle = "#656579";
    ctx.strokeStyle = "#b9b9ce";
    ctx.lineWidth = 0.8;

    ctx.beginPath();

    ctx.moveTo(29, 0);
    ctx.lineTo(1, -8);
    ctx.lineTo(-18, -24);
    ctx.lineTo(-12, -7);
    ctx.lineTo(-24, -5);
    ctx.lineTo(-24, 5);
    ctx.lineTo(-12, 7);
    ctx.lineTo(-18, 24);
    ctx.lineTo(1, 8);

    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Main body

    ctx.fillStyle = "#b9bacb";

    ctx.beginPath();

    ctx.moveTo(30, 0);
    ctx.lineTo(-12, -6);
    ctx.lineTo(-18, 0);
    ctx.lineTo(-12, 6);

    ctx.closePath();
    ctx.fill();

    // Cockpit

    ctx.fillStyle = "#5e48ab";

    ctx.beginPath();

    ctx.ellipse(
        8, 0, 8, 3.8,
        0, 0, Math.PI * 2
    );

    ctx.fill();

    // Wing lights

    ctx.shadowColor = "#a78bfa";
    ctx.shadowBlur = 8;
    ctx.fillStyle = "#d8ccff";

    ctx.fillRect(-16, -19, 3, 3);
    ctx.fillRect(-16, 16, 3, 3);

    ctx.restore();

}

// ==========================================
// ASTEROID GENERATION
// ==========================================

function createAsteroid(baseY) {

    const direction =
        asteroidCount++ % 2 === 0 ? 1 : -1;

    asteroids.push({

        x: -40,

        y: baseY + direction * 13,

        radius: 12 + Math.random() * 9,

        angle: Math.random() * Math.PI * 2,

        speed: Math.max(
            85,
            Math.min(220, width * 0.19)
        ),

        direction: direction,

        edges: Array.from(
            { length: 10 },
            () => 0.78 + Math.random() * 0.3
        )

    });

}

// ==========================================
// ASTEROID GRAPHICS
// ==========================================

function drawAsteroid(asteroid) {

    ctx.save();

    ctx.translate(asteroid.x, asteroid.y);
    ctx.rotate(asteroid.angle);

    const radius = asteroid.radius;

    const gradient = ctx.createLinearGradient(
        -radius,
        -radius,
        radius,
        radius
    );

    gradient.addColorStop(0, "#77747f");
    gradient.addColorStop(1, "#24232d");

    ctx.fillStyle = gradient;
    ctx.strokeStyle = "#928c9c";
    ctx.lineWidth = 0.6;

    ctx.beginPath();

    asteroid.edges.forEach((edge, index) => {

        const angle =
            index * Math.PI * 2 / asteroid.edges.length;

        const x = Math.cos(angle) * radius * edge;
        const y = Math.sin(angle) * radius * edge;

        if (index === 0) {

            ctx.moveTo(x, y);

        } else {

            ctx.lineTo(x, y);

        }

    });

    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Surface details

    ctx.fillStyle = "rgba(255,255,255,0.07)";

    ctx.beginPath();

    ctx.ellipse(
        -radius * 0.25,
        -radius * 0.3,
        radius * 0.35,
        radius * 0.24,
        0.4,
        0,
        Math.PI * 2
    );

    ctx.fill();

    ctx.fillStyle = "rgba(0,0,0,0.25)";

    ctx.beginPath();

    ctx.arc(
        radius * 0.28,
        radius * 0.2,
        radius * 0.23,
        0,
        Math.PI * 2
    );

    ctx.fill();

    ctx.restore();

}

// ==========================================
// AUTOPILOT AND COLLISION AVOIDANCE
// ==========================================

function updateAutopilot(shipX, baseY, deltaTime) {

    let targetOffset = 0;
    let avoiding = false;

    for (const asteroid of asteroids) {

        const distance = shipX - asteroid.x;

        // Detect incoming obstacles

        if (distance < 220 && distance > -85) {

            const strength = Math.min(
                1,
                Math.max(0, (220 - distance) / 100),
                Math.max(0, (distance + 85) / 30)
            );

            // Move in the opposite direction
            // of the asteroid's vertical position

            const dodge =
                -asteroid.direction * 65 * strength;

            if (Math.abs(dodge) > Math.abs(targetOffset)) {

                targetOffset = dodge;

            }

            avoiding = true;

        }

    }

    // Smooth vertical movement

    const previousOffset = shipOffset;

    shipOffset +=
        (targetOffset - shipOffset) *
        (1 - Math.exp(-deltaTime * 5));

    // Keep the spaceship inside the viewport

    shipOffset = Math.max(
        35 - baseY,
        Math.min(height - 35 - baseY, shipOffset)
    );

    // Tilt during avoidance maneuvers

    const velocity = deltaTime
        ? (shipOffset - previousOffset) / deltaTime
        : 0;

    const targetTilt = Math.max(
        -0.25,
        Math.min(0.25, -velocity * 0.003)
    );

    shipTilt +=
        (targetTilt - shipTilt) *
        (1 - Math.exp(-deltaTime * 7));

    // Update the flight status

    if (statusText) {

        statusText.textContent = avoiding
            ? "AVOIDING ASTEROID"
            : "AUTOPILOT ACTIVE";

    }

}

// ==========================================
// MAIN ANIMATION LOOP
// ==========================================

function animate(time) {

    const deltaTime = lastTime
        ? Math.min((time - lastTime) / 1000, 0.05)
        : 0;

    lastTime = time;

    elapsed += deltaTime;

    ctx.clearRect(0, 0, width, height);

    drawGlow();

    drawStars(time);

    // Background geometric objects

    drawShape(
        width * 0.80,
        height * 0.39 + Math.sin(time * 0.001) * 12,
        42,
        time * 0.00035
    );

    drawShape(
        width * 0.68,
        height * 0.78 + Math.cos(time * 0.001) * 8,
        25,
        -time * 0.0004
    );

    drawShape(
        width * 0.93,
        height * 0.72,
        19,
        time * 0.0005
    );

    // Spaceship cruising position

    const shipX = width * 0.55;

    const baseY = Math.min(
        height * 0.80,
        height - 100
    );

    // Generate incoming asteroids

    if (elapsed >= nextAsteroid) {

        createAsteroid(baseY);

        nextAsteroid =
            elapsed + 5.5 + Math.random() * 1.5;

    }

    // Move asteroids from left to right

    for (const asteroid of asteroids) {

        asteroid.x += asteroid.speed * deltaTime;
        asteroid.angle += deltaTime * 0.35;

        drawAsteroid(asteroid);

    }

    // Remove asteroids outside the screen

    asteroids = asteroids.filter(
        asteroid => asteroid.x < width + 50
    );

    // Automatic obstacle avoidance

    updateAutopilot(
        shipX,
        baseY,
        deltaTime
    );

    // Draw spaceship

    drawSpaceship(
        shipX,
        baseY + shipOffset
        + Math.sin(time * 0.0015) * 2,
        time
    );

    if (!reducedMotion.matches) {

        requestAnimationFrame(animate);

    }

}

// ==========================================
// REDUCED MOTION SUPPORT
// ==========================================

function drawStaticBackground() {

    ctx.clearRect(0, 0, width, height);

    drawGlow();
    drawStars(0);

    drawSpaceship(
        width * 0.55,
        height * 0.80,
        0
    );

    if (statusText) {

        statusText.textContent = "FLIGHT MODE: STANDBY";

    }

}

// ==========================================
// START SPACE ANIMATION
// ==========================================

if (reducedMotion.matches) {

    drawStaticBackground();

    window.addEventListener(
        "resize",
        drawStaticBackground
    );

} else {

    requestAnimationFrame(animate);

}

// ==========================================
// ANIMATED JAVA DEVELOPER TERMINAL
// ==========================================

(() => {

    const terminal = document.getElementById("typing-code");

    if (!terminal) return;

    const terminalBody =
        terminal.closest(".terminal-body");

    // Java developer profile

    const developerCode = `public class Developer {

    String name = "Jorge Manuel Vikberg";
    String location = "Stockholm, Sweden";

    String[] languages = {
        "Java", "JavaScript", "Python",
        "C", "C++", "C#"
    };

    String[] web = {
        "React", "HTML", "CSS"
    };

    String[] cloud = {
        "AWS", "Microsoft Azure"
    };

    String[] hardware = {
        "ESP32", "Raspberry Pi", "MQTT"
    };

    String[] focus = {
        "IoT", "Embedded Systems",
        "System Integration"
    };

    // Connecting hardware and software
}`;

    let position = 0;

    let typingTimer;

    // ======================================
    // SAFE HTML FORMATTING
    // ======================================

    function escapeHTML(text) {

        return text
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;");

    }

    // ======================================
    // JAVA SYNTAX HIGHLIGHTING
    // ======================================

    function highlightJava(text) {

        const pattern =
            /\/\/[^\n]*|"[^"\n]*(?:"|$)|\b(?:public|class|String|return|void|new|static|private|Developer)\b/g;

        let result = "";
        let lastIndex = 0;

        for (const match of text.matchAll(pattern)) {

            result += escapeHTML(
                text.slice(lastIndex, match.index)
            );

            const token = match[0];

            let cssClass = "code-keyword";

            if (token.startsWith("//")) {

                cssClass = "code-comment";

            } else if (token.startsWith('"')) {

                cssClass = "code-string";

            } else if (
                token === "String" ||
                token === "Developer"
            ) {

                cssClass = "code-type";

            }

            result +=
                `<span class="${cssClass}">` +
                escapeHTML(token) +
                "</span>";

            lastIndex =
                match.index + token.length;

        }

        result += escapeHTML(
            text.slice(lastIndex)
        );

        return result;

    }

    // ======================================
    // AUTOMATIC TERMINAL SCROLL
    // ======================================

    function scrollTerminal() {

        if (terminalBody) {

            terminalBody.scrollTop =
                terminalBody.scrollHeight;

        }

    }

    // ======================================
    // TYPING ANIMATION
    // ======================================

    function typeCode() {

        if (reducedMotion.matches) {

            terminal.innerHTML =
                highlightJava(developerCode);

            return;

        }

        terminal.innerHTML = highlightJava(
            developerCode.slice(0, position)
        );

        scrollTerminal();

        if (position < developerCode.length) {

            const character =
                developerCode.charAt(position);

            position++;

            // Variable speed for natural typing

            let delay =
                18 + Math.random() * 22;

            // Small pause between lines

            if (character === "\n") {

                delay = 100;

            }

            typingTimer = setTimeout(
                typeCode,
                delay
            );

        } else {

            // Keep the completed code visible

            typingTimer = setTimeout(() => {

                position = 0;

                terminal.innerHTML = "";

                if (terminalBody) {

                    terminalBody.scrollTop = 0;

                }

                typeCode();

            }, 12000);

        }

    }

    // ======================================
    // TERMINAL ACCESSIBILITY
    // ======================================

    function startTerminal() {

        clearTimeout(typingTimer);

        if (reducedMotion.matches) {

            terminal.innerHTML =
                highlightJava(developerCode);

            if (terminalBody) {

                terminalBody.scrollTop = 0;

            }

        } else {

            position = 0;

            terminal.innerHTML = "";

            typingTimer = setTimeout(
                typeCode,
                700
            );

        }

    }

    reducedMotion.addEventListener(
        "change",
        startTerminal
    );

    // ======================================
    // START JAVA TERMINAL
    // ======================================

    startTerminal();

})();
