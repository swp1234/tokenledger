/* TokenLedger Hidden Reasoning & Extended Thinking Token Cost Calculator */
(function () {
  'use strict';
  var E = window.TokenLedgerEngine;
  var UI = window.TokenLedgerUI;
  if (!E || !UI) return;

  function $(id) { return document.getElementById(id); }

  function initSelect() {
    var sel = $('rtModel');
    if (sel && !sel.options.length) {
      E.MODELS.forEach(function (m) {
        var o = document.createElement('option');
        o.value = m.id;
        o.textContent = m.name + ' ($' + m.input + '/$' + m.output + ')';
        if (m.id === 'o3') o.selected = true;
        sel.appendChild(o);
      });
    }
  }

  function render() {
    $('rtCacheVal').textContent = ($('rtCache').value || '50') + '%';
    $('rtAdaptVal').textContent = ($('rtAdapt').value || '65') + '%';
    var res = E.calcReasoningTokenBudget({
      modelId: $('rtModel').value || 'o3',
      dailyReqs: Number($('rtReqs').value) || 2500,
      inputTokens: Number($('rtInTok').value) || 3000,
      visibleOutTokens: Number($('rtOutTok').value) || 700,
      thinkingTokens: Number($('rtThinkTok').value),
      cacheHitRate: Number($('rtCache').value),
      adaptiveLowPct: Number($('rtAdapt').value)
    });

    $('kpiRtMonthly').textContent = E.formatUsd(res.monthlyCost) + '/mo';
    $('kpiRtMonthlySub').textContent = res.model.name + ' total bill';
    $('kpiRtHidden').textContent = E.formatUsd(res.hiddenMonthlyCost) + '/mo';
    $('kpiRtHiddenSub').textContent = res.hiddenSharePct.toFixed(1) + '% of bill is hidden thinking';
    $('kpiRtMult').textContent = res.thinkingMultiplier.toFixed(1) + 'x';
    $('kpiRtMultSub').textContent = 'Hidden-to-visible output ratio';
    $('kpiRtSave').textContent = E.formatUsd(res.annualAdaptiveSavings) + '/yr';
    $('kpiRtSaveSub').textContent = 'Adaptive Low/High effort routing';

    var body = $('rtTableBody');
    if (body) {
      body.innerHTML = '';
      res.comparison.forEach(function (row) {
        var tr = document.createElement('tr');
        tr.innerHTML = '<td><strong>' + row.name + '</strong> <span class="kpi-sub">(' + row.provider + ')</span></td>' +
          '<td class="num">$' + row.outputRate.toFixed(2) + '/1M</td>' +
          '<td class="num">' + E.formatUsd(row.hiddenMonthly) + '/mo</td>' +
          '<td class="num">' + row.hiddenSharePct.toFixed(1) + '%</td>' +
          '<td class="num"><strong>' + E.formatUsd(row.monthly) + '/mo</strong></td>';
        body.appendChild(tr);
      });
    }
    return res;
  }

  function init() {
    initSelect();
    ['rtModel', 'rtReqs', 'rtInTok', 'rtOutTok', 'rtThinkTok', 'rtCache', 'rtAdapt'].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.addEventListener('input', render);
      el.addEventListener('change', render);
    });
    window.addEventListener('tl:currency-change', render);
    var btn = $('btnRtCopyMd');
    if (btn) {
      btn.addEventListener('click', function () {
        var r = render();
        var md = '# Reasoning & Extended Thinking Budget (' + r.model.name + ')\n\n' +
          '- Total Monthly Spend: **' + E.formatUsd(r.monthlyCost) + '/mo**\n' +
          '- Hidden Thinking Token Tax: **' + E.formatUsd(r.hiddenMonthlyCost) + '/mo (' + r.hiddenSharePct.toFixed(1) + '%)**\n' +
          '- Adaptive Effort Routing Savings: **' + E.formatUsd(r.annualAdaptiveSavings) + '/yr**\n';
        UI.copyText(md, 'Reasoning Token Budget Markdown copied');
      });
    }
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
