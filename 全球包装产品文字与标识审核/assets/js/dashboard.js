// dashboard.js — 用户中心交互
(function () {
  'use strict';

  const REPORTS_URL = 'assets/data/reports.json';
  const MARKETS_URL = 'assets/data/markets.json';

  async function init() {
    try {
      const [reportsRes, marketsRes] = await Promise.all([
        fetch(REPORTS_URL),
        fetch(MARKETS_URL)
      ]);
      const reports = (await reportsRes.json()).reports;
      const markets = (await marketsRes.json()).markets;

      renderMyTasks(reports, markets);
      renderHistory(reports, markets);
      bindTabs();
    } catch (e) {
      console.error('[DASH INIT FAIL]', e);
    }
  }

  function renderMyTasks(reports, markets) {
    const list = document.getElementById('myTasksList');
    if (!list) return;
    list.innerHTML = renderRows(reports, markets);
  }

  function renderHistory(reports, markets) {
    const list = document.getElementById('historyReportsList');
    if (!list) return;
    const completed = reports.filter(r => r.status === '已完成' || r.status === '待整改');
    list.innerHTML = renderRows(completed, markets);
  }

  function renderRows(reports, markets) {
    return `
      <div class="task-row task-header">
        <div>任务</div>
        <div>市场</div>
        <div>风险</div>
        <div>状态</div>
        <div>完成率</div>
        <div>操作</div>
      </div>
    ` + reports.map(r => {
      const total = r.violations_count || 0;
      const done = r.fixes_done || 0;
      const pct = total > 0 ? Math.round(done / total * 100) : (r.status === '已完成' ? 100 : 0);
      const fillClass = pct >= 80 ? '' : (pct >= 50 ? 'fill-warn' : 'fill-danger');
      const riskKey = r.risk_level === '高' ? 'risk-high' : (r.risk_level === '中' ? 'risk-mid' : (r.risk_level === '低' ? 'risk-low' : 'risk-pending'));
      const statusKey = r.status === '审核中' ? 'status-active' : (r.status === '待整改' ? 'status-fix' : 'status-done');
      return `
        <div class="task-row">
          <div class="task-title-cell">
            <strong>${r.title}</strong>
            <span>${r.created_at}</span>
          </div>
          <div>${r.markets.map(n => {
            const m = markets.find(x => x.name === n);
            return m ? `${m.icon} ${n}` : n;
          }).join(' / ')}</div>
          <div><span class="risk-tag ${riskKey}">${r.risk_level === '—' ? '审核中' : r.risk_level}</span></div>
          <div><span class="status-tag ${statusKey}">${r.status}</span></div>
          <div>
            ${total > 0 ? `<div class="progress-bar"><div class="progress-fill ${fillClass}" style="width:${pct}%;"></div></div><span style="font-size:12px;color:var(--text-light);">${done}/${total}</span>` : '—'}
          </div>
          <div>
            <a class="btn btn-secondary" style="padding:4px 10px;font-size:12px;" href="report-detail.html?id=${r.id}">查看</a>
          </div>
        </div>
      `;
    }).join('');
  }

  function bindTabs() {
    document.querySelectorAll('.user-nav-item').forEach(item => {
      item.addEventListener('click', () => {
        const tab = item.dataset.tab;
        if (!tab) return;
        document.querySelectorAll('.user-nav-item').forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        document.querySelectorAll('[id^="tab-"]').forEach(p => p.style.display = 'none');
        const target = document.getElementById('tab-' + tab);
        if (target) target.style.display = '';
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();