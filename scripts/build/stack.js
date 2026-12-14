const { escapeAttr, escapeHtml } = require("./markdown");
const { renderSkillBadge } = require("./badges");

const STACK_CARDS = [
  {
    glyph: "ML",
    title: "ml / ai",
    subtitle: "concepts, training methods, and the frameworks around them.",
    badges: [
      { label: "Reinforcement Learning", color: "ff6b35", hot: true },
      { label: "Deep Learning", color: "dc2626" },
      { label: "Transformers", color: "c4284a" },
      { label: "LLMs", color: "8b5cf6" },
      { label: "Computer Vision", color: "0891b2" },
      { label: "Finetuning", color: "16a34a" },
      { label: "LoRA / PEFT", color: "059669" },
      { label: "Quantization", color: "0d9488" },
      { label: "RAG", color: "7c3aed" },
      { label: "Agentic AI", color: "dc2626", hot: true },
      { label: "MCPs", color: "ea580c" },
      { label: "Classifiers", color: "2563eb" },
      { label: "Logistic Regression", color: "6366f1" },
      { label: "DQN", color: "e11d48" },
      { label: "PyTorch", logo: "pytorch", color: "ee4c2c" },
      { label: "JAX", logo: "jax", color: "5c6bc0" },
      { label: "NumPy", logo: "numpy", color: "4dabcf" },
      { label: "Hugging Face", logo: "huggingface", color: "ffcc00", logoColor: "000000" },
      { label: "wandb", logo: "wandb", color: "ffcc33", logoColor: "000000" },
      { label: "scikit-learn", logo: "scikitlearn", color: "f7931e", logoColor: "000000" },
      { label: "Stable Baselines", color: "00599c" },
      { label: "Gymnasium", color: "0081a5" },
      { label: "Trackio", color: "a855f7" },
      { label: "TRL", color: "f97316" },
      { label: "Unsloth", color: "10b981" },
      { label: "OpenEnv", color: "16a34a" },
      { label: "Sentence Transformers", color: "e16737" },
      { label: "Matplotlib", logo: "matplotlib", color: "11557c" },
      { label: "Seaborn", color: "4c72b0" },
      { label: "Pillow", logo: "python", color: "3776ab" },
    ],
    note: "supervised / unsupervised learning, rl, deep learning, llm basics, finetuning, peft, quantization, rag, agentic systems, mcp tooling, encoders, decoders, rnns, and the messy experimental tooling around them.",
  },
  {
    glyph: "CODE",
    title: "languages + formats",
    subtitle: "stuff used to express models, systems, and simulations.",
    badges: [
      { label: "Python", logo: "python", color: "3776ab", hot: true },
      { label: "C/C++", logo: "cplusplus", color: "00599c" },
      { label: "JavaScript", logo: "javascript", color: "f7df1e", logoColor: "000000" },
      { label: "Rust", logo: "rust", color: "ce422b" },
      { label: "MATLAB", logo: "mathworks", color: "e16737" },
      { label: "Bash", logo: "gnubash", color: "4eaa25" },
      { label: "npm", logo: "npm", color: "cb3837" },
      { label: "URDF", color: "cc8833" },
      { label: "HTML", logo: "html5", color: "e34f26" },
      { label: "CSS", logo: "css3", color: "1572b6" },
      { label: "MJCF", color: "a855f7" },
    ],
  },
  {
    glyph: "BOT",
    title: "robotics / sim / embedded",
    subtitle: "simulators, control intuition, and hardware-side basics.",
    badges: [
      { label: "MuJoCo", color: "3c4f65", hot: true },
      { label: "Simulink", color: "f2a900", logoColor: "000000" },
      { label: "ROS", logo: "ros", color: "22314e" },
      { label: "Arduino", logo: "arduino", color: "00878f" },
      { label: "Raspberry Pi", logo: "raspberrypi", color: "a22846" },
      { label: "Simscape Multibody", color: "f2a900", logoColor: "000000" },
    ],
  },
  {
    glyph: "SYS",
    title: "infra / dev / testing",
    subtitle: "the workbench around experiments and deployment.",
    badges: [
      { label: "Git", logo: "git", color: "f05032" },
      { label: "GitHub", logo: "github", color: "181717" },
      { label: "GitHub Actions", logo: "githubactions", color: "2088ff" },
      { label: "CI/CD", color: "0284c7" },
      { label: "Docker", logo: "docker", color: "2496ed" },
      { label: "WSL", logo: "windows", color: "0078d4" },
      { label: "Tailscale", logo: "tailscale", color: "24253f" },
      { label: "pytest", logo: "pytest", color: "0a9edc", logoColor: "000000" },
      { label: "doctest", color: "6b21a8" },
      { label: "Google Test", logo: "google", color: "4285f4", logoColor: "000000" },
      { label: "Google Benchmarks", logo: "google", color: "34a853" },
      { label: "Jupyter", logo: "jupyter", color: "f37626", logoColor: "000000" },
      { label: "Colab", logo: "googlecolab", color: "f9ab00", logoColor: "000000" },
      { label: "Parallax", color: "cc8833", logoColor: "000000" },
      { label: "Cloudflare", logo: "cloudflare", color: "f38020" },
      { label: "Google Search Console", logo: "google", color: "4285f4", logoColor: "000000" },
      { label: "Bing Webmaster", color: "008373" },
      { label: "DNS", color: "2c3e50" },
    ],
    note: "also spent a good chunk of time on blockchain architecture, dapps, daos, and tokenomics. had its time, taught a lot, not the center of gravity right now.",
  },
  {
    glyph: "WEB",
    title: "web / fullstack",
    subtitle: "frontends, backends, and the glue between them.",
    badges: [
      { label: "Next.js", logo: "nextdotjs", color: "000000" },
      { label: "Node.js", logo: "nodedotjs", color: "339933" },
      { label: "FastAPI", logo: "fastapi", color: "009688" },
      { label: "shadcn", color: "ffffff", logoColor: "000000" },
      { label: "Three.js", logo: "threedotjs", color: "000000" },
      { label: "WebSocket", logo: "websocket", color: "0153be" },
      { label: "Chrome Extensions", logo: "googlechrome", color: "4285f4", logoColor: "ffffff" },
    ],
  },
  {
    glyph: "DATA",
    title: "cloud / data / compute",
    subtitle: "hosting, databases, and services around deployment.",
    badges: [
      { label: "AWS", logo: "amazonwebservices", color: "232f3e", logoColor: "ff9900" },
      { label: "Vercel", logo: "vercel", color: "000000" },
      { label: "Modal", logo: "modal", color: "1b1b1b" },
      { label: "Supabase", logo: "supabase", color: "3ecf8e" },
      { label: "PostgreSQL", logo: "postgresql", color: "4169e1" },
      { label: "Redis", logo: "redis", color: "dc382d" },
      { label: "HF Jobs", logo: "huggingface", color: "ffcc00", logoColor: "000000" },
      { label: "Sentry", logo: "sentry", color: "362d59" },
    ],
  },
];

function skillBadgeHtml(item) {
  return renderSkillBadge(item, escapeHtml, escapeAttr);
}

function stackBoardHtml(options = {}) {
  const headingTag = options.headingLevel === 3 ? "h3" : "h2";
  const cards = STACK_CARDS.map((card) => {
    const badges = card.badges.map(skillBadgeHtml).join("\n              ");
    const noteHtml = card.note ? `<p>${escapeHtml(card.note)}</p>` : "";
    return `<article class="stack-card">
            <div class="stack-card-head">
              <span class="stack-glyph">${escapeHtml(card.glyph)}</span>
              <div>
                <${headingTag}>${escapeHtml(card.title)}</${headingTag}>
                <p>${escapeHtml(card.subtitle)}</p>
              </div>
            </div>
            <div class="shield-row">${badges}</div>
            ${noteHtml}
          </article>`;
  }).join("\n\n          ");

  return `<div class="stack-board" aria-label="skill stack">
          ${cards}
        </div>

        <p class="stack-note">
          still not treating this as a certificate wall. skills are weird, they
          decay, improve, and change shape. judge me more by projects, writeups,
          and a conversation.
        </p>`;
}

function homepageStackPanelHtml() {
  return `<section
            class="tab-panel"
            id="panel-stack"
            role="tabpanel"
            aria-labelledby="tab-stack"
            hidden
          >
            <p class="panel-label">stack</p>
            <div class="panel-head">
              <h2>skill tree / sub stuff</h2>
              <p>
                this section is something ive always struggled with, when
                exactly could one call that they have acquired a certain skill,
                im sure the field keeps evolving... so its better to judge me by
                having a talk. also what if i learned something but forgot it,
                or learned it but cannot apply it.
              </p>
            </div>

            ${stackBoardHtml({ headingLevel: 3 })}
          </section>`;
}

module.exports = { STACK_CARDS, stackBoardHtml, homepageStackPanelHtml };
