// task.js — 新建审核任务 4 步骤
(function () {
  'use strict';

  const MARKETS_URL = 'assets/data/markets.json';

  let markets = [];
  let categories = [];
  let state = {
    step: 1,
    selectedMarkets: new Set(),
    files: { package: [], manual: [] },
    productName: '',
    category: '',
    ageRange: '',
    materials: [],
    specialAttrs: []
  };

  async function init() {
    try {
      const res = await fetch(MARKETS_URL);
      const data = await res.json();
      markets = data.markets;
      categories = data.categories;

      renderStep1();
      renderCategorySelect();
      bindChipSelectors();
      bindStepNav();
      bindFileUploads();
      bindStep4Submit();
    } catch (e) {
      console.error('[TASK INIT FAIL]', e);
    }
  }

  function renderStep1() {
    const wrap = document.getElementById('step1Markets');
    if (!wrap) return;
    wrap.innerHTML = markets.map(m => `
      <div class="market-chip" data-code="${m.code}">
        ${m.icon} ${m.name}
      </div>
    `).join('');

    wrap.querySelectorAll('.market-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const code = chip.dataset.code;
        if (state.selectedMarkets.has(code)) {
          state.selectedMarkets.delete(code);
          chip.classList.remove('selected');
        } else {
          state.selectedMarkets.add(code);
          chip.classList.add('selected');
        }
        updateStep1Count();
      });
    });
  }

  function updateStep1Count() {
    const countEl = document.getElementById('step1Count');
    const regEl = document.getElementById('step1RegCount');
    if (countEl) countEl.textContent = state.selectedMarkets.size;
    if (regEl) {
      let total = 0;
      state.selectedMarkets.forEach(code => {
        const m = markets.find(x => x.code === code);
        if (m) total += m.regulations.length;
      });
      regEl.textContent = total;
    }
  }

  function renderCategorySelect() {
    const sel = document.getElementById('step3Category');
    if (!sel) return;
    sel.innerHTML = '<option value="">请选择品类</option>' +
      categories.map(c => `<option value="${c.code}">${c.icon} ${c.name}</option>`).join('');
  }

  function bindChipSelectors() {
    // Step 3 - 材质
    const matWrap = document.getElementById('step3Materials');
    if (matWrap) {
      matWrap.querySelectorAll('.market-chip').forEach(chip => {
        chip.addEventListener('click', () => {
          const v = chip.dataset.val;
          if (state.materials.includes(v)) {
            state.materials = state.materials.filter(x => x !== v);
            chip.classList.remove('selected');
          } else {
            state.materials.push(v);
            chip.classList.add('selected');
          }
        });
      });
    }
  }

  function bindFileUploads() {
    ['step2PackageUpload', 'step2ManualUpload'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      const input = el.querySelector('input[type=file]');
      el.addEventListener('click', () => input.click());
      input.addEventListener('change', () => {
        const key = id.includes('Package') ? 'package' : 'manual';
        state.files[key] = [...input.files];
        if (input.files.length > 0) {
          el.classList.add('has-file');
          const text = el.querySelector('.file-upload-text');
          text.innerHTML = `<strong>✓ 已上传 ${input.files.length} 个文件</strong><br/>${[...input.files].map(f => f.name).join('<br/>')}`;
        }
      });
    });
  }

  function bindStepNav() {
    document.getElementById('step1Next')?.addEventListener('click', () => goStep(2));
    document.getElementById('step2Prev')?.addEventListener('click', () => goStep(1));
    document.getElementById('step2Next')?.addEventListener('click', () => goStep(3));
    document.getElementById('step3Prev')?.addEventListener('click', () => goStep(2));
    document.getElementById('step3Next')?.addEventListener('click', () => {
      state.productName = document.getElementById('step3ProductName')?.value || '';
      state.category = document.getElementById('step3Category')?.value || '';
      state.ageRange = document.getElementById('step3AgeRange')?.value || '';
      renderStep4Summary();
      goStep(4);
    });
    document.getElementById('step4Prev')?.addEventListener('click', () => goStep(3));
  }

  function goStep(n) {
    if (n === 2 && state.selectedMarkets.size === 0) {
      alert('请至少选择 1 个目标市场');
      return;
    }
    if (n === 3 && state.files.package.length === 0) {
      alert('请上传包装平面图');
      return;
    }
    state.step = n;
    document.querySelectorAll('.task-step').forEach((p, i) => {
      p.classList.toggle('hidden', i !== (n - 1));
    });
    document.querySelectorAll('.step-item').forEach((item, i) => {
      item.classList.toggle('active', i === (n - 1));
      item.classList.toggle('completed', i < (n - 1));
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderStep4Summary() {
    const wrap = document.getElementById('step4Summary');
    if (!wrap) return;
    const marketNames = [...state.selectedMarkets].map(code => {
      const m = markets.find(x => x.code === code);
      return m ? `${m.icon} ${m.name}` : code;
    }).join(' / ');
    const cat = categories.find(c => c.code === state.category);
    wrap.innerHTML = `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; font-size: 14px;">
        <div><strong>产品名称:</strong> ${state.productName || '(未填)'}</div>
        <div><strong>产品品类:</strong> ${cat ? cat.icon + ' ' + cat.name : '(未选)'}</div>
        <div><strong>目标市场:</strong> ${marketNames}</div>
        <div><strong>适用年龄:</strong> ${state.ageRange || '不限'}</div>
        <div><strong>主要材质:</strong> ${state.materials.join(', ') || '(未填)'}</div>
        <div><strong>包装文件:</strong> ${state.files.package.length} 个</div>
      </div>
    `;
  }

  function bindStep4Submit() {
    document.getElementById('step4Submit')?.addEventListener('click', () => {
      const user = window.getCurrentUser ? window.getCurrentUser() : null;
      if (!user) {
        window.openAuthModal('register');
        return;
      }
      alert('✅ 审核任务已提交!\n\n系统将在 3 分钟内处理完毕,届时您将在用户中心看到结果,并收到邮件通知。');
      setTimeout(() => location.href = 'dashboard.html', 1000);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();