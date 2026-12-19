import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { TERMINAL_TOOLS, TerminalTool } from '../data/portfolio';

interface AgentTurn {
  id: number;
  prompt: string;
  steps: string[];
  answer: string;
  points?: string[];
  toolSlug?: string;
}

interface ShellEntry {
  id: number;
  cmd: string;
  output: string[];
  bad?: boolean;
}

function PixelMascot() {
  return (
    <svg className="bn-pal" viewBox="0 0 24 17" shapeRendering="crispEdges" aria-hidden="true">
      <g transform="translate(3 0)">
        <rect x="4" y="0" width="8" height="1" fill="#f1f4f6" />
        <rect x="4" y="1" width="1" height="1" fill="#f1f4f6" />
        <rect x="5" y="1" width="4" height="1" fill="#12b1f0" />
        <rect x="9" y="1" width="3" height="1" fill="#f1f4f6" />
        <rect x="4" y="2" width="8" height="1" fill="#f1f4f6" />
        <rect x="1" y="3" width="14" height="1" fill="#ffe00d" />
        <rect x="0" y="4" width="16" height="10" fill="#ffe00d" />
        <rect x="4" y="8" width="8" height="1" fill="#1d1d25" />
        <rect x="1" y="8" width="2" height="1" fill="#ec0d80" />
        <rect x="13" y="8" width="2" height="1" fill="#ec0d80" />
        <g className="bn-eyes" fill="#1d1d25">
          <rect x="5" y="5" width="2" height="2" />
          <rect x="11" y="5" width="2" height="2" />
        </g>
      </g>
      <g transform="translate(0 13)">
        <rect x="0" y="1" width="23" height="2" fill="#ec0d80" />
        <rect x="3" y="3" width="16" height="1" fill="#12b1f0" />
      </g>
    </svg>
  );
}

export default function TerminalSection() {
  const [selectedTool, setSelectedTool] = useState<TerminalTool>(TERMINAL_TOOLS[1]); // Stream Guard default
  const [activeTab, setActiveTab] = useState<'mishab' | 'zsh'>('mishab');

  // Agent tab state
  const [agentInput, setAgentInput] = useState('');
  const [turns, setTurns] = useState<AgentTurn[]>([
    {
      id: 1,
      prompt: 'Tell me about your AI & Full-Stack workflow',
      steps: ['read_profile("sujon")', 'inspect_stack("Full-Stack + WordPress + AI")'],
      answer:
        'Sujon combines 3+ years of Senior WordPress & Frontend engineering with Claude, Google Gemini, ChatGPT, and Google Antigravity to build fast, conversion-focused websites and AI-powered web apps.',
      points: [
        'Full-Stack: React, Next.js, TypeScript, HTML5, CSS3, JavaScript',
        'WordPress: Elementor Pro, WooCommerce, Crocoblock, JetEngine, ACF',
        'AI: Claude, Google Gemini, ChatGPT, Google Antigravity',
      ],
      toolSlug: 'ai-workflow-copilot',
    },
  ]);

  // Zsh tab state
  const [zshInput, setZshInput] = useState('');
  const [zshHistory, setZshHistory] = useState<ShellEntry[]>([
    {
      id: 1,
      cmd: 'neofetch',
      output: [
        'sujon@dhaka-workstation',
        'Role: Full-Stack Web Developer & AI Expert',
        'Stack: React · Next.js · WordPress · Elementor Pro · WooCommerce',
        'AI: Claude · Google Gemini · ChatGPT · Google Antigravity',
        'Type `help` for available commands.',
      ],
    },
  ]);
  const [cmdHist, setCmdHist] = useState<string[]>(['neofetch']);
  const [histIdx, setHistIdx] = useState(-1);

  const scrRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrRef.current) {
      scrRef.current.scrollTop = scrRef.current.scrollHeight;
    }
  }, [turns, zshHistory, activeTab]);

  const askAboutTool = (tool: TerminalTool) => {
    setSelectedTool(tool);
    setActiveTab('mishab');
    setTurns((prev) => [
      ...prev,
      {
        id: Date.now(),
        prompt: `Tell me about ${tool.name}`,
        steps: [`read_project("${tool.id}")`, `check_stack("${tool.stack}")`],
        answer: tool.summary,
        points: tool.highlights,
        toolSlug: tool.slug,
      },
    ]);
  };

  const handleAgentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = agentInput.trim();
    if (!q) return;
    setAgentInput('');

    const lower = q.toLowerCase();
    const matchedTool = TERMINAL_TOOLS.find(
      (t) => lower.includes(t.name.toLowerCase()) || lower.includes(t.id)
    );

    if (matchedTool) {
      askAboutTool(matchedTool);
      return;
    }

    if (lower.includes('help') || lower.includes('what')) {
      setTurns((prev) => [
        ...prev,
        {
          id: Date.now(),
          prompt: q,
          steps: ['list_tools()', 'load_profile("sujon")'],
          answer:
            'Ask me about any of Sujon’s capabilities (AI Copilot, WooCommerce Engine, Figma to Web, Site Care & DNS, API & Forms), his tech stack, or how to get in touch.',
          points: TERMINAL_TOOLS.map((t) => `${t.name} — ${t.tagline}`),
        },
      ]);
      return;
    }

    if (lower.includes('contact') || lower.includes('hire') || lower.includes('email')) {
      setTurns((prev) => [
        ...prev,
        {
          id: Date.now(),
          prompt: q,
          steps: ['get_contact_channels()'],
          answer: 'You can reach Sujon directly by email or WhatsApp:',
          points: [
            'Email: sujonofficial3090@gmail.com',
            'WhatsApp / Phone: +880 1942-843090',
            'Location: Banasree, Rampura, Dhaka, Bangladesh',
          ],
        },
      ]);
      return;
    }

    setTurns((prev) => [
      ...prev,
      {
        id: Date.now(),
        prompt: q,
        steps: [`search_portfolio("${q}")`],
        answer:
          'Sujon builds full-stack web apps (React, Next.js, TypeScript), dynamic WordPress & WooCommerce platforms (Elementor Pro, JetEngine, ACF), and AI-assisted workflows (Claude, Gemini, ChatGPT, Antigravity).',
        points: [
          '3+ years of experience with international clients & agencies',
          'Try clicking any tool button on the left or switch to the zsh tab',
        ],
      },
    ]);
  };

  const handleZshSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = zshInput.trim();
    if (!raw) return;
    setZshInput('');
    setCmdHist((prev) => [...prev, raw]);
    setHistIdx(-1);

    const [cmd, ...args] = raw.split(/\s+/);
    const arg = args.join(' ').toLowerCase();

    let output: string[] = [];
    let bad = false;

    switch (cmd.toLowerCase()) {
      case 'help':
        output = [
          'Available commands:',
          '  help          Show this help message',
          '  ls            List open-source tools & projects',
          '  cat <tool>    Inspect a tool (e.g. cat forge-studio)',
          '  whoami        Developer info',
          '  skills        Core tech stack',
          '  contact       Email, WhatsApp & GitHub',
          '  neofetch      System & stack summary',
          '  clear         Clear terminal output',
        ];
        break;
      case 'ls':
        output = TERMINAL_TOOLS.map((t) => `${t.id.padEnd(16)} [${t.stack}]`);
        break;
      case 'whoami':
        output = ['MD Sujon Mia (Sujon) — Full-Stack Web Developer & AI Expert · Dhaka, Bangladesh'];
        break;
      case 'skills':
        output = [
          'Full-Stack : React, Next.js, TypeScript, HTML5, CSS3, JavaScript, Tailwind',
          'WordPress  : Elementor Pro, WooCommerce, Crocoblock, JetEngine, ACF, CPT',
          'AI & Auto  : Claude, Google Gemini, ChatGPT, Google Antigravity, Workflows',
          'DevOps     : cPanel, Domain, DNS, SSL, Speed Optimization, On-Page SEO',
        ];
        break;
      case 'contact':
        output = [
          'Email    : sujonofficial3090@gmail.com',
          'WhatsApp : +880 1942-843090',
          'Location : Banasree, Rampura, Dhaka, Bangladesh',
          'Web      : https://sujon-portfolio.vercel.app',
        ];
        break;
      case 'neofetch':
        output = [
          'sujon@dhaka-workstation',
          'Role: Full-Stack Web Developer & AI Expert',
          'Experience: 3+ Years · International Clients & Agencies',
          'Toolkit: 39 technologies',
        ];
        break;
      case 'cat': {
        const found = TERMINAL_TOOLS.find((t) => t.id === arg || t.name.toLowerCase() === arg);
        if (found) {
          output = [
            `# ${found.name} — ${found.tagline}`,
            `Stack: ${found.stack}`,
            `Repo : ${found.repo}`,
            '',
            found.summary,
          ];
        } else {
          bad = true;
          output = [`cat: ${arg || '<missing>'}: No such tool. Try: ls`];
        }
        break;
      }
      case 'clear':
        setZshHistory([]);
        return;
      default:
        bad = true;
        output = [`zsh: command not found: ${cmd}. Type 'help' for commands.`];
    }

    setZshHistory((prev) => [...prev, { id: Date.now(), cmd: raw, output, bad }]);
  };

  const handleZshKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHist.length === 0) return;
      const nextIdx = histIdx === -1 ? cmdHist.length - 1 : Math.max(0, histIdx - 1);
      setHistIdx(nextIdx);
      setZshInput(cmdHist[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx === -1) return;
      if (histIdx >= cmdHist.length - 1) {
        setHistIdx(-1);
        setZshInput('');
      } else {
        const nextIdx = histIdx + 1;
        setHistIdx(nextIdx);
        setZshInput(cmdHist[nextIdx]);
      }
    }
  };

  return (
    <div className="term shell">
      <div className="term-text">
        <h2>When the tool doesn’t exist, I write it.</h2>
        <p className="lead">
          A laptop that charges to 100% and cooks itself. A live stream that goes silent while
          nobody is looking. These started as my own problems and ended up as free software on
          GitHub.
        </p>

        <div className="term-btns" role="group" aria-label="Read about a tool">
          {TERMINAL_TOOLS.map((tool) => (
            <button
              key={tool.id}
              type="button"
              aria-pressed={selectedTool.id === tool.id}
              onClick={() => askAboutTool(tool)}
            >
              {tool.name}
            </button>
          ))}
        </div>

        <Link className="text-link" to={`/work/${selectedTool.slug}`}>
          See {selectedTool.name} in full
        </Link>
      </div>

      <div className="win">
        <div className="win-bar">
          <span className="win-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <div role="tablist" aria-label="Terminal tabs">
            <button
              type="button"
              role="tab"
              id="tab-mishab"
              aria-selected={activeTab === 'mishab'}
              aria-controls="pane-mishab"
              onClick={() => setActiveTab('mishab')}
            >
              sujon
            </button>
            <button
              type="button"
              role="tab"
              id="tab-zsh"
              aria-selected={activeTab === 'zsh'}
              aria-controls="pane-zsh"
              onClick={() => setActiveTab('zsh')}
            >
              zsh
            </button>
          </div>
        </div>

        {/* MISHAB AGENT PANE */}
        <div
          className="pane"
          role="tabpanel"
          id="pane-mishab"
          aria-labelledby="tab-mishab"
          hidden={activeTab !== 'mishab'}
        >
          <div ref={activeTab === 'mishab' ? scrRef : undefined} className="scr ag">
            <div className="bn">
              <div>
                <p>Welcome to</p>
                <svg className="bn-title" viewBox="-2 -2 454 109" role="img" aria-label="Sujon">
                  {[
                    { key: 'outline', isBase: true },
                    { key: 'yellow', fill: '#ffe00d' },
                    { key: 'magenta', fill: '#ec0d80' },
                    { key: 'cyan', fill: '#12b1f0' },
                  ].map((layer) => {
                    const rects = [
                      // S
                      [10, 0, 60, 19], [0, 19, 20, 19], [10, 38, 50, 19], [50, 57, 20, 19], [0, 76, 60, 19],
                      // U
                      [90, 0, 20, 19], [140, 0, 20, 19], [90, 19, 20, 19], [140, 19, 20, 19],
                      [90, 38, 20, 19], [140, 38, 20, 19], [90, 57, 20, 19], [140, 57, 20, 19], [100, 76, 50, 19],
                      // J
                      [230, 0, 20, 19], [230, 19, 20, 19], [230, 38, 20, 19], [180, 57, 20, 19], [230, 57, 20, 19], [190, 76, 50, 19],
                      // O
                      [280, 0, 50, 19], [270, 19, 20, 19], [320, 19, 20, 19], [270, 38, 20, 19], [320, 38, 20, 19],
                      [270, 57, 20, 19], [320, 57, 20, 19], [280, 76, 50, 19],
                      // N
                      [360, 0, 20, 19], [410, 0, 20, 19], [360, 19, 30, 19], [410, 19, 20, 19],
                      [360, 38, 20, 19], [380, 38, 20, 19], [410, 38, 20, 19],
                      [360, 57, 20, 19], [400, 57, 30, 19], [360, 76, 20, 19], [410, 76, 20, 19],
                    ];
                    if (layer.isBase) {
                      return (
                        <g key={layer.key} transform="translate(8 8)">
                          {rects.map(([x, y, w, h], idx) => (
                            <rect key={`s-${idx}`} x={x} y={y} width={w} height={h} fill="none" stroke="#fff" strokeWidth="3" />
                          ))}
                          {rects.map(([x, y, w, h], idx) => (
                            <rect key={`f-${idx}`} x={x} y={y} width={w} height={h} fill="#1d1d25" />
                          ))}
                        </g>
                      );
                    }
                    return (
                      <g key={layer.key} fill={layer.fill} shapeRendering="crispEdges">
                        {rects.map(([x, y, w, h], idx) => (
                          <rect key={idx} x={x} y={y} width={w} height={h} />
                        ))}
                      </g>
                    );
                  })}
                </svg>
                <p className="dim">Interactive CLI · Dhaka, Bangladesh</p>
              </div>
              <PixelMascot />
            </div>

            <ul className="ag-hi">
              <li>Pick a capability on the left, or ask a question below.</li>
              <li>Switch to the zsh tab for a real command prompt.</li>
            </ul>

            <div className="ag-try">
              <button
                type="button"
                onClick={() =>
                  askAboutTool(TERMINAL_TOOLS[0])
                }
              >
                How do you use Claude, Gemini &amp; Antigravity?
              </button>
              <button
                type="button"
                onClick={() => askAboutTool(TERMINAL_TOOLS[1])}
              >
                Tell me about your WooCommerce &amp; JetEngine work
              </button>
            </div>

            {turns.map((turn) => (
              <div key={turn.id} className="ag-turn">
                <div className="ag-me">{turn.prompt}</div>
                {turn.steps.map((s, idx) => (
                  <div key={idx} className="ag-step" data-ok="true">
                    {s}
                  </div>
                ))}
                <div className="ag-say">{turn.answer}</div>
                {turn.points && (
                  <div className="ag-more">
                    <ul className="ag-points">
                      {turn.points.map((pt, idx) => (
                        <li key={idx}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}

            <form className="ag-box" onSubmit={handleAgentSubmit}>
              <span style={{ color: 'var(--accent)' }}>&gt;</span>
              <input
                type="text"
                value={agentInput}
                onChange={(e) => setAgentInput(e.target.value)}
                placeholder="Ask about a tool, stack, or contact..."
                aria-label="Ask mishab CLI"
              />
            </form>
            <div className="ag-status">
              <span>ready · 28 projects indexed</span>
              <button type="button" onClick={() => setTurns([])}>
                clear
              </button>
            </div>
          </div>
        </div>

        {/* ZSH PANE */}
        <div
          className="pane"
          role="tabpanel"
          id="pane-zsh"
          aria-labelledby="tab-zsh"
          hidden={activeTab !== 'zsh'}
        >
          <div ref={activeTab === 'zsh' ? scrRef : undefined} className="scr sh">
            <div className="sh-fetch">
              <PixelMascot />
              <div>
                <dl>
                  <div>
                    <dt>user</dt>
                    <dd>sujon@dhaka</dd>
                  </div>
                  <div>
                    <dt>role</dt>
                    <dd>Full-Stack &amp; AI Expert</dd>
                  </div>
                  <div>
                    <dt>stack</dt>
                    <dd>React · WP · Woo · AI</dd>
                  </div>
                  <div>
                    <dt>web</dt>
                    <dd>sujon-portfolio.vercel.app</dd>
                  </div>
                </dl>
                <p className="sh-inks" aria-hidden="true">
                  <i /><i /><i /><i /><i /><i />
                </p>
              </div>
            </div>

            {zshHistory.map((entry) => (
              <div key={entry.id} className="sh-out">
                <p className="sh-me">
                  <span className="sh-dir">~/sujon </span>
                  <span className="sh-arrow" data-bad={entry.bad ? 'true' : undefined}>
                    ❯{' '}
                  </span>
                  {entry.cmd}
                </p>
                {entry.output.map((line, i) => (
                  <p key={i} className="dim">
                    {line}
                  </p>
                ))}
              </div>
            ))}

            <form onSubmit={handleZshSubmit}>
              <label htmlFor="zsh-cmd">
                <span className="sh-dir">~/sujon </span>
                <span className="sh-arrow">❯</span>
              </label>
              <div className="sh-in">
                <input
                  id="zsh-cmd"
                  type="text"
                  value={zshInput}
                  onChange={(e) => setZshInput(e.target.value)}
                  onKeyDown={handleZshKeyDown}
                  placeholder="type 'help' or 'ls'..."
                  autoComplete="off"
                  spellCheck={false}
                />
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
