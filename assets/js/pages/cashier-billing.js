(function (global) {
  let billFilter = 'unpaid';
  let selectedOrderId = '';
  let activePayTab = 'main';
  let splitPaymentMode = false;
  let pendingConfirmation = null;

  function renderKPIs() {
    const db = JollyStore.getStore();
    const { formatVND } = JollyUtils;
    const unpaid = db.orders.filter(o => o.hoaDon.trangThai === 'Chờ thanh toán');
    const extra = db.orders.filter(o => o.hoaDon.trangThai === 'Chờ thanh toán bổ sung');
    const paid = db.orders.filter(o => o.hoaDon.trangThai === 'Đã thanh toán');
    const totalCollected = db.orders.reduce((s, o) => s + o.hoaDon.tongTienDaNhan, 0);

    document.getElementById('cashierKpiGrid').innerHTML = `
      <div class="kpi-card">
        <div class="kpi-card__label">Hóa đơn chờ thu</div>
        <div class="kpi-card__value num text-warning">${unpaid.length}</div>
        <div class="kpi-card__meta">Tổng chờ thu: ${formatVND(unpaid.reduce((s, o) => s + Math.max(0, o.hoaDon.tongTienCanThu - o.hoaDon.tongTienDaNhan), 0))}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-card__label">Chờ bổ sung</div>
        <div class="kpi-card__value num text-brand">${extra.length}</div>
        <div class="kpi-card__meta">Hóa đơn phát sinh gọi thêm món</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-card__label">Đã hoàn tất thanh toán</div>
        <div class="kpi-card__value num text-success">${paid.length}</div>
        <div class="kpi-card__meta">Đã xác nhận thu đủ tiền</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-card__label">Tổng tiền đã xác nhận</div>
        <div class="kpi-card__value num">${formatVND(totalCollected)}</div>
        <div class="kpi-card__meta">Tự động cộng vào báo cáo</div>
      </div>
    `;
  }

  function getFilteredOrders() {
    const db = JollyStore.getStore();
    const kw = (document.getElementById('billSearchInput').value || '').toLowerCase().trim();
    return db.orders.filter(o => {
      if (o.trangThai === 'Đã hủy' || o.hoaDon.trangThai === 'Đã hủy') return false;
      const statusMatch =
        billFilter === 'all' ||
        (billFilter === 'unpaid' && o.hoaDon.trangThai !== 'Đã thanh toán') ||
        (billFilter === 'extra' && o.hoaDon.trangThai === 'Chờ thanh toán bổ sung') ||
        (billFilter === 'paid' && o.hoaDon.trangThai === 'Đã thanh toán');
      if (!statusMatch) return false;
      if (!kw) return true;
      return (
        o.maDon.toLowerCase().includes(kw) ||
        o.hoaDon.maHoaDon.toLowerCase().includes(kw) ||
        (o.maBan || '').toLowerCase().includes(kw) ||
        o.khachHang.toLowerCase().includes(kw)
      );
    });
  }

  function renderBillsList() {
    const { escapeHTML, formatVND } = JollyUtils;
    const list = getFilteredOrders();
    const container = document.getElementById('billsListContainer');

    if (!list.length) {
      container.innerHTML = `<div class="empty-state" style="padding:24px 10px;"><div class="empty-state__title" style="font-size:14px;">Không có hóa đơn phù hợp</div></div>`;
      return;
    }

    if (!selectedOrderId || !list.some(o => o.maDon === selectedOrderId)) {
      selectedOrderId = list[0].maDon;
    }

    container.innerHTML = list.map(o => {
      const remaining = Math.max(0, o.hoaDon.tongTienCanThu - o.hoaDon.tongTienDaNhan);
      const badgeCls = o.hoaDon.trangThai === 'Đã thanh toán'
        ? 'badge-success'
        : o.hoaDon.trangThai === 'Chờ thanh toán bổ sung' ? 'badge-danger' : 'badge-warning';
      return `
        <button type="button" class="bill-list-item ${o.maDon === selectedOrderId ? 'active' : ''}"
          onclick="CashierBillingPage.selectOrder('${o.maDon}')">
          <div class="flex items-center justify-between gap-2">
            <strong style="font-size:14px;">${escapeHTML(o.hoaDon.maHoaDon)} <span class="text-muted fw-600">(${escapeHTML(o.maDon)})</span></strong>
            <span class="badge ${badgeCls}">${escapeHTML(o.hoaDon.trangThai)}</span>
          </div>
          <div class="flex items-center justify-between text-secondary" style="font-size:12.5px;">
            <span>${escapeHTML(o.khachHang)} • ${o.maBan ? 'Bàn ' + escapeHTML(o.maBan) : escapeHTML(o.hinhThuc)}</span>
            <strong class="num text-brand">${remaining > 0 ? 'Còn ' + formatVND(remaining) : formatVND(o.hoaDon.tongTienCanThu)}</strong>
          </div>
        </button>
      `;
    }).join('');
  }

  function renderDetail() {
    const db = JollyStore.getStore();
    const { escapeHTML, formatVND, ICONS } = JollyUtils;
    const container = document.getElementById('billDetailContainer');
    const order = db.orders.find(o => o.maDon === selectedOrderId);

    if (!order) {
      container.innerHTML = `
        <div class="card empty-state">
          <div class="empty-state__title">Chọn một hóa đơn bên trái để đối chiếu &amp; thanh toán</div>
        </div>
      `;
      return;
    }

    const hd = order.hoaDon;
    const remaining = Math.max(0, hd.tongTienCanThu - hd.tongTienDaNhan);
    const hasPriorPayment = hd.tongTienDaNhan > 0;
    const availableDishes = db.menu.filter(m => m.trangThaiMon === 'Còn món');

    container.innerHTML = `
      <div class="flex-col gap-4">
        <div class="card">
          <div class="card-header">
            <div>
              <div class="flex items-center gap-2 flex-wrap">
                <h2 class="card-title">${escapeHTML(hd.maHoaDon)} (${escapeHTML(order.maDon)})</h2>
                <span class="badge ${hd.trangThai === 'Đã thanh toán' ? 'badge-success' : hd.trangThai === 'Chờ thanh toán bổ sung' ? 'badge-danger' : 'badge-warning'}">${escapeHTML(hd.trangThai)}</span>
                ${hd.daDoiChieu ? '<span class="badge badge-info">Đã đối chiếu khớp</span>' : ''}
              </div>
              <p class="card-subtitle">
                Khách: <strong>${escapeHTML(order.khachHang)}</strong> • ${order.maBan ? 'Bàn ' + escapeHTML(order.maBan) : escapeHTML(order.hinhThuc)} • Lập lúc ${escapeHTML(hd.ngayLap)}
              </p>
            </div>
            <div class="flex gap-2 no-print">
              <button type="button" class="btn btn-outline btn-sm" onclick="window.print()">${ICONS.printer} In hóa đơn</button>
              <button type="button" class="btn btn-danger-ghost btn-sm" onclick="CashierBillingPage.deleteOrder('${order.maDon}')" ${hd.tongTienDaNhan > 0 ? 'disabled title="Không thể xóa đơn đã phát sinh thu tiền"' : ''}>Xóa đơn</button>
            </div>
          </div>

          ${order.saiLechNote ? `
            <div class="alert alert-danger mb-4">
              <strong>Cảnh báo sai lệch - A1):</strong> ${escapeHTML(order.saiLechNote)}
            </div>
          ` : ''}

          <div class="receipt-box">
            <div class="table-wrap" style="border:none;">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Tên món</th>
                    <th class="text-center">SL</th>
                    <th class="text-right">Đơn giá</th>
                    <th class="text-right">Thành tiền</th>
                    <th class="no-print">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  ${order.items.map((it, itemIndex) => `
                    <tr>
                      <td>
                        <div class="fw-700">${escapeHTML(it.tenMon)}</div>
                        ${it.ghiChuMon ? `<div class="text-muted" style="font-size:11.5px;">Ghi chú: ${escapeHTML(it.ghiChuMon)}</div>` : ''}
                      </td>
                      <td class="text-center num fw-700">${it.soLuong}</td>
                      <td class="text-right num">${formatVND(it.donGia)}</td>
                      <td class="text-right num fw-800">${formatVND(it.soLuong * it.donGia)}</td>
                      <td class="no-print">${hd.trangThai !== 'Đã thanh toán' && order.items.length > 1 ? `<button type="button" class="btn btn-danger-ghost btn-sm" onclick="CashierBillingPage.removeDish('${order.maDon}', ${itemIndex})" aria-label="Xóa ${escapeHTML(it.tenMon)} khỏi hóa đơn">Xóa món</button>` : '<span class="text-muted">—</span>'}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>

            <div style="border-top:1.5px dashed var(--border-strong); margin-top:12px; padding-top:12px; display:flex; flex-direction:column; gap:6px; font-size:14px;">
              <div class="flex justify-between">
                <span class="text-secondary">Tổng tiền hóa đơn:</span>
                <strong class="num">${formatVND(hd.tongTienCanThu)}</strong>
              </div>
              <div class="flex justify-between">
                <span class="text-secondary">Đã xác nhận thu trước đó:</span>
                <strong class="num text-success">${formatVND(hd.tongTienDaNhan)}</strong>
              </div>
              <div class="flex justify-between" style="font-size:17px; padding-top:6px; border-top:1px solid var(--border-subtle);">
                <span class="fw-800">Số tiền còn cần thu:</span>
                <strong class="num text-brand">${formatVND(remaining)}</strong>
              </div>
            </div>
          </div>

          <div class="flex items-center justify-between flex-wrap gap-2 mt-4 no-print">
            <span class="text-muted" style="font-size:12px;">Bước kiểm tra đối chiếu hóa đơn</span>
            <div class="flex gap-2 flex-wrap">
              <button type="button" class="btn btn-outline btn-sm" onclick="CashierBillingPage.confirmMatch('${order.maDon}')">Xác nhận khớp thực tế</button>
              <button type="button" class="btn btn-danger-ghost btn-sm" onclick="CashierBillingPage.reportMismatch('${order.maDon}')">Báo sai lệch (A1)</button>
            </div>
          </div>
        </div>

        <div class="card no-print">
          <div class="flex items-center justify-between flex-wrap gap-3 mb-4">
            <div class="tabs">
              <button type="button" class="tab-btn ${activePayTab === 'main' ? 'active' : ''}" onclick="CashierBillingPage.switchPayTab('main')">
                Cập nhật thanh toán
              </button>
              <button type="button" class="tab-btn ${activePayTab === 'extra' ? 'active' : ''}" onclick="CashierBillingPage.switchPayTab('extra')">
                Thanh toán bổ sung
              </button>
            </div>
            <span class="badge badge-neutral">Không tích hợp cổng ngân hàng ngoài</span>
          </div>

          <div id="paymentInlineAlert" class="alert alert-danger mb-4 hidden"></div>

          ${activePayTab === 'main' ? `
            ${remaining === 0 ? `
              <div class="alert alert-success">
                Hóa đơn <strong>${escapeHTML(hd.maHoaDon)}</strong> đã thanh toán đủ ${formatVND(hd.tongTienDaNhan)}. Nếu khách gọi thêm món, chuyển sang tab <strong>Thanh toán bổ sung</strong>.
              </div>
            ` : `
              <form id="mainPayForm" onsubmit="CashierBillingPage.submitMainPayment(event)">
                <div class="flex items-center justify-between flex-wrap gap-2 mb-4" style="background:var(--bg-canvas); padding:12px 14px; border-radius:var(--radius-sm);">
                  <div>
                    <div class="fw-700" style="font-size:13.5px;">Thanh toán kết hợp Tiền mặt + Chuyển khoản QR</div>
                    <div class="text-muted" style="font-size:12px;">Giải quyết hạn chế chỉ trả 1 hình thức của quy trình cũ (Chương 1.1)</div>
                  </div>
                  <button type="button" class="btn ${splitPaymentMode ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="CashierBillingPage.toggleSplitMode()">
                    ${splitPaymentMode ? 'Đang bật: Kết hợp 2 hình thức' : 'Bật tách 2 hình thức'}
                  </button>
                </div>

                ${!splitPaymentMode ? `
                  <div class="form-row">
                    <div class="form-group">
                      <label class="form-label" for="paySingleMethod">Phương thức thu tiền</label>
                      <select id="paySingleMethod" class="form-control">
                        <option value="Tiền mặt">Tiền mặt</option>
                        <option value="Chuyển khoản QR">Chuyển khoản QR</option>
                      </select>
                    </div>
                    <div class="form-group">
                      <label class="form-label" for="paySingleAmount">Số tiền thực nhận (VNĐ)</label>
                      <input type="number" id="paySingleAmount" class="form-control num" value="${remaining}" min="0" step="1000" oninput="CashierBillingPage.updateChangePreview(${remaining})" required>
                    </div>
                  </div>

                  <div class="chip-group mb-4">
                    <button type="button" class="chip" onclick="CashierBillingPage.setSingleAmount(${remaining})">Đủ tiền (${formatVND(remaining)})</button>
                    <button type="button" class="chip" onclick="CashierBillingPage.setSingleAmount(200000)">200.000 đ</button>
                    <button type="button" class="chip" onclick="CashierBillingPage.setSingleAmount(500000)">500.000 đ</button>
                  </div>
                ` : `
                  <div class="form-row">
                    <div class="form-group">
                      <label class="form-label" for="paySplitCash">Phần Tiền mặt (VNĐ)</label>
                      <input type="number" id="paySplitCash" class="form-control num" value="${Math.floor(remaining / 2 / 1000) * 1000}" min="0" step="1000" oninput="CashierBillingPage.updateChangePreview(${remaining})">
                    </div>
                    <div class="form-group">
                      <label class="form-label" for="paySplitQR">Phần Chuyển khoản QR (VNĐ)</label>
                      <input type="number" id="paySplitQR" class="form-control num" value="${remaining - Math.floor(remaining / 2 / 1000) * 1000}" min="0" step="1000" oninput="CashierBillingPage.updateChangePreview(${remaining})">
                    </div>
                  </div>
                `}

                <div id="changePreviewBox" class="flex items-center justify-between mb-4" style="padding:10px 14px; border-radius:var(--radius-sm); background:var(--status-success-bg); color:var(--status-success); font-size:13.5px; font-weight:700;">
                  <span>Tiền thối lại cho khách:</span>
                  <span class="num" id="changePreviewValue">0 đ</span>
                </div>

                <button type="submit" class="btn btn-primary btn-lg w-full">Xác nhận đã nhận tiền &amp; Hoàn tất hóa đơn</button>
              </form>
            `}
          ` : `
            <div style="background:var(--bg-canvas); border:1px solid var(--border-subtle); border-radius:var(--radius-md); padding:14px; margin-bottom:16px;">
              <div class="fw-800 mb-2" style="font-size:14px;">Bước 1: Ghi nhận món khách gọi thêm phát sinh</div>
              <div class="flex gap-2 flex-wrap">
                <select id="extraDishSelect" class="form-control" style="flex:1; min-width:200px;">
                  ${availableDishes.map(m => `<option value="${m.maMon}">${escapeHTML(m.tenMon)} — ${formatVND(m.donGia)}</option>`).join('')}
                </select>
                <input type="number" id="extraDishQty" class="form-control num" value="1" min="1" style="width:84px;">
                <button type="button" class="btn btn-accent" onclick="CashierBillingPage.addExtraDish('${order.maDon}')">+ Thêm món phát sinh</button>
              </div>
            </div>

            <form id="extraPayForm" onsubmit="CashierBillingPage.submitExtraPayment(event)">
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label" for="extraPayMethod">Phương thức thu bổ sung</label>
                  <select id="extraPayMethod" class="form-control" onchange="CashierBillingPage.updateExtraChangePreview(${remaining})">
                    <option value="Tiền mặt">Tiền mặt</option>
                    <option value="Chuyển khoản QR">Chuyển khoản QR</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label" for="extraPayAmount">Số tiền bổ sung thực nhận (VNĐ)</label>
                  <input type="number" id="extraPayAmount" class="form-control num" value="${remaining}" min="0" step="1000" oninput="CashierBillingPage.updateExtraChangePreview(${remaining})" required>
                  <div class="form-hint">Tiền mặt có thể nhận dư để trả lại tiền thừa; chuyển khoản QR cần đúng khoản phát sinh ${formatVND(remaining)}.</div>
                </div>
              </div>

              <div id="extraChangePreviewBox" class="flex items-center justify-between mb-4" style="padding:10px 14px; border-radius:var(--radius-sm); background:var(--status-success-bg); color:var(--status-success); font-size:13.5px; font-weight:700;">
                <span>Tiền thối lại cho khách:</span>
                <span class="num" id="extraChangePreviewValue">0 đ</span>
              </div>

              ${!hasPriorPayment && remaining > 0 ? `
                <div class="alert alert-info mb-3" style="font-size:12.5px;">
                  Gợi ý: Hóa đơn này chưa có lần thu trước đó — bạn vẫn có thể thu toàn bộ hoặc ghi nhận thanh toán bổ sung sau khi thêm món.
                </div>
              ` : ''}

              <button type="submit" class="btn btn-primary btn-lg w-full">Lưu thanh toán bổ sung &amp; Cộng dồn</button>
            </form>
          `}
        </div>

        <div class="card">
          <h3 class="card-title mb-3" style="font-size:16px;">Lịch sử xác nhận thanh toán (Lớp ThanhToan)</h3>
          ${!hd.thanhToanLogs.length ? `
            <p class="text-muted" style="font-size:13px;">Chưa có bản ghi xác nhận thanh toán nào cho hóa đơn này.</p>
          ` : `
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Mã TT</th>
                    <th>Thời gian</th>
                    <th>Loại</th>
                    <th>Phương thức</th>
                    <th class="text-right">Số tiền xác nhận</th>
                  </tr>
                </thead>
                <tbody>
                  ${hd.thanhToanLogs.map(log => `
                    <tr>
                      <td class="fw-700">${escapeHTML(log.maThanhToan)}</td>
                      <td>${escapeHTML(log.thoiGianXacNhan)}</td>
                      <td><span class="badge ${log.loai === 'Thanh toán bổ sung' ? 'badge-accent' : 'badge-info'}">${escapeHTML(log.loai)}</span></td>
                      <td>${escapeHTML(log.phuongThuc)}</td>
                      <td class="text-right num fw-800 text-success">${formatVND(log.soTienXacNhan)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          `}
        </div>
      </div>
    `;
    if (activePayTab === 'extra' && remaining > 0) updateExtraChangePreview(remaining);
  }

  function showPayError(msg) {
    const el = document.getElementById('paymentInlineAlert');
    if (el) {
      el.classList.remove('hidden');
      el.textContent = msg;
    }
    JollyUtils.showToast(msg, 'danger');
  }

  function selectOrder(maDon) {
    selectedOrderId = maDon;
    const db = JollyStore.getStore();
    const order = db.orders.find(o => o.maDon === maDon);
    if (order && order.hoaDon.trangThai === 'Chờ thanh toán bổ sung') {
      activePayTab = 'extra';
    }
    renderBillsList();
    renderDetail();
  }

  function switchPayTab(tab) {
    activePayTab = tab;
    renderDetail();
  }

  function toggleSplitMode() {
    splitPaymentMode = !splitPaymentMode;
    renderDetail();
  }

  function setSingleAmount(amount) {
    const inp = document.getElementById('paySingleAmount');
    if (inp) {
      inp.value = amount;
      const db = JollyStore.getStore();
      const order = db.orders.find(o => o.maDon === selectedOrderId);
      if (order) updateChangePreview(Math.max(0, order.hoaDon.tongTienCanThu - order.hoaDon.tongTienDaNhan));
    }
  }

  function updateChangePreview(remaining) {
    let total = 0;
    if (!splitPaymentMode) {
      total = Number(document.getElementById('paySingleAmount')?.value || 0);
    } else {
      total = Number(document.getElementById('paySplitCash')?.value || 0) +
              Number(document.getElementById('paySplitQR')?.value || 0);
    }
    const diff = total - remaining;
    const box = document.getElementById('changePreviewBox');
    const val = document.getElementById('changePreviewValue');
    if (!box || !val) return;
    if (diff < 0) {
      box.style.background = 'var(--status-danger-bg)';
      box.style.color = 'var(--status-danger)';
      box.firstElementChild.textContent = 'Còn thiếu so với hóa đơn:';
      val.textContent = JollyUtils.formatVND(Math.abs(diff));
    } else {
      box.style.background = 'var(--status-success-bg)';
      box.style.color = 'var(--status-success)';
      box.firstElementChild.textContent = 'Tiền thối lại cho khách:';
      val.textContent = JollyUtils.formatVND(diff);
    }
  }

  function updateExtraChangePreview(remaining) {
    const method = document.getElementById('extraPayMethod')?.value || 'Tiền mặt';
    const amount = Number(document.getElementById('extraPayAmount')?.value || 0);
    const diff = amount - remaining;
    const box = document.getElementById('extraChangePreviewBox');
    const label = box?.firstElementChild;
    const value = document.getElementById('extraChangePreviewValue');
    if (!box || !label || !value) return;

    if (method === 'Tiền mặt') {
      box.style.background = diff < 0 ? 'var(--status-danger-bg)' : 'var(--status-success-bg)';
      box.style.color = diff < 0 ? 'var(--status-danger)' : 'var(--status-success)';
      label.textContent = diff < 0 ? 'Còn thiếu:' : 'Tiền thối lại cho khách:';
      value.textContent = JollyUtils.formatVND(Math.abs(diff));
      return;
    }

    box.style.background = diff === 0 ? 'var(--status-success-bg)' : 'var(--status-danger-bg)';
    box.style.color = diff === 0 ? 'var(--status-success)' : 'var(--status-danger)';
    label.textContent = diff === 0 ? 'Tiền thối lại cho khách:' : 'Chuyển khoản lệch khoản phải thu:';
    value.textContent = JollyUtils.formatVND(Math.abs(diff));
  }

  function confirmMatch(maDon) {
    const res = BillingService.kiemTraHoaDon(maDon, { khop: true });
    JollyUtils.showToast(res.message, 'success');
    refreshAll();
  }

  function reportMismatch(maDon) {
    const res = BillingService.kiemTraHoaDon(maDon, {
      khop: false,
      saiLechNote: 'Thu ngân phát hiện sai lệch số lượng món — đã báo Phục vụ/Quản lý điều chỉnh trước khi chốt.'
    });
    JollyUtils.showToast(res.message, 'warning');
    refreshAll();
  }

  function removeDish(maDon, itemIndex) {
    const db = JollyStore.getStore();
    const order = db.orders.find(item => item.maDon === maDon);
    const dish = order?.items[itemIndex];
    if (!dish) return;
    showConfirmation({
      title: 'Xóa món khỏi hóa đơn?',
      message: `Bạn muốn xóa “${dish.tenMon}” khỏi đơn ${maDon}? Tổng tiền sẽ được cập nhật theo các món còn lại.`,
      confirmLabel: 'Xóa món',
      onConfirm: () => {
        const result = BillingService.xoaMonKhoiHoaDon(maDon, itemIndex);
        JollyUtils.showToast(result.message, result.ok ? 'success' : 'danger');
        if (result.ok) refreshAll();
      }
    });
  }

  function deleteOrder(maDon) {
    const order = JollyStore.getStore().orders.find(item => item.maDon === maDon);
    if (!order) return;
    showConfirmation({
      title: 'Xóa đơn đặt này?',
      message: `Đơn ${order.maDon} sẽ bị xóa khỏi danh sách. Bàn và chuông đang gán cho đơn sẽ được giải phóng.`,
      confirmLabel: 'Xóa đơn',
      onConfirm: () => {
        const result = OrderService.huyDon(maDon);
        JollyUtils.showToast(result.message, result.ok ? 'success' : 'danger');
        if (result.ok) {
          selectedOrderId = '';
          refreshAll();
        }
      }
    });
  }

  function showConfirmation({ title, message, confirmLabel, onConfirm }) {
    pendingConfirmation = onConfirm;
    document.getElementById('cashierConfirmTitle').textContent = title;
    document.getElementById('cashierConfirmMessage').textContent = message;
    document.getElementById('cashierConfirmSubmit').textContent = confirmLabel;
    document.getElementById('cashierConfirmModal').classList.add('open');
    document.getElementById('cashierConfirmSubmit').focus();
  }

  function closeConfirmation() {
    pendingConfirmation = null;
    document.getElementById('cashierConfirmModal').classList.remove('open');
  }

  function acceptConfirmation() {
    const action = pendingConfirmation;
    closeConfirmation();
    action?.();
  }

  function submitMainPayment(e) {
    e.preventDefault();
    const payments = !splitPaymentMode
      ? [{ phuongThuc: document.getElementById('paySingleMethod').value, soTien: Number(document.getElementById('paySingleAmount').value) }]
      : [
          { phuongThuc: 'Tiền mặt', soTien: Number(document.getElementById('paySplitCash').value) },
          { phuongThuc: 'Chuyển khoản QR', soTien: Number(document.getElementById('paySplitQR').value) }
        ];

    const res = BillingService.xacNhanThanhToan(selectedOrderId, payments);
    if (!res.ok) {
      showPayError(res.message);
      return;
    }
    JollyUtils.showToast(res.message, 'success');
    billFilter = 'all';
    document.querySelectorAll('#billFilterChips .chip').forEach(b => b.classList.toggle('active', b.dataset.filter === 'all'));
    refreshAll();
  }

  function addExtraDish(maDon) {
    const maMon = document.getElementById('extraDishSelect').value;
    const qty = Number(document.getElementById('extraDishQty').value) || 1;
    const res = BillingService.themMonBoSung(maDon, maMon, qty);
    JollyUtils.showToast(res.message, res.ok ? 'success' : 'danger');
    refreshAll();
  }

  function submitExtraPayment(e) {
    e.preventDefault();
    const res = BillingService.xacNhanThanhToanBoSung(selectedOrderId, {
      phuongThuc: document.getElementById('extraPayMethod').value,
      soTien: Number(document.getElementById('extraPayAmount').value)
    });
    if (!res.ok) {
      showPayError(res.message);
      return;
    }
    JollyUtils.showToast(res.message, 'success');
    refreshAll();
  }

  function refreshAll() {
    JollyShell.renderWorkspaceShell({
      activeKey: 'cashier-billing',
      pageTitle: 'Thu ngân & Thanh toán hóa đơn',
      pageSubtitle: 'Phân hệ Nhân viên thu ngân •, &'
    });
    renderKPIs();
    renderBillsList();
    renderDetail();
  }

  document.addEventListener('DOMContentLoaded', () => {
    const qOrder = JollyUtils.getQueryParam('order');
    const uc = JollyUtils.getQueryParam('uc');

    if (qOrder) {
      selectedOrderId = qOrder;
      billFilter = 'all';
    }
    if (uc === 'UC08.2') {
      activePayTab = 'extra';
      billFilter = 'extra';
      const db = JollyStore.getStore();
      const extraOrder = db.orders.find(o => o.hoaDon.trangThai === 'Chờ thanh toán bổ sung');
      if (extraOrder) selectedOrderId = extraOrder.maDon;
      else billFilter = 'all';
    }

    document.querySelectorAll('#billFilterChips .chip').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.filter === billFilter);
      btn.addEventListener('click', () => {
        billFilter = btn.dataset.filter;
        document.querySelectorAll('#billFilterChips .chip').forEach(b => b.classList.toggle('active', b === btn));
        renderBillsList();
        renderDetail();
      });
    });

    document.getElementById('billSearchInput')?.addEventListener('input', () => {
      renderBillsList();
      renderDetail();
    });

    document.getElementById('cashierConfirmCancel')?.addEventListener('click', closeConfirmation);
    document.getElementById('cashierConfirmSubmit')?.addEventListener('click', acceptConfirmation);
    document.getElementById('cashierConfirmModal')?.addEventListener('click', event => {
      if (event.target.id === 'cashierConfirmModal') closeConfirmation();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeConfirmation();
    });

    refreshAll();
  });

  global.CashierBillingPage = {
    selectOrder,
    switchPayTab,
    toggleSplitMode,
    setSingleAmount,
    updateChangePreview,
    updateExtraChangePreview,
    confirmMatch,
    reportMismatch,
    removeDish,
    deleteOrder,
    closeConfirmation,
    submitMainPayment,
    addExtraDish,
    submitExtraPayment
  };
})(window);
