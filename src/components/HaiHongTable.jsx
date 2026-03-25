import React from 'react';
import { formatVNDPrice, formatSilverPrice } from '../utils/format';
import useLiveClock from '../hooks/useLiveClock';

export default function HaiHongTable({ haiHongData, wmText }) {
  const clock = useLiveClock();
  const result = haiHongData?.data;
  const rows = result?.success && result?.data ? result.data : null;
  const loading = haiHongData?.loading;

  return (
    <div className="card haihong-card shadow-sm mb-3">
      <div className="card-header haihong-card-header">
        <h2 className="box-headline mb-2">
          <i className="fas fa-ring"></i>{' '}
          Bảng giá vàng bạc Hải Hồng
        </h2>
        <p className="mb-0 small">
          <i className="fas fa-clock"></i> Cập nhật lúc <span>{clock}</span>
        </p>
      </div>
      <div className="card-body p-0">
        <div className="table-responsive">
          <table
            className={`table mb-0 haihong-table${wmText != null ? ' wm-base wm-2' : ''}`}
            {...(wmText != null ? { 'data-wm': wmText } : {})}
          >
            <thead>
              <tr>
                <th>Loại vàng/bạc</th>
                <th>Giá mua</th>
                <th>Giá bán</th>
              </tr>
            </thead>
            <tbody>
              {loading && !rows ? (
                <tr><td colSpan={3} className="loading-row"><span className="spinner me-2"></span>Đang tải dữ liệu từ Hải Hồng...</td></tr>
              ) : rows ? rows.map((item, i) => {
                const name = item.name
                  .replace(/Hải Hồng/gi, '')
                  .replace(/\s+/g, ' ')
                  .trim();
                const isSilver = item.name.toLowerCase().includes('bạc');
                const buyPrice = isSilver
                  ? (item.buy > 0 ? formatSilverPrice(item.buy) : '-')
                  : (item.buy > 0 ? formatVNDPrice(item.buy) : '-');
                const sellPrice = isSilver
                  ? (item.sell > 0 ? formatSilverPrice(item.sell) : '-')
                  : (item.sell > 0 ? formatVNDPrice(item.sell) : '-');
                return (
                  <tr key={i}>
                    <td><strong>{name}</strong></td>
                    <td className="text-center">{buyPrice}</td>
                    <td className="text-center">{sellPrice}</td>
                  </tr>
                );
              }) : (
                <tr><td colSpan={3} className="loading-row text-danger">Không thể tải dữ liệu</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
