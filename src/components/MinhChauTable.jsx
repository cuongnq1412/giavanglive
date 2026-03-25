import React from 'react';
import { formatVNDPrice } from '../utils/format';

/**
 * Minh Châu table has 4 cols: brand (rowspan), name, buy, sell
 */
export default function MinhChauTable({ apiData, wmText }) {
  const result = apiData?.data;
  const rows = result?.success && result?.data ? result.data : null;
  const updatedAt = result?.updated_at || '';
  const loading = apiData?.loading;

  const dateStr = updatedAt.split(' ')[1] || new Date().toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });

  // Build rows with brand rowspan
  let lastBrand = '';
  const brandCounts = {};
  if (rows) {
    rows.forEach(item => {
      const brand = item.brand || '';
      brandCounts[brand] = (brandCounts[brand] || 0) + 1;
    });
  }

  return (
    <div className="card shadow-sm mb-3">
      <div className="card-header bg-white border-bottom">
        <h2 className="box-headline mb-2">
          <i className="fas fa-store text-primary"></i>{' '}
          Bảng giá vàng Bảo Tín Minh Châu ngày {dateStr}
        </h2>
        <p className="mb-0 text-muted small">
          Bảng giá vàng Bảo Tín Minh Châu được cập nhật mới nhất lúc {updatedAt || 'Đang tải...'}
        </p>
      </div>
      <div className="card-body p-0">
        <div className="table-responsive">
          <table
            className={`table table-hover table-bordered mb-0${wmText != null ? ' wm-base wm-4' : ''}`}
            {...(wmText != null ? { 'data-wm': wmText } : {})}
          >
            <thead className="table-primary">
              <tr>
                <th colSpan={2}>Loại vàng</th>
                <th className="text-end" style={{ color: '#089981' }}>Mua vào</th>
                <th className="text-end" style={{ color: '#f23645' }}>Bán ra</th>
              </tr>
            </thead>
            <tbody>
              {loading && !rows ? (
                <tr><td colSpan={4} className="loading-row"><span className="spinner me-2"></span>Đang tải dữ liệu từ Minh Châu...</td></tr>
              ) : rows ? (() => {
                let lb = '';
                return rows.map((item, i) => {
                  const brand = item.brand || '';
                  const buyPrice = item.buy > 0 ? formatVNDPrice(item.buy) : '-';
                  const sellPrice = item.sell > 0 ? formatVNDPrice(item.sell) : '-';
                  if (brand !== lb) {
                    lb = brand;
                    const rowspan = brandCounts[brand] || 1;
                    return (
                      <tr key={i}>
                        <td rowSpan={rowspan} className="align-middle"><strong>{brand}</strong></td>
                        <td>{item.name}</td>
                        <td className="text-end price-buy">{buyPrice}</td>
                        <td className="text-end price-sell">{sellPrice}</td>
                      </tr>
                    );
                  }
                  return (
                    <tr key={i}>
                      <td>{item.name}</td>
                      <td className="text-end price-buy">{buyPrice}</td>
                      <td className="text-end price-sell">{sellPrice}</td>
                    </tr>
                  );
                });
              })() : (
                <tr><td colSpan={4} className="loading-row text-danger">Không thể tải dữ liệu</td></tr>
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
