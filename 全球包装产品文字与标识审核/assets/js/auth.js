// auth.js — 登录/注册模态框(模拟版本,真实环境对接后端)
(function () {
  'use strict';

  const STORAGE_KEY = 'pkg_auth_user';

  function getUser() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    } catch (e) {
      return null;
    }
  }

  function setUser(user) {
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
    renderUserMenu();
    // 触发自定义事件,让其他 JS 知道登录状态变化
    window.dispatchEvent(new CustomEvent('auth:changed', { detail: { user } }));
  }

  function renderUserMenu() {
    const menu = document.getElementById('userMenu');
    if (!menu) return;
    const user = getUser();
    if (user) {
      const initial = (user.email || 'U')[0].toUpperCase();
      menu.innerHTML = `
        <span style="font-size:13px;color:var(--text-light);">欢迎,${user.email.split('@')[0]}</span>
        <div class="user-avatar" title="${user.email}" onclick="location.href='dashboard.html'">${initial}</div>
        <button class="btn-login" id="btnLogout" style="margin-left:8px;">登出</button>
      `;
      const btnLogout = document.getElementById('btnLogout');
      if (btnLogout) btnLogout.onclick = () => {
        if (confirm('确认登出?')) setUser(null);
      };
    } else {
      menu.innerHTML = `
        <button class="btn-login" id="btnShowLogin">登录</button>
        <button class="btn-register" id="btnShowRegister">注册</button>
      `;
      const btnLogin = document.getElementById('btnShowLogin');
      const btnReg = document.getElementById('btnShowRegister');
      if (btnLogin) btnLogin.onclick = () => openModal('login');
      if (btnReg) btnReg.onclick = () => openModal('register');
    }
  }

  function openModal(tab) {
    const modal = document.getElementById('authModal');
    if (!modal) return;
    modal.style.display = 'flex';
    switchTab(tab || 'login');
  }

  function closeModal() {
    const modal = document.getElementById('authModal');
    if (modal) modal.style.display = 'none';
  }

  function switchTab(tab) {
    document.querySelectorAll('.modal-tab').forEach(t => {
      t.classList.toggle('active', t.dataset.tab === tab);
    });
    const loginForm = document.getElementById('loginForm');
    const regForm = document.getElementById('registerForm');
    if (loginForm) loginForm.style.display = tab === 'login' ? '' : 'none';
    if (regForm) regForm.style.display = tab === 'register' ? '' : 'none';
  }

  // 初始化
  document.addEventListener('DOMContentLoaded', () => {
    renderUserMenu();

    // tab 切换
    document.querySelectorAll('.modal-tab').forEach(t => {
      t.addEventListener('click', () => switchTab(t.dataset.tab));
    });

    // 关闭按钮
    const btnClose = document.getElementById('btnCloseModal');
    if (btnClose) btnClose.addEventListener('click', closeModal);

    // 点击遮罩关闭
    const modal = document.getElementById('authModal');
    if (modal) modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    // 登录表单
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = loginForm.querySelector('input[type=email]').value;
        setUser({ email, plan: 'free', joined: new Date().toISOString() });
        closeModal();
        alert('登录成功!欢迎回来 👋');
      });
    }

    // 注册表单
    const regForm = document.getElementById('registerForm');
    if (regForm) {
      regForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = regForm.querySelector('input[type=email]').value;
        setUser({ email, plan: 'free', joined: new Date().toISOString() });
        closeModal();
        alert('注册成功!已赠送 1 次免费扫描 🎁\n立即在仪表盘查看您的免费额度。');
        setTimeout(() => location.href = 'dashboard.html', 800);
      });
    }
  });

  // 暴露全局函数
  window.openAuthModal = openModal;
  window.closeAuthModal = closeModal;
  window.getCurrentUser = getUser;
})();