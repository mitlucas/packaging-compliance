// report-detail.js — 审核报告详情页(违规清单 + 整改交互)
(function () {
  'use strict';

  const REPORTS_URL = 'assets/data/reports.json';

  async function init() {
    try {
      const res = await fetch(REPORTS_URL);
      const data = await res.json();
      renderViolations(data.demo_violations);
    } catch (e) {
      console.error('[REPORT INIT FAIL]', e);
    }
  }

  function renderViolations(violations) {
    const list = document.getElementById('violationList');
    if (!list) return;

    // 按风险等级排序
    const sorted = [...violations].sort((a, b) => {
      const order = { '高': 0, '中': 1, '低': 2 };
      return (order[a.level] || 99) - (order[b.level] || 99);
    });

    list.innerHTML = sorted.map(v => {
      const vClass = v.level === '高' ? 'v-high' : (v.level === '中' ? 'v-mid' : 'v-low');
      return `
        <div class="violation-item ${vClass}" data-id="${v.id}">
          <div class="violation-header">
            <div class="violation-header-left">
              <span class="risk-tag ${v.level === '高' ? 'risk-high' : (v.level === '中' ? 'risk-mid' : 'risk-low')}">
                ${v.level}风险
              </span>
              <div>
                <div class="violation-title">${v.title}</div>
                <div class="violation-law">📜 ${v.law}</div>
              </div>
            </div>
            <div class="violation-actions">
              <button class="btn-toggle-fixed" data-state="unfixed">标记已整改</button>
              <button class="btn-toggle-law">查看法条原文</button>
            </div>
          </div>

          <div class="violation-detail">
            <div class="violation-detail-row"><strong>📍 位置:</strong> ${v.location}</div>
            <div class="violation-detail-row"><strong>📋 问题:</strong> ${v.description}</div>
            <div class="violation-detail-row"><strong>✅ 整改建议:</strong> ${v.fix_action}</div>
          </div>

          <div class="law-detail">
            <div class="law-detail-title">📜 法条原文</div>
            ${v.law_full}
          </div>
        </div>
      `;
    }).join('');

    // 绑定交互
    list.querySelectorAll('.btn-toggle-fixed').forEach(btn => {
      btn.addEventListener('click', () => {
        const isFixed = btn.dataset.state === 'fixed';
        if (isFixed) {
          btn.dataset.state = 'unfixed';
          btn.classList.remove('fixed');
          btn.textContent = '标记已整改';
        } else {
          if (confirm('确认已按建议整改?(将记录到整改清单)')) {
            btn.dataset.state = 'fixed';
            btn.classList.add('fixed');
            btn.textContent = '✓ 已整改';
          }
        }
      });
    });

    list.querySelectorAll('.btn-toggle-law').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.violation-item');
        const detail = item.querySelector('.law-detail');
        if (detail) {
          const isShown = detail.classList.toggle('show');
          btn.textContent = isShown ? '收起法条' : '查看法条原文';
        }
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();