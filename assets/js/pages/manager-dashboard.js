(function (global) {
  let lastReport = null;

  function applyPreset(preset) {
    const today = new Date();
    const toISO = JollyStore.formatDateISO(today);
    let fromISO = '';

    if (preset === 'today') {
      fromISO = toISO;
    } else if (preset === '7days') {
      const d = new Date();
      d.setDate(d.getDate() - 6);
      fromISO = JollyStore.formatDateISO(d);
    } else if (preset === 'month') {
      fromISO = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-01`;
    } else {
      fromISO = '';
    }

    document.getElementById('repFrom').value = fromISO;
    document.getElementById('repTo').value = preset === 'all' ? '' : toISO;

    document.querySelectorAll('#reportPresetChips .chip').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.preset === preset);
    });

    runReport();
  }

  function runReport() {
    const from = document.getElementById('repFrom').value;
    const to = document.getElementById('repTo').value;
    const errEl = document.getElementById('reportErrorBanner');

    const res = AdminService.tongHopBaoCaoDoanhThu({ from, to });
    if (!res.ok) {
      errEl.classList.remove('hidden');
      errEl.textContent = res.message;
      JollyUtils.showToast(res.message, 'danger');
      return;
    }

    errEl.classList.add('hidden');
    lastReport = res.report;
    renderReport(res.report);
  }

  function compactRevenue(value) {
    if (value >= 1000000000) return `${(value / 1000000000).toFixed(1).replace(/\.0$/, '')} t\u1ef7`;
    if (value >= 1000000) return `${(value / 1000000).toFixed(1).replace(/\.0$/, '')} tr`;
    if (value >= 1000) return `${Math.round(value / 1000)}k`;
    return String(Math.round(value));
  }

  function renderDailyRevenueChart(container, series, formatVND, escapeHTML) {
    if (!series.length) {
      container.innerHTML = `<div class="empty-state" style="padding:28px 16px;"><div class="empty-state__title" style="font-size:14px;">Kh\u00f4ng c\u00f3 giao d\u1ecbch trong k\u1ef3 ch\u1ecdn</div><div class="text-muted" style="font-size:12.5px;">Doanh thu = 0 \u0111</div></div>`;
      return;
    }

    const data = series.map(item => ({ ...item, orders: Number(item.orders || 0) }));
    const margin = { top: 34, right: 56, bottom: 54, left: 64 };
    const plotWidth = Math.max(360, data.length * 56);
    const plotHeight = 214;
    const height = margin.top + plotHeight + margin.bottom;
    const width = margin.left + plotWidth + margin.right;
    const maxRevenue = Math.max(1000, ...data.map(item => item.revenue));
    const maxOrders = Math.max(1, ...data.map(item => item.orders));
    const revenueTop = maxRevenue * 1.2;
    const ordersTop = Math.max(1, Math.ceil(maxOrders * 1.2));
    const step = plotWidth / data.length;
    const barWidth = Math.min(40, step * 0.52);
    const yForRevenue = value => margin.top + plotHeight - (value / revenueTop) * plotHeight;
    const yForOrders = value => margin.top + plotHeight - (value / ordersTop) * plotHeight;
    const yBottom = margin.top + plotHeight;
    const ticks = Array.from({ length: 5 }, (_, index) => index / 4);
    const grid = ticks.map(ratio => {
      const y = margin.top + plotHeight * (1 - ratio);
      return `<g><line x1="${margin.left}" y1="${y}" x2="${margin.left + plotWidth}" y2="${y}" class="revenue-grid-line"/><text x="${margin.left - 10}" y="${y + 4}" text-anchor="end" class="revenue-axis-text">${compactRevenue(revenueTop * ratio)}</text><text x="${margin.left + plotWidth + 10}" y="${y + 4}" class="revenue-axis-text">${Math.round(ordersTop * ratio)}</text></g>`;
    }).join('');
    const labelEvery = Math.max(1, Math.ceil(data.length / 12));
    const points = data.map((item, index) => ({
      x: margin.left + step * (index + 0.5),
      y: yForOrders(item.orders),
      item,
      index
    }));
    const bars = data.map((item, index) => {
      const x = margin.left + step * (index + 0.5);
      const y = yForRevenue(item.revenue);
      const barHeight = Math.max(1, yBottom - y);
      const dayLabel = `${item.date.slice(8)}/${item.date.slice(5, 7)}`;
      const valueLabel = data.length <= 14 || index % labelEvery === 0;
      return `<g><title>${escapeHTML(item.date)}: ${escapeHTML(formatVND(item.revenue))} \u00b7 ${item.orders} h\u00f3a \u0111\u01a1n</title>
        <rect x="${x - barWidth / 2}" y="${y}" width="${barWidth}" height="${barHeight}" rx="5" class="revenue-bar"/>
        ${valueLabel ? `<text x="${x}" y="${Math.max(margin.top + 10, y - 7)}" text-anchor="middle" class="revenue-value-label">${compactRevenue(item.revenue)}</text>` : ''}
        ${(index % labelEvery === 0 || index === data.length - 1) ? `<text x="${x}" y="${yBottom + 26}" text-anchor="middle" class="revenue-axis-text">${dayLabel}</text>` : ''}
      </g>`;
    }).join('');
    const polyline = points.map(point => `${point.x},${point.y}`).join(' ');
    const orderLine = `<polyline points="${polyline}" class="orders-line"/>` + points.map(point => {
      const showLabel = data.length <= 14 || point.index % labelEvery === 0;
      return `<g><title>${escapeHTML(point.item.date)}: ${point.item.orders} h\u00f3a \u0111\u01a1n</title><circle cx="${point.x}" cy="${point.y}" r="4.5" class="orders-point"/>${showLabel ? `<text x="${point.x}" y="${Math.max(margin.top + 10, point.y - 10)}" text-anchor="middle" class="orders-value-label">${point.item.orders}</text>` : ''}</g>`;
    }).join('');

    container.innerHTML = `<div class="revenue-chart-scroll"><svg class="revenue-chart-svg" style="width:${width}px;height:${height}px;" viewBox="0 0 ${width} ${height}" role="img" aria-label="Bi\u1ec3u \u0111\u1ed3 doanh thu v\u00e0 s\u1ed1 h\u00f3a \u0111\u01a1n theo ng\u00e0y">
      ${grid}<line x1="${margin.left}" y1="${margin.top}" x2="${margin.left}" y2="${yBottom}" class="revenue-axis-line"/><line x1="${margin.left + plotWidth}" y1="${margin.top}" x2="${margin.left + plotWidth}" y2="${yBottom}" class="revenue-axis-line"/>
      <text x="${margin.left + plotWidth / 2}" y="${height - 6}" text-anchor="middle" class="revenue-axis-title">Ng\u00e0y</text>
      <text transform="translate(16 ${margin.top + plotHeight / 2}) rotate(-90)" text-anchor="middle" class="revenue-axis-title">Doanh thu (\u0111)</text>
      <text transform="translate(${width - 10} ${margin.top + plotHeight / 2}) rotate(90)" text-anchor="middle" class="revenue-axis-title">S\u1ed1 h\u00f3a \u0111\u01a1n</text>
      ${bars}${orderLine}
    </svg></div>`;
  }

  function renderReport(rep) {
    const { escapeHTML, formatVND } = JollyUtils;
    document.getElementById('reportCodeBadge').textContent = rep.maBaoCao;

    const qrPct = rep.tongDoanhThu > 0 ? Math.round((rep.chuyenKhoanQR / rep.tongDoanhThu) * 100) : 0;
    const cashPct = rep.tongDoanhThu > 0 ? 100 - qrPct : 0;

    document.getElementById('reportKpiGrid').innerHTML = `
      <div class="kpi-card">
        <div class="kpi-card__label">Tổng doanh thu</div>
        <div class="kpi-card__value num text-brand">${formatVND(rep.tongDoanhThu)}</div>
        <div class="kpi-card__meta">${rep.tuNgay || 'Từ đầu'} → ${rep.denNgay || 'Hiện tại'}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-card__label">Số hóa đơn đã thu</div>
        <div class="kpi-card__value num text-success">${rep.soHoaDon}</div>
        <div class="kpi-card__meta">Hóa đơn ở trạng thái Đã thanh toán</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-card__label">Giá trị TB / hóa đơn</div>
        <div class="kpi-card__value num">${formatVND(rep.giaTriTrungBinh)}</div>
        <div class="kpi-card__meta">Mức chi tiêu trung bình mỗi đơn</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-card__label">Cơ cấu thanh toán</div>
        <div class="kpi-card__value num" style="font-size:1.15rem;">Tiền mặt ${cashPct}% • QR ${qrPct}%</div>
        <div class="kpi-card__meta">TM: ${formatVND(rep.tienMat)} | QR: ${formatVND(rep.chuyenKhoanQR)}</div>
      </div>
    `;

    const chartEl = document.getElementById('dailyRevenueChart');
    renderDailyRevenueChart(chartEl, rep.dailySeries, formatVND, escapeHTML);

    const topEl = document.getElementById('topDishesList');
    if (!rep.topDishes.length) {
      topEl.innerHTML = `<div class="text-muted" style="font-size:13px;">Chưa có dữ liệu món bán trong kỳ này.</div>`;
    } else {
      const maxDish = Math.max(1, rep.topDishes[0].doanhThu);
      topEl.innerHTML = rep.topDishes.map((d, idx) => `
        <div>
          <div class="flex items-center justify-between" style="font-size:13px; margin-bottom:4px;">
            <span class="fw-700">${idx + 1}. ${escapeHTML(d.tenMon)}</span>
            <strong class="num text-brand">${formatVND(d.doanhThu)}</strong>
          </div>
          <div style="height:8px; border-radius:999px; background:var(--bg-subtle); overflow:hidden;">
            <div style="height:100%; width:${Math.round((d.doanhThu / maxDish) * 100)}%; background:var(--brand-primary); border-radius:999px;"></div>
          </div>
          <div class="text-muted mt-1" style="font-size:11.5px;">Số lượng bán: ${d.soLuong} phần</div>
        </div>
      `).join('');
    }

    const tbody = document.getElementById('reportInvoicesBody');
    if (!rep.paidOrders.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted" style="padding:24px;">Không có hóa đơn nào hoàn tất thanh toán trong khoảng thời gian đã chọn.</td></tr>`;
    } else {
      tbody.innerHTML = rep.paidOrders.map(o => {
        const methods = [...new Set((o.hoaDon.thanhToanLogs || []).map(l => l.phuongThuc))].join(' + ') || 'Tiền mặt';
        return `
          <tr>
            <td class="fw-800"><button type="button" class="invoice-detail-trigger" style="color:var(--brand-primary);font-weight:800;text-decoration:underline;text-underline-offset:3px;" data-order-id="${escapeHTML(o.maDon)}" aria-label="Xem chi tiết hóa đơn ${escapeHTML(o.hoaDon.maHoaDon)}">${escapeHTML(o.hoaDon.maHoaDon)}</button></td>
            <td>${escapeHTML(o.maDon)}</td>
            <td class="num">${escapeHTML(o.hoaDon.ngayLap)}</td>
            <td>${escapeHTML(o.khachHang)}</td>
            <td><span class="badge badge-info">${escapeHTML(methods)}</span></td>
            <td class="text-right num fw-800 text-brand">${formatVND(o.hoaDon.tongTienDaNhan)}</td>
          </tr>
        `;
      }).join('');
    }
  }

  function exportCSV() {
    if (!lastReport || !lastReport.paidOrders.length) {
      JollyUtils.showToast('Không có dữ liệu hóa đơn để xuất CSV.', 'warning');
      return;
    }
    const headers = ['MaHoaDon', 'MaDon', 'NgayLap', 'KhachHang', 'TongTienDaThu'];
    const rows = lastReport.paidOrders.map(o => [
      o.hoaDon.maHoaDon,
      o.maDon,
      o.hoaDon.ngayLap,
      `"${o.khachHang.replace(/"/g, '""')}"`,
      o.hoaDon.tongTienDaNhan
    ]);
    const csv = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Jollibee-DoanhThu-${JollyUtils.todayISO()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    JollyUtils.showToast('Đã tải xuống tệp báo cáo CSV!', 'success');
  }

  function openInvoice(orderId) {
    const order = lastReport?.paidOrders.find(item => item.maDon === orderId);
    if (!order) return;
    const { escapeHTML, formatVND } = JollyUtils;
    const items = order.items || [];
    const itemTotal = items.reduce((sum, item) => sum + Number(item.soLuong || 0) * Number(item.donGia || 0), 0);
    const payments = order.hoaDon.thanhToanLogs || [];
    document.getElementById('invoiceDetailTitle').textContent = `Hóa đơn ${order.hoaDon.maHoaDon}`;
    document.getElementById('invoiceDetailContent').innerHTML = `
      <div class="flex flex-wrap justify-between gap-2 mb-3 text-secondary" style="font-size:13px;">
        <span>Mã đơn: <strong>${escapeHTML(order.maDon)}</strong></span>
        <span>Khách hàng: <strong>${escapeHTML(order.khachHang || 'Khách lẻ')}</strong></span>
        <span>Ngày lập: <strong>${escapeHTML(order.hoaDon.ngayLap || '')}</strong></span>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Món đã thanh toán</th><th class="text-center">SL</th><th class="text-right">Đơn giá</th><th class="text-right">Thành tiền</th></tr></thead>
          <tbody>${items.length ? items.map(item => `
            <tr>
              <td><strong>${escapeHTML(item.tenMon || item.maMon || 'Món ăn')}</strong>${item.ghiChuMon ? `<div class="text-muted" style="font-size:12px;">${escapeHTML(item.ghiChuMon)}</div>` : ''}</td>
              <td class="text-center num">${Number(item.soLuong) || 0}</td>
              <td class="text-right num">${formatVND(Number(item.donGia) || 0)}</td>
              <td class="text-right num fw-700">${formatVND((Number(item.soLuong) || 0) * (Number(item.donGia) || 0))}</td>
            </tr>`).join('') : '<tr><td colspan="4" class="text-center text-muted">Đơn này chưa có chi tiết món.</td></tr>'}
          </tbody>
        </table>
      </div>
      <div class="flex-col gap-2 mt-4" style="font-size:14px;">
        <div class="flex justify-between"><span>Tổng tiền món:</span><strong class="num">${formatVND(itemTotal)}</strong></div>
        <div class="flex justify-between"><span>Thực thu:</span><strong class="num text-brand">${formatVND(order.hoaDon.tongTienDaNhan)}</strong></div>
      </div>
      ${payments.length ? `<div class="mt-4"><strong>Lịch sử thanh toán</strong><ul style="margin:8px 0 0; padding-left:20px;">${payments.map(payment => `<li>${escapeHTML(payment.phuongThuc || 'Thanh toán')} · ${formatVND(payment.soTienXacNhan)}${payment.thoiGianXacNhan ? ` · ${escapeHTML(payment.thoiGianXacNhan)}` : ''}</li>`).join('')}</ul></div>` : ''}
    `;
    document.getElementById('invoiceDetailModal').classList.add('open');
  }

  function closeInvoice() {
    document.getElementById('invoiceDetailModal').classList.remove('open');
  }

  document.addEventListener('DOMContentLoaded', () => {
    JollyShell.renderWorkspaceShell({
      activeKey: 'manager-dashboard',
      pageTitle: 'Báo cáo doanh thu',
      pageSubtitle: 'Phân hệ Quản lý nhà hàng • (BaoCaoDoanhThu)'
    });

    document.querySelectorAll('#reportPresetChips .chip').forEach(btn => {
      btn.addEventListener('click', () => applyPreset(btn.dataset.preset));
    });

    document.getElementById('reportFilterForm')?.addEventListener('submit', e => {
      e.preventDefault();
      document.querySelectorAll('#reportPresetChips .chip').forEach(b => b.classList.remove('active'));
      runReport();
    });

    document.getElementById('reportInvoicesBody')?.addEventListener('click', event => {
      const button = event.target.closest('.invoice-detail-trigger');
      if (button) openInvoice(button.dataset.orderId);
    });
    document.getElementById('invoiceDetailModal')?.addEventListener('click', event => {
      if (event.target.id === 'invoiceDetailModal') closeInvoice();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeInvoice();
    });

    applyPreset('7days');
  });

  global.ManagerDashboardPage = { exportCSV, openInvoice, closeInvoice };
})(window);
