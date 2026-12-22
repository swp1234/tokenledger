/* TokenLedger AI Gateway, Semantic Cache & Fallback Routing Savings Calculator */
(function () {
  'use strict';
  var E = window.TokenLedgerEngine;
  var UI = window.TokenLedgerUI;
  if (!E || !UI) return;

  function $(id) { return document.getElementById(id); }

  function fillSelect(id, defaultId) {
    var sel = $(id);
    if (sel && !sel.options.length) {
      E.MODELS.forEach(function (m) {
        var o = document.createElement('option');
        o.value = m.id;
        o.textContent = m.name + ' ($' + m.input + '/$' + m.output + ')';
        if (m.id === defaultId) o.selected = true;
        sel.appendChild(o);
      });
    }
  }

  function render() {
    $('gwCacheVal').textContent = ($('gwCache').value || '22') + '%';
    $('gwRouteVal').textContent = ($('gwRoute').value || '55') + '%';
    var res = E.calcGatewayRoutingSavings({
      primaryId: $('gwPrimary').value || 'claude-sonnet-4.5',
      fallbackId: $('gwFallback').value || 'gpt-5-mini',
      dailyReqs: Number($('gwReqs').value) || 15000,
      inputTokens: Number($('gwInTok').value) || 2400,
      outputTokens: Number($('gwOutTok').value) || 550,
      semanticCachePct: Number($('gwCache').value),
      fallbackRoutePct: Number($('gwRoute').value),
      gatewayFeePct: Number($('gwFeePct').value) || 0,
      gatewayFixedUsd: Number($('gwFixedUsd').value) || 0
    });

    $('kpiGwBase').textContent = E.formatUsd(res.baselineMonthly) + '/mo';
    $('kpiGwBaseSub').textContent = '100% ' + res.primary.name;
    $('kpiGwRouted').textContent = E.formatUsd(res.routedMonthly) + '/mo';
    $('kpiGwRoutedSub').textContent = 'Incl. ' + E.formatUsd(res.gatewayOverhead) + '/mo gateway fee';
    $('kpiGwSaveYr').textContent = E.formatUsd(res.annualSavings) + '/yr';
    $('kpiGwSaveYrSub').textContent = res.savingsPct.toFixed(1) + '% net cost reduction';
    $('kpiGwNetMo').textContent = E.formatUsd(res.netMonthlySavings) + '/mo';
    $('kpiGwNetMoSub').textContent = 'Net monthly FinOps savings';

    var body = $('gwTableBody');
    if (body) {
      body.innerHTML = '';
      res.tiers.forEach(function (t) {
        var tr = document.createElement('tr');
        tr.innerHTML = '<td><strong>' + t.name + '</strong></td>' +
          '<td class="num">' + E.formatUsd(t.overhead) + '/mo</td>' +
          '<td class="num"><strong>' + E.formatUsd(t.monthly) + '/mo</strong></td>' +
          '<td class="num">' + E.formatUsd(t.netSavings) + '/mo</td>' +
          '<td>' + t.note + '</td>';
        body.appendChild(tr);
      });
    }
    var pre = $('gwPolicyPreview');
    if (pre) pre.textContent = res.routingJson;
    return res;
  }

  function init() {
    fillSelect('gwPrimary', 'claude-sonnet-4.5');
    fillSelect('gwFallback', 'gpt-5-mini');
    ['gwPrimary', 'gwFallback', 'gwReqs', 'gwInTok', 'gwOutTok', 'gwCache', 'gwRoute', 'gwFeePct', 'gwFixedUsd'].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.addEventListener('input', render);
      el.addEventListener('change', render);
    });
    window.addEventListener('tl:currency-change', render);

    var btn = $('btnGwCopyJson');
    if (btn) {
      btn.addEventListener('click', function () {
        var r = render();
        UI.copyText(r.routingJson, 'Gateway Routing Policy JSON copied');
      });
    }
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
