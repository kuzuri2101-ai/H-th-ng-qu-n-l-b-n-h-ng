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
    if (!rep.dailySeries.length) {
      chartEl.innerHTML = `<div class="empty-state" style="margin:auto; padding:20px;"><div class="empty-state__title" style="font-size:14px;">Không có giao dịch trong kỳ chọn</div><div class="text-muted" style="font-size:12.5px;">Doanh thu = 0 đ (UC12 - Ngoại lệ A1).</div></div>`;
    } else {
      const maxRev = Math.max(1, ...rep.dailySeries.map(d => d.revenue));
      chartEl.innerHTML = rep.dailySeries.map(d => {
        const h = Math.max(14, Math.round((d.revenue / maxRev) * 140));
        return `
          <div class="chart-bar-col">
            <span class="chart-bar-val num">${Math.round(d.revenue / 1000)}k</span>
            <div class="chart-bar-fill" style="height:${h}px;" title="${d.date}: ${formatVND(d.revenue)}"></div>
            <span class="chart-bar-lbl num">${d.date.slice(5)}</span>
          </div>
        `;
      }).join('');
    }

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
            <td class="fw-800">${escapeHTML(o.hoaDon.maHoaDon)}</td>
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
    a.download = `JollyPOS-DoanhThu-${JollyUtils.todayISO()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    JollyUtils.showToast('Đã tải xuống tệp báo cáo CSV!', 'success');
  }

  document.addEventListener('DOMContentLoaded', () => {
    JollyShell.renderWorkspaceShell({
      activeKey: 'manager-dashboard',
      pageTitle: 'Báo cáo doanh thu',
      pageSubtitle: 'Phân hệ Quản lý nhà hàng • UC12 (BaoCaoDoanhThu)'
    });

    document.querySelectorAll('#reportPresetChips .chip').forEach(btn => {
      btn.addEventListener('click', () => applyPreset(btn.dataset.preset));
    });

    document.getElementById('reportFilterForm')?.addEventListener('submit', e => {
      e.preventDefault();
      document.querySelectorAll('#reportPresetChips .chip').forEach(b => b.classList.remove('active'));
      runReport();
    });

    applyPreset('7days');
  });

  global.ManagerDashboardPage = { exportCSV };
})(window);
