const canvas = document.getElementById("canvas");
const previewStage = document.getElementById("previewStage");
const previewTitle = document.getElementById("previewTitle");

const siteTitleInput = document.getElementById("siteTitle");
const accentInput = document.getElementById("accentColor");
const bgInput = document.getElementById("bgColor");
const textInput = document.getElementById("textColor");
const exportBtn = document.getElementById("exportBtn");

let draggedTemplate = null;
let draggedBlock = null;

function createBlock(type) {
    const block = document.createElement("section");
    block.className = `pblock ${type}-block`;
    block.dataset.type = type;
    block.draggable = true;

    if (type === "hero") {
        block.innerHTML = `
            <div class="block-actions">
                <button type="button" class="remove-block">×</button>
            </div>
            <p class="eyebrow">INTRO</p>
            <h2 contenteditable="true">Build a portfolio without starting from zero</h2>
            <p contenteditable="true">
                Drag sections, switch the layout, change colors, and export the finished code.
            </p>
            <a class="ghost-btn" href="#preview">Preview layout</a>
        `;
    }

    if (type === "about") {
        block.innerHTML = `
            <div class="block-actions">
                <button type="button" class="remove-block">×</button>
            </div>
            <p class="eyebrow">ABOUT</p>
            <h2 contenteditable="true">About me</h2>
            <p contenteditable="true">
                Write a short intro here. This section can explain who the portfolio belongs to and what they do.
            </p>
        `;
    }

    if (type === "projects") {
        block.innerHTML = `
            <div class="block-actions">
                <button type="button" class="remove-block">×</button>
            </div>
            <p class="eyebrow">PROJECTS</p>
            <h2 contenteditable="true">Selected work</h2>
            <div class="projects-grid">
                <article class="project-card" contenteditable="true">
                    <strong>Project 01</strong>
                    <span>A short description of the project.</span>
                </article>
                <article class="project-card" contenteditable="true">
                    <strong>Project 02</strong>
                    <span>A second project description.</span>
                </article>
            </div>
        `;
    }

    if (type === "contact") {
        block.innerHTML = `
            <div class="block-actions">
                <button type="button" class="remove-block">×</button>
            </div>
            <p class="eyebrow">CONTACT</p>
            <h2 contenteditable="true">Let’s work together</h2>
            <p contenteditable="true">
                Add an email, social link, or a contact form section here.
            </p>
            <a class="ghost-btn" href="mailto:hello@example.com">Send email</a>
        `;
    }

    if (type === "skills") {
    block.innerHTML = `
        <div class="block-actions">
            <button class="remove-block">×</button>
        </div>
        <h2 contenteditable="true">Skills</h2>
        <p contenteditable="true">HTML • CSS • JavaScript • Design</p>
    `;
}

if (type === "image") {
    block.innerHTML = `
        <div class="block-actions">
            <button class="remove-block">×</button>
        </div>
        <h2 contenteditable="true">Image</h2>
        <img src="https://via.placeholder.com/300" style="width:100%; border-radius:10px;">
    `;
}

if (type === "divider") {
    block.innerHTML = `
        <div class="block-actions">
            <button class="remove-block">×</button>
        </div>
        <hr style="opacity:0.3;">
    `;
}

    setupBlock(block);
    return block;
}

function setupBlock(block) {
    block.addEventListener("dragstart", () => {
        draggedBlock = block;
        draggedTemplate = null;
        block.classList.add("dragging");
    });

    block.addEventListener("dragend", () => {
        block.classList.remove("dragging");
        draggedBlock = null;
    });

    block.querySelector(".remove-block")?.addEventListener("click", (e) => {
        e.stopPropagation();
        block.remove();
        renderPreview();
    });

    block.addEventListener("input", renderPreview);
}

function setupPalette() {
    document.querySelectorAll(".tool").forEach((tool) => {
        tool.addEventListener("dragstart", () => {
            draggedTemplate = tool.dataset.template;
            draggedBlock = null;
        });
    });
}

function setupCanvasDrop() {
    canvas.addEventListener("dragover", (e) => {
        e.preventDefault();
        canvas.classList.add("drop-active");
    });

    canvas.addEventListener("dragleave", () => {
        canvas.classList.remove("drop-active");
    });

    canvas.addEventListener("drop", (e) => {
        e.preventDefault();
        canvas.classList.remove("drop-active");

        const targetBlock = e.target.closest(".pblock");
        let block = null;

        if (draggedTemplate) {
            block = createBlock(draggedTemplate);
        } else if (draggedBlock) {
            block = draggedBlock;
        }

        if (!block) return;

        if (targetBlock && targetBlock !== block) {
            canvas.insertBefore(block, targetBlock);
        } else if (!canvas.contains(block)) {
            canvas.appendChild(block);
        }

        renderPreview();
    });
}

function updateTheme() {
    previewTitle.textContent = siteTitleInput.value || "My Portfolio";

    previewStage.style.backgroundColor = bgInput.value;
    previewStage.style.color = textInput.value;

    previewStage.querySelectorAll("h2").forEach(el => {
        el.style.color = accentInput.value;
    });
}

function renderPreview() {
    previewStage.innerHTML = "";

    [...canvas.children].forEach((node) => {
        const clone = node.cloneNode(true);
        clone.classList.add("reveal");
        clone.classList.add("is-visible");

        clone.querySelectorAll(".remove-block").forEach((btn) => btn.remove());
        clone.querySelectorAll("[contenteditable='true']").forEach((el) => {
            el.removeAttribute("contenteditable");
        });

        previewStage.appendChild(clone);
    });

    previewTitle.textContent = siteTitleInput.value || "My Portfolio";
}

function buildExportHtml() {
    const siteTitle = siteTitleInput.value.trim() || "My Portfolio";
    const accent = accentInput.value;
    const bg = bgInput.value;
    const text = textInput.value;

    const blocks = [...canvas.children].map((node) => {
        const clone = node.cloneNode(true);

        clone.classList.add("reveal");
        clone.classList.remove("dragging");

        clone.removeAttribute("draggable");
        clone.querySelectorAll(".remove-block").forEach((btn) => btn.remove());
        clone.querySelectorAll("[contenteditable='true']").forEach((el) => {
            el.removeAttribute("contenteditable");
        });

        return clone.outerHTML;
    }).join("\n            ");

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${siteTitle}</title>
    <style>
        :root {
            --bg: ${bg};
            --text: ${text};
            --accent: ${accent};
            --muted: rgba(245, 247, 255, 0.72);
        }

        * { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        body {
            font-family: Arial, Helvetica, sans-serif;
            background:
                radial-gradient(circle at 15% 10%, rgba(124, 92, 255, 0.22), transparent 26%),
                radial-gradient(circle at 85% 12%, rgba(46, 230, 166, 0.16), transparent 22%),
                radial-gradient(circle at 50% 100%, rgba(124, 92, 255, 0.12), transparent 30%),
                var(--bg);
            color: var(--text);
            line-height: 1.6;
        }

        a { color: inherit; text-decoration: none; }
        main {
            width: min(1180px, calc(100% - 32px));
            margin: 0 auto;
            padding: 32px 0 80px;
        }

        .site-nav {
            position: sticky;
            top: 16px;
            z-index: 50;
            width: min(1180px, calc(100% - 32px));
            margin: 16px auto 0;
            padding: 16px 20px;
            display: flex;
            justify-content: space-between;
            gap: 16px;
            align-items: center;
            background: rgba(8, 10, 18, 0.78);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.08);
            border-radius: 20px;
        }

        .site-nav nav {
            display: flex;
            gap: 18px;
            flex-wrap: wrap;
            color: var(--muted);}

        section {
            margin-top: 22px;
            padding: 24px;
            border-radius: 24px;
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid rgba(255, 255, 255, 0.08);
        }

        .pblock {
            position: relative;
            padding: 22px;
            border-radius: 20px;
            background: linear-gradient(180deg, rgba(255, 255, 255, 0.07), rgba(255, 255, 255, 0.03));
            border: 1px solid rgba(255, 255, 255, 0.08);
            margin-bottom: 16px;
        }

        .pblock h2 {
            font-size: clamp(1.4rem, 3vw, 2.2rem);
            margin: 8px 0 10px;
        }

        .pblock p {
            color: var(--muted);
        }

        .projects-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 12px;
            margin-top: 18px;
        }

        .project-card {
            padding: 14px;
            border-radius: 16px;
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid rgba(255, 255, 255, 0.08);
        }

        .project-card strong {
            display: block;
            margin-bottom: 6px;
        }

        .ghost-btn {
            margin-top: 16px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-height: 42px;
            padding: 0 16px;
            border-radius: 12px;
            border: 1px solid rgba(255, 255, 255, 0.14);
            background: rgba(255, 255, 255, 0.04);
            color: var(--text);
        }

        .reveal {
            opacity: 0;
            transform: translateY(20px);
            transition: 0.7s ease;
        }

        .reveal.is-visible {
            opacity: 1;
            transform: translateY(0);
        }

        @media (max-width: 700px) {
            .site-nav, main { width: min(100% - 24px, 1180px); }
            .projects-grid { grid-template-columns: 1fr; }
            .site-nav { flex-direction: column; align-items: flex-start; }
        }
    </style>
</head>
<body>
    <header class="site-nav">
        <strong>${siteTitle}</strong>
        <nav>
            <a href="#home">Home</a>
            <a href="#about">About</a>
            <a href="#projects">Projects</a>
            <a href="#contact">Contact</a>
        </nav>
    </header>

    <main>
        ${blocks}
    </main>

    <script>
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                }
            });
        }, { threshold: 0.15 });

        document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
    </script>
</body>
</html>`;
}

function downloadFile(filename, content) {
    const blob = new Blob([content], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}

function exportSite() {
    const html = buildExportHtml();
    downloadFile("portfolio.html", html);
}

function init() {
    setupPalette();
    setupCanvasDrop();

    ["hero", "about", "projects", "contact"].forEach((type) => {
        canvas.appendChild(createBlock(type));
    });

    canvas.addEventListener("input", renderPreview);

    siteTitleInput.addEventListener("input", updateTheme);
    accentInput.addEventListener("input", updateTheme);
    bgInput.addEventListener("input", updateTheme);
    textInput.addEventListener("input", updateTheme);

    exportBtn.addEventListener("click", exportSite);

    updateTheme();
    renderPreview();
}

init();

const layoutSelect = document.getElementById("layoutSelect");

layoutSelect.addEventListener("change", () => {
    if (layoutSelect.value === "left") {
        canvas.style.alignItems = "flex-start";
    } else {
        canvas.style.alignItems = "center";
    }
});