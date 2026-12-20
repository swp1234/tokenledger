/* TokenLedger Shared UI Shell — Theme toggle, Export (CSV/JSON/Print), Toast & Curated Technical Stack */
(function () {
  'use strict';

  var THEME_KEY = 'tl_theme_v1';
  var CUR_KEY = 'tl_currency_v1';

  function initCurrency() {
    var E = window.TokenLedgerEngine;
    var sel = document.getElementById('tlCurrencySelect');
    var saved = 'USD';
    try { saved = localStorage.getItem(CUR_KEY) || 'USD'; } catch (_) {}
    if (E && E.setCurrency) E.setCurrency(saved);
    if (sel) {
      sel.value = saved;
      sel.addEventListener('change', function () {
        var next = sel.value;
        try { localStorage.setItem(CUR_KEY, next); } catch (_) {}
        if (E && E.setCurrency) E.setCurrency(next);
        window.dispatchEvent(new CustomEvent('tl:currency-change', { detail: { currency: next } }));
        // Re-trigger inputs on current workspace so every calculator re-renders immediately
        var firstInput = document.querySelector('main input, main select, main textarea');
        if (firstInput) firstInput.dispatchEvent(new Event('input', { bubbles: true }));
        if (firstInput) firstInput.dispatchEvent(new Event('change', { bubbles: true }));
        showToast('Display currency switched to ' + next);
      });
    }
  }

  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    var btn = document.getElementById('tlThemeToggle');
    if (btn) btn.textContent = t === 'light' ? 'Dark' : 'Light';
  }

  function initTheme() {
    var saved = 'dark';
    try { saved = localStorage.getItem(THEME_KEY) || 'dark'; } catch (_) {}
    applyTheme(saved);
    var btn = document.getElementById('tlThemeToggle');
    if (btn) {
      btn.addEventListener('click', function () {
        var next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        try { localStorage.setItem(THEME_KEY, next); } catch (_) {}
        applyTheme(next);
      });
    }
  }

  function showToast(msg) {
    var el = document.getElementById('tlToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'tlToast';
      el.className = 'tl-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.classList.remove('show'); }, 2200);
  }

  function downloadFile(filename, content, mime) {
    var blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(successMsg || 'Copied to clipboard');
      }).catch(function () {
        showToast('Copy unavailable in this browser context');
      });
    }
  }

  function csvCell(v) {
    var s = String(v == null ? '' : v);
    if (/[",\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function rowsToCsv(headers, rows) {
    var lines = [headers.map(csvCell).join(',')];
    for (var i = 0; i < rows.length; i++) {
      lines.push(rows[i].map(csvCell).join(','));
    }
    return lines.join('\n');
  }

  function initEmbedMode() {
    try {
      if (new URLSearchParams(window.location.search).get('embed') === '1') {
        document.documentElement.classList.add('tl-embed-mode');
      }
    } catch (_) {}
  }

  window.TokenLedgerUI = {
    showToast: showToast,
    downloadFile: downloadFile,
    copyText: copyText,
    rowsToCsv: rowsToCsv
  };

  var CMD_ITEMS = [
    { t: '48-Model Live Cost Estimator', u: '/', k: 'home pricing gpt-5 gpt-4o grok 4 claude 4.5 3.7 3.5 gemini 2.5 2.0 deepseek qwen 3 32b nova micro mistral codestral cohere llama 3.3' },
    { t: 'AI Agent ROI vs. Human FTE Headcount', u: '/tools/ai-agent-roi-vs-headcount', k: 'agent roi headcount fte cfo business case payback automation savings' },
    { t: 'LLM Spend Cap & Runaway-Loop Circuit Breaker', u: '/tools/llm-budget-alert-circuit-breaker', k: 'budget cap alert quota circuit breaker runaway loop rate limit guard json' },
    { t: 'Sponsor TokenLedger & B2B Partnerships', u: '/sponsor', k: 'sponsor partner advertise b2b media kit dopabrain dopatools' },
    { t: 'Long-Session Context Compaction & Summary ROI', u: '/tools/llm-context-compaction-roi', k: 'context compaction rolling summary truncation long session agent memory 30 turn 60 turn' },
    { t: 'Enterprise PTU / GSU vs. Pay-As-You-Go Planner', u: '/tools/enterprise-ptu-vs-paygo', k: 'ptu gsu provisioned throughput azure openai bedrock vertex paygo enterprise reservation sla' },
    { t: 'AI Guardrail, PII & Safety Moderation Cost', u: '/tools/ai-guardrail-moderation-cost', k: 'guardrail moderation pii redaction bedrock guardrails azure content safety llama guard 3 compliance' },
    { t: 'Multi-Agent Orchestration & Swarm Cost', u: '/tools/multi-agent-orchestration-cost', k: 'multi agent swarm langgraph crewai autogen planner worker critic orchestration handoff' },
    { t: 'LLM Prompt Caching TTL & Write-Premium ROI', u: '/tools/llm-context-caching-roi', k: 'prompt caching ttl 5 min 1 hour write premium break-even anthropic gemini openai storage roi' },
    { t: 'LLM-as-a-Judge & CI Evaluation Budget', u: '/tools/ai-eval-judge-budget', k: 'evals llm as a judge ci cd regression rubric trace sampling promptfoo braintrust langsmith' },
    { t: 'Vector Database Cloud Cost Comparator', u: '/tools/vector-db-cost-calculator', k: 'vector db pinecone qdrant pgvector supabase weaviate turbopuffer embeddings rag hnsw' },
    { t: 'AI Coding Seat vs. BYOK API Calculator', u: '/tools/ai-coding-seat-vs-api', k: 'cursor copilot windsurf claude code max seat byok developer coding budget' },
    { t: 'LLM Latency, TTFT & Streaming UX Calculator', u: '/tools/llm-latency-ttft-calculator', k: 'latency ttft speed tok/s cerebras groq fireworks sla streaming' },
    { t: 'AI SaaS Pricing Tier & Credit-Pack Architect', u: '/tools/ai-pricing-tier-designer', k: 'pricing tier credits overage stripe saas margin packaging' },
    { t: 'GPU VRAM & KV-Cache Quantization Calculator', u: '/tools/gpu-vram-calculator', k: 'vram llama 70b deepseek q4 fp8 h100 4090' },
    { t: 'CFO Hybrid Caching + Batch + Cascade Waterfall', u: '/tools/batch-vs-realtime-router', k: 'cfo waterfall batch routing savings' },
    { t: 'Fine-Tuning vs. RAG vs. Prompt Caching 12-Month TCO', u: '/tools/fine-tune-vs-rag', k: 'lora sft rag vector adr' },
    { t: 'LLM Rate-Limit (RPM / TPM / Concurrency) Planner', u: '/tools/llm-rate-limit-planner', k: '429 tpm rpm tier little law failover' },
    { t: 'AI Agent Loop Burn Calculator (O(N²))', u: '/tools/agent-budget', k: 'agent turns snowball sliding window' },
    { t: 'MCP & Function-Calling Schema Tax Auditor', u: '/tools/mcp-schema-auditor', k: 'mcp claude code cursor json tools bloat' },
    { t: 'AI SaaS Gross Margin & Break-Even Simulator', u: '/tools/saas-margin', k: 'saas margin cogs stripe power user' },
    { t: 'RAG & Vector DB HNSW RAM TCO Planner', u: '/tools/rag-calculator', k: 'rag embedding chunks vector hnsw' },
    { t: 'Self-Hosted GPU vs. Cloud LLM API Break-Even', u: '/tools/self-host-vs-api', k: 'self host vllm gpu a100 h100 l40s' },
    { t: 'Voice, Vision & Multimodal Cost Studio', u: '/tools/multimodal-budget', k: 'realtime voice gemini live pdf ocr image' },
    { t: 'AI Startup Monthly Burn & Default-Alive Runway', u: '/tools/ai-runway', k: 'startup runway mrr burn cash' },
    { t: 'Prompt A/B Compression Cost Diff & GitHub CI Guard', u: '/tools/prompt-diff', k: 'prompt diff compression github action ci yaml' },
    { t: 'Context Window & JSON Schema Minifier Inspector', u: '/tools/token-inspector', k: 'token counter minify json context 128k 1m' },
    { t: 'Speech-to-Text (STT) & TTS Audio API Cost Calculator', u: '/tools/audio-transcription-cost', k: 'whisper deepgram assemblyai elevenlabs tts stt audio voice vad' },
    { t: 'AI Image & Video Generation Studio Budget Calculator', u: '/tools/image-video-gen-budget', k: 'flux imagen gpt-image veo sora runway kling image video gen' },
    { t: 'AWS Bedrock vs. Direct Anthropic API Comparison', u: '/compare/aws-bedrock-vs-direct-anthropic-api', k: 'aws bedrock anthropic enterprise' },
    { t: 'Public Machine-Readable Pricing API (JSON)', u: '/api/pricing.json', k: 'json api feed pricing' }
  ];

  function initCommandPalette() {
    var modal = null;
    function ensureModal() {
      if (modal) return modal;
      modal = document.createElement('div');
      modal.id = 'tlCmdModal';
      modal.className = 'tl-cmd-backdrop';
      modal.hidden = true;
      modal.innerHTML = '<div class="tl-cmd-dialog" role="dialog" aria-modal="true" aria-label="Quick Navigation">' +
        '<input id="tlCmdInput" class="tl-cmd-input" type="search" placeholder="Jump to calculator, VRAM, Bedrock, Rate-Limit... (Esc to close)" autocomplete="off">' +
        '<div id="tlCmdList" class="tl-cmd-list"></div></div>';
      document.body.appendChild(modal);
      var inp = modal.querySelector('#tlCmdInput');
      var list = modal.querySelector('#tlCmdList');

      function renderList(q) {
        var needle = String(q || '').trim().toLowerCase();
        var hits = CMD_ITEMS.filter(function (it) {
          return !needle || it.t.toLowerCase().indexOf(needle) !== -1 || it.k.indexOf(needle) !== -1;
        });
        list.innerHTML = hits.length
          ? hits.map(function (it) { return '<a class="tl-cmd-item" href="' + it.u + '"><strong>' + it.t + '</strong><span>' + it.u + '</span></a>'; }).join('')
          : '<div class="tl-cmd-empty">No matching TokenLedger workspace</div>';
      }

      inp.addEventListener('input', function () { renderList(inp.value); });
      modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
      renderList('');
      return modal;
    }

    function openModal() {
      var m = ensureModal();
      m.hidden = false;
      var inp = m.querySelector('#tlCmdInput');
      if (inp) { inp.value = ''; inp.dispatchEvent(new Event('input')); inp.focus(); }
    }
    function closeModal() {
      if (modal) modal.hidden = true;
    }

    var btn = document.getElementById('tlCmdOpen');
    if (btn) btn.addEventListener('click', openModal);
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === 'k') {
        e.preventDefault();
        if (modal && !modal.hidden) closeModal(); else openModal();
      } else if (e.key === 'Escape' && modal && !modal.hidden) {
        closeModal();
      }
    });
  }

  initEmbedMode();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { initTheme(); initCurrency(); initCommandPalette(); }, { once: true });
  } else {
    initTheme();
    initCurrency();
    initCommandPalette();
  }
})();
