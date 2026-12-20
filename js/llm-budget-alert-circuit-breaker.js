/* TokenLedger LLM Monthly Spend Cap & Runaway-Loop Circuit-Breaker Planner */
(function () {
  'use strict';
  var E = window.TokenLedgerEngine;
  var UI = window.TokenLedgerUI;
  if (!E || !UI) return;

  function $(id) { return document.getElementById(id); }

  function initSelect() {
    var sel = $('cbModel');
    if (sel && !sel.options.length) {
      E.MODELS.forEach(function (m) {
        var o = document.createElement('option');
        o.value = m.id;
        o.textContent = m.name + ' ($' + m.input + '/$' + m.output + ')';
        if (m.id === 'gpt-5-mini') o.selected = true;
        sel.appendChild(o);
      });
    }
  }

  function render() {
    $('cbCacheVal').textContent = ($('cbCache').value || '60') + '%';
    $('cbSoftVal').textContent = ($('cbSoft').value || '75') + '%';
    var res = E.calcBudgetCircuitBreaker({
      modelId: $('cbModel').value || 'gpt-5-mini',
      monthlyBudgetCap: Number($('cbBudget').value) || 5000,
      activeUsers: Number($('cbUsers').value) || 2000,
      avgInTok: Number($('cbInTok').value) || 3500,
      avgOutTok: Number($('cbOutTok').value) || 650,
      cacheHitRate: Number($('cbCache').value),
      maxLoopsPerReq: Number($('cbLoops').value) || 12,
      softAlertPct: Number($('cbSoft').value)
    });

    $('kpiCbQuota').textContent = E.formatInt(res.maxReqsPerUserDay) + ' req/d';
    $('kpiCbQuotaSub').textContent = E.formatInt(res.maxReqsPerUserMo) + ' req/user/mo safe ceiling';
    $('kpiCbSoft').textContent = E.formatUsd(res.softAlertUsd);
    $('kpiCbSoftSub').textContent = 'Degrade to mini + Slack alert';
    $('kpiCbHourly').textContent = E.formatUsd(res.hourlyCapUsd) + '/hr';
    $('kpiCbHourlySub').textContent = 'Auto-trip circuit breaker cap';
    $('kpiCbBlast').textContent = E.formatUsd(res.blastRadius24hUsd);
    $('kpiCbBlastSub').textContent = '24h runaway bug exposure avoided';

    var body = $('cbTableBody');
    if (body) {
      body.innerHTML = '';
      res.scenarios.forEach(function (s) {
        var tr = document.createElement('tr');
        tr.innerHTML = '<td><strong>' + s.name + '</strong></td>' +
          '<td class="num">' + E.formatInt(s.reqsPerDay) + '/d</td>' +
          '<td class="num">' + E.formatUsd(s.dailyUsd) + '/d</td>' +
          '<td class="num"><strong>' + E.formatUsd(s.monthlyUsd) + '/mo</strong></td>' +
          '<td>' + s.action + '</td>';
        body.appendChild(tr);
      });
    }
    var pre = $('cbPolicyPreview');
    if (pre) pre.textContent = res.policyJson;
    return res;
  }

  function init() {
    initSelect();
    ['cbModel', 'cbBudget', 'cbUsers', 'cbInTok', 'cbOutTok', 'cbCache', 'cbLoops', 'cbSoft'].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.addEventListener('input', render);
      el.addEventListener('change', render);
    });
    window.addEventListener('tl:currency-change', render);

    var btnJson = $('btnCbCopyJson');
    if (btnJson) {
      btnJson.addEventListener('click', function () {
        var r = render();
        UI.copyText(r.policyJson, 'Budget Circuit-Breaker JSON policy copied');
      });
    }
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
