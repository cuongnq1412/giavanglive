import React from 'react';
import { formatVNDPrice } from '../utils/format';

/**
 * Generic gold table for Ngọc Thẩm and Mạnh Hải (3 cols: name, buy, sell)
 * Props:
 *   apiData   - the hook result ({ data, loading, error })
 *   title     - card header title string
 *   icon      - FA icon class e.g. "fa-gem text-info"
 *   theadClass - Bootstrap table head class e.g. "table-info"
 *   wmClass   - watermark class e.g. "wm-3"
 *   colSpan   - number of cols (default 3)
 */
export default function GenericGoldTable({ apiData, title, icon, theadClass = 'table-info', wmClass = 'wm-3', wmText }) {
  const result = apiData?.data;
  const rows = result?.success && result?.data ? result.data : null;
  const updatedAt = result?.updated_at || '';
  const loading = apiData?.loading;

  const dateStr = updatedAt.split(' ')[1] || new Date().toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });

  return (
    <div className="card shadow-sm mb-3">
      <div className="card-header bg-white border-bottom">
        <h2 className="box-headline mb-2">
          <i className={`fas ${icon}`}></i>{' '}
          {title} ngày {dateStr}
        </h2>
        <p className="mb-0 text-muted small">
          Cập nhật mới nhất lúc {updatedAt || 'Đang tải...'}
        </p>
      </div>

      <div className="card-body p-0">
        <div className="table-responsive">
          <table
            className={`table table-hover table-bordered mb-0${wmText != null ? ` wm-base ${wmClass}` : ''}`}
            {...(wmText != null ? { 'data-wm': wmText } : {})}
          >
            <thead className={theadClass}>
              <tr>
                <th>Loại vàng</th>
                <th className="text-end" style={{ color: '#089981' }}>Mua vào</th>
                <th className="text-end" style={{ color: '#f23645' }}>Bán ra</th>
              </tr>
            </thead>
            <tbody>
              {loading && !rows ? (
                <tr><td colSpan={3} className="loading-row"><span className="spinner me-2"></span>Đang tải dữ liệu...</td></tr>
              ) : rows ? rows.map((item, i) => (
                <tr key={i}>
                  <td><strong>{item.name}</strong></td>
                  <td className="text-end price-buy">{item.buy > 0 ? formatVNDPrice(item.buy) : '-'}</td>
                  <td className="text-end price-sell">{item.sell > 0 ? formatVNDPrice(item.sell) : '-'}</td>
                </tr>
              )) : (
                <tr><td colSpan={3} className="loading-row text-danger">Không thể tải dữ liệu</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="card-footer bg-light text-end">
          <small className="text-muted">Cập nhật lúc: {updatedAt || 'Đang tải...'}</small>
        </div>
      </div>
    </div>
  );
}
