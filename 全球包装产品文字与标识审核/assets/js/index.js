// index.js — 首页交互:市场选择 + 文件上传 + 套餐渲染 + 提交拦截
(function () {
  'use strict';

  const MARKETS_URL = 'assets/data/markets.json';
  const PLANS_URL = 'assets/data/plans.json';
  const REPORTS_URL = 'assets/data/reports.json';

  let markets = [];
  let categories = [];
  let selectedMarkets = new Set();

  // 加载数据并初始化
  async function init() {
    try {
      const [marketsRes, plansRes, reportsRes] = await Promise.all([
        fetch(MARKETS_URL),
        fetch(PLANS_URL),
        fetch(REPORTS_URL)
      ]);
      const marketsData = await marketsRes.json();
      const plansData = await plansRes.json();
      const reportsData = await reportsRes.json();

      markets = marketsData.markets;
      categories = marketsData.categories;

      renderCategorySelect();
      renderMarketChips();
      renderMarketsCompact();
      renderPlans(plansData.plans);
      renderRecentTasks(reportsData.reports);

      bindForm();
    } catch (e) {
      console.error('[INDEX INIT FAIL]', e);
    }
  }

  function renderCategorySelect() {
    const sel = document.getElementById('productCategory');
    if (!sel) return;
    sel.innerHTML = '<option value="">请选择产品品类</option>' +
      categories.map(c => `<option value="${c.code}">${c.icon} ${c.name}</option>`).join('');
  }

  function renderMarketChips() {
    const wrap = document.getElementById('marketChips');
    if (!wrap) return;
    wrap.innerHTML = markets.map(m => `
      <div class="market-chip" data-code="${m.code}">
        ${m.icon} ${m.name}
      </div>
    `).join('');

    wrap.querySelectorAll('.market-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const code = chip.dataset.code;
        if (selectedMarkets.has(code)) {
          selectedMarkets.delete(code);
          chip.classList.remove('selected');
        } else {
          selectedMarkets.add(code);
          chip.classList.add('selected');
        }
      });
    });
  }

  function renderMarketsCompact() {
    const wrap = document.getElementById('marketsCompact');
    if (!wrap) return;
    wrap.innerHTML = markets.map(m => {
      const count = m.regulations.length;
      return `
        <div class="market-mini" onclick="location.href='regulations.html?market=${m.code}'">
          <div class="market-mini-icon">${m.icon}</div>
          <div class="market-mini-name">${m.name}</div>
          <div class="market-mini-count">${count} 条法规</div>
        </div>
      `;
    }).join('');
  }

  function renderPlans(plans) {
    const grid = document.getElementById('plansGrid');
    if (!grid) return;
    grid.innerHTML = plans.map(p => `
      <div class="plan-card ${p.highlight ? 'highlight' : ''}">
        ${p.tag ? `<div class="plan-tag tag-${p.tag_color}">${p.tag}</div>` : ''}
        <div class="plan-name">${p.name}</div>
        <div class="plan-price">${p.price}<span class="plan-price-period">${p.period}</span></div>
        ${p.saving ? `<div class="plan-saving">${p.saving}</div>` : ''}
        <ul class="plan-features">
          ${p.features.map(f => `<li>${f}</li>`).join('')}
        </ul>
        <button class="plan-cta" data-action="${p.cta_action}">${p.cta}</button>
      </div>
    `).join('');

    grid.querySelectorAll('.plan-cta').forEach(btn => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.action;
        if (action === 'register' || action === 'pay' || action === 'subscribe') {
          window.openAuthModal('register');
        } else if (action === 'contact') {
          alert('请联系销售:bd@example.com');
        }
      });
    });
  }

  function renderRecentTasks(reports) {
    const section = document.getElementById('taskBoardSection');
    const user = window.getCurrentUser ? window.getCurrentUser() : null;
    if (!section) return;

    if (!user) {
      section.style.display = 'none';
      return;
    }

    section.style.display = '';
    const list = document.getElementById('taskList');
    if (!list) return;

    list.innerHTML = `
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
            <strong>${escapeHtml(r.title)}</strong>
            <span>${r.created_at}</span>
          </div>
          <div>${r.markets.map(m => getMarketFlag(m)).join(' ')} ${r.markets.join(' / ')}</div>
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

  function getMarketFlag(name) {
    const m = markets.find(x => x.name === name);
    return m ? m.icon : '🌐';
  }

  function bindForm() {
    // 文件上传交互
    ['packageUpload', 'manualUpload'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      const input = el.querySelector('input[type=file]');
      el.addEventListener('click', () => input.click());
      input.addEventListener('change', () => {
        if (input.files.length > 0) {
          el.classList.add('has-file');
          const text = el.querySelector('.file-upload-text');
          text.innerHTML = `<strong>✓ 已上传 ${input.files.length} 个文件</strong><br/>${[...input.files].map(f => f.name).join('<br/>')}`;
        }
      });
    });

    // 提交表单
    const form = document.getElementById('quickSubmitForm');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const user = window.getCurrentUser ? window.getCurrentUser() : null;
        if (!user) {
          window.openAuthModal('register');
          alert('📌 注册即送 1 次免费扫描,提交审核需要先登录哦!');
          return;
        }
        if (selectedMarkets.size === 0) {
          alert('请至少选择 1 个目标市场');
          return;
        }
        // 跳转新建任务页
        location.href = 'new-task.html?markets=' + [...selectedMarkets].join(',');
      });
    }

    // 试看示例
    const btnDemo = document.getElementById('btnTryDemo');
    if (btnDemo) {
      btnDemo.addEventListener('click', () => {
        location.href = 'report-detail.html';
      });
    }
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, m => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();