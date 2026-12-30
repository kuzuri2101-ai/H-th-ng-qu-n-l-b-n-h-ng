(function (global) {
  function showFeedback(type, text) {
    const box = document.getElementById('authFeedback');
    if (!box) return;
    box.className = `alert alert-${type} mb-4`;
    box.textContent = text;
  }

  function clearFeedback() {
    const box = document.getElementById('authFeedback');
    if (box) box.classList.add('hidden');
  }

  function switchMode(mode) {
    const loginView = document.getElementById('loginView');
    const recoverView = document.getElementById('recoverView');
    const tabLogin = document.getElementById('tabLoginBtn');
    const tabRecover = document.getElementById('tabRecoverBtn');
    if (!loginView || !recoverView) return;

    clearFeedback();
    if (mode === 'recover') {
      loginView.classList.add('hidden');
      recoverView.classList.remove('hidden');
      tabLogin.classList.remove('active');
      tabRecover.classList.add('active');
    } else {
      recoverView.classList.add('hidden');
      loginView.classList.remove('hidden');
      tabRecover.classList.remove('active');
      tabLogin.classList.add('active');
    }
  }

  function fillDemoAccount(username) {
    switchMode('login');
    const uInput = document.getElementById('loginUsername');
    const pInput = document.getElementById('loginPassword');
    if (uInput) uInput.value = username;
    if (pInput) pInput.value = '123456';
    uInput?.focus();
  }

  function syncLockoutBanner() {
    const banner = document.getElementById('lockoutBanner');
    const submitBtn = document.getElementById('loginSubmitBtn');
    if (!banner) return;

    const sec = AuthService.getLockRemainingSec();
    if (sec > 0) {
      banner.classList.remove('hidden');
      banner.textContent = `Cảnh báo: Nhập sai quá 5 lần quy định. Tạm khóa đăng nhập còn ${sec} giây. Bạn có thể đặt lại mật khẩu ở tab Khôi phục để mở khóa ngay.`;
      if (submitBtn) submitBtn.disabled = true;
    } else {
      banner.classList.add('hidden');
      if (submitBtn) submitBtn.disabled = false;
    }
  }

  function initLoginPage() {
    const demoAccounts = [
      { user: 'khach', role: 'Khách hàng', name: 'Phạm Đức Thái' },
      { user: 'phucvu', role: 'Phục vụ', name: 'Nguyễn Hoài Nam' },
      { user: 'thungan', role: 'Thu ngân', name: 'Nguyễn Hoàng Hiệp' },
      { user: 'quanly', role: 'Quản lý', name: 'Nông Duy Thịnh' }
    ];

    const requestedRole = JollyUtils.getQueryParam('role');
    const roleAccounts = {
      KhachHang: 'khach',
      NhanVienPhucVu: 'phucvu',
      NhanVienThuNgan: 'thungan',
      QuanLy: 'quanly'
    };
    if (roleAccounts[requestedRole]) fillDemoAccount(roleAccounts[requestedRole]);

    const quickBox = document.getElementById('demoQuickFill');
    if (quickBox) {
      quickBox.innerHTML = demoAccounts.map(a => `
        <button type="button" class="demo-acct-btn" style="background:rgba(255,255,255,0.12); border-color:rgba(255,255,255,0.24); color:#fff;"
          onclick="AuthPage.fillDemoAccount('${a.user}')">
          <div class="fw-800" style="font-size:13px;">${a.role}</div>
          <div style="font-size:11.5px; opacity:0.84;">${a.user} • ${a.name}</div>
        </button>
      `).join('');
    }

    const mobileBox = document.getElementById('mobileQuickFill');
    if (mobileBox) {
      mobileBox.innerHTML = demoAccounts.map(a => `
        <button type="button" class="chip" onclick="AuthPage.fillDemoAccount('${a.user}')">${a.role} (${a.user})</button>
      `).join('');
    }

    if (JollyUtils.getQueryParam('uc') === 'UC02.1') {
      switchMode('recover');
    }

    syncLockoutBanner();
    setInterval(syncLockoutBanner, 1000);

    document.getElementById('loginForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const username = document.getElementById('loginUsername').value;
      const password = document.getElementById('loginPassword').value;
      const res = AuthService.dangNhap(username, password);
      syncLockoutBanner();

      if (!res.ok) {
        showFeedback('danger', res.message);
        if (res.code === 'LOCKED') {
          switchMode('recover');
          showFeedback('warning', res.message);
        }
        return;
      }

      showFeedback('success', res.message + ' Đang chuyển tới giao diện làm việc...');
      const nextUrl = JollyUtils.getQueryParam('next');
      setTimeout(() => {
        window.location.href = nextUrl ? JollyConfig.resolveUrl(nextUrl) : res.redirectTo;
      }, 650);
    });

    document.getElementById('recoverForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const username = document.getElementById('recoverUsername').value;
      const phone = document.getElementById('recoverPhone').value;
      const newPass = document.getElementById('recoverNewPass').value;
      const confirmPass = document.getElementById('recoverConfirmPass').value;
      if (newPass !== confirmPass) {
        showFeedback('danger', 'Mật khẩu xác nhận không khớp. Vui lòng kiểm tra lại.');
        return;
      }
      const res = AuthService.khoiPhucMatKhau(username, phone, newPass);
      syncLockoutBanner();

      if (!res.ok) {
        showFeedback('danger', res.message);
        return;
      }

      document.getElementById('recoverForm').reset();
      switchMode('login');
      document.getElementById('loginUsername').value = res.username;
      showFeedback('success', res.message);
    });
  }

  function initRegisterPage() {
    document.getElementById('registerForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const res = AuthService.dangKy({
        hoTen: document.getElementById('regHoTen').value,
        soDienThoai: document.getElementById('regPhone').value,
        tenDangNhap: document.getElementById('regUsername').value,
        matKhau: document.getElementById('regPassword').value,
        xacNhanMatKhau: document.getElementById('regConfirmPassword').value
      });

      if (!res.ok) {
        showFeedback('danger', res.message);
        return;
      }

      showFeedback('success', res.message);
      document.getElementById('registerForm').reset();
      JollyUtils.showToast('Đăng ký tài khoản thành công!', 'success');
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const brandImg = document.getElementById('authBrandImg');
    if (brandImg) brandImg.src = JollyArt.brandMark;

    const page = document.body.dataset.page;
    if (page === 'login') initLoginPage();
    if (page === 'register') initRegisterPage();
  });

  global.AuthPage = { switchMode, fillDemoAccount };
})(window);
