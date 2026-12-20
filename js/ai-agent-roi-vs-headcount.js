/* TokenLedger AI Agent API Cost vs Human FTE Headcount ROI Calculator */
(function () {
  'use strict';
  var E = window.TokenLedgerEngine;
  var UI = window.TokenLedgerUI;
  if (!E || !UI) return;

  function $(id) { return document.getElementById(id); }

  function initSelect() {
    var sel = $('roiModel');
    if (sel && !sel.options.length) {
      E.MODELS.forEach(function (m) {
        var o = document.createElement('option');
        o.value = m.id;
        o.textContent = m.name + ' ($' + m.input + '/$' + m.output + ')';
        if (m.id === 'claude-sonnet-4.5') o.selected = true;
        sel.appendChild(o);
      });
    }
  }

  function render() {
    $('roiAutoVal').textContent = ($('roiAuto').value || '65') + '%';
    $('roiCacheVal').textContent = ($('roiCache').value || '65') + '%';
    var res = E.calcAgentRoiVsFte({
      modelId: $('roiModel').value || 'claude-sonnet-4.5',
      monthlyTasks: Number($('roiTasks').value) || 12000,
      minsPerTaskHuman: Number($('roiMins').value) || 14,
      fteHourlyCost: Number($('roiHourly').value) || 42,
      automationRatePct: Number($('roiAuto').value),
      tokensInPerTask: Number($('roiInTok').value) || 8500,
      tokensOutPerTask: Number($('roiOutTok').value) || 1200,
      cacheHitRate: Number($('roiCache').value),
      engSetupCost: Number($('roiSetup').value) || 0,
      engMaintMonthly: Number($('roiMaint').value) || 0
    });

    $('kpiRoiHuman').textContent = E.formatUsd(res.humanMonthlyCost) + '/mo';
    $('kpiRoiHumanSub').textContent = res.fteEquivalent.toFixed(1) + ' full-time FTE equivalent';
    $('kpiRoiAi').textContent = E.formatUsd(res.aiTotalMonthlyCost) + '/mo';
    $('kpiRoiAiSub').textContent = 'API ' + E.formatUsd(res.aiApiMonthlyCost) + ' + Maint';
    $('kpiRoiNet').textContent = E.formatUsd(res.annualNetSavings) + '/yr';
    $('kpiRoiNetSub').textContent = E.formatUsd(res.netMonthlySavings) + '/mo net savings';
    $('kpiRoiPayback').textContent = res.paybackMonths >= 999 ? 'N/A' : (res.paybackMonths.toFixed(1) + ' mo');
    $('kpiRoiPaybackSub').textContent = 'Year-1 ROI: ' + Math.round(res.year1RoiPct) + '% · BE: ' + res.breakEvenAutomationPct.toFixed(1) + '%';

    var body = $('roiTableBody');
    if (body) {
      body.innerHTML = '';
      res.scenarios.forEach(function (s, idx) {
        var tr = document.createElement('tr');
        tr.innerHTML = '<td><strong>' + s.label + '</strong>' + (idx === 1 ? ' <span class="tl-badge best">Active</span>' : '') + '</td>' +
          '<td class="num">' + E.formatInt(s.autoTasks) + '</td>' +
          '<td class="num">' + E.formatUsd(s.aiTotalMonthly) + '/mo</td>' +
          '<td class="num"><strong>' + E.formatUsd(s.netMonthlySavings) + '/mo</strong></td>' +
          '<td class="num">' + (s.paybackMonths >= 999 ? 'N/A' : s.paybackMonths.toFixed(1) + ' mo') + '</td>';
        body.appendChild(tr);
      });
    }
    return res;
  }

  function init() {
    initSelect();
    ['roiModel', 'roiTasks', 'roiMins', 'roiHourly', 'roiAuto', 'roiInTok', 'roiOutTok', 'roiCache', 'roiSetup', 'roiMaint'].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.addEventListener('input', render);
      el.addEventListener('change', render);
    });
    window.addEventListener('tl:currency-change', render);

    var btnMd = $('btnRoiCopyMd');
    if (btnMd) {
      btnMd.addEventListener('click', function () {
        var r = render();
        var lines = [
          '## AI Agent vs. Human Headcount ROI Business Case (TokenLedger)',
          'Model: **' + r.model.name + '** · FTE Baseline: **' + r.fteEquivalent.toFixed(1) + ' FTE (' + E.formatUsd(r.humanMonthlyCost) + '/mo)** · Net Annual Savings: **' + E.formatUsd(r.annualNetSavings) + '/yr** · Payback: **' + (r.paybackMonths >= 999 ? 'N/A' : r.paybackMonths.toFixed(1) + ' mo') + '**',
          '',
          '| Rollout Scenario | Automated Tasks/Mo | Total AI Cost | Net Monthly Savings | Payback |',
          '|---|---:|---:|---:|---:|'
        ].concat(r.scenarios.map(function (s) {
          return '| ' + s.label + ' | ' + E.formatInt(s.autoTasks) + ' | ' + E.formatUsd(s.aiTotalMonthly) + '/mo | ' + E.formatUsd(s.netMonthlySavings) + '/mo | ' + (s.paybackMonths >= 999 ? 'N/A' : s.paybackMonths.toFixed(1) + ' mo') + ' |';
        }));
        UI.copyText(lines.join('\n'), 'CFO Agent ROI Markdown copied');
      });
    }
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
