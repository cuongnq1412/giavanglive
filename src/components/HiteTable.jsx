import React from 'react';
import { formatNumber } from '../utils/format';
import useLiveClock from '../hooks/useLiveClock';

function LoadingRow({ cols = 4 }) {
  return (
    <tr>
      <td colSpan={cols} className="loading-row">
        <span className="spinner me-2"></span>Đang tải dữ liệu...
      </td>
    </tr>
  );
}

export default function HiteTable({ hiteData, wmText }) {
  const clock = useLiveClock();
  const today = new Date().toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });

  const result = hiteData?.data;
  const rows = result?.success && result?.data ? result.data : null;
  const loading = hiteData?.loading;

  const items = rows ? rows.slice(0, 7) : [];
  const empties = rows ? Math.max(0, 7 - items.length) : 0;

  return (
    <div className="hite-table-container mb-3">
      <div className="hite-table-title">
        GIÁ VÀNG HÔM NAY - {today}
      </div>
      <table
        className={`hite-table${wmText != null ? ' wm-base wm-1' : ''}`}
        {...(wmText != null ? { 'data-wm': wmText } : {})}
      >
        <thead>
          <tr>
            <th style={{ width: '20%' }}>LOẠI VÀNG</th>
            <th style={{ width: '15%' }}>GIÁ MUA</th>
            <th style={{ width: '15%' }}>GIÁ BÁN</th>
            <th style={{ width: '50%', textAlign: 'center' }}>{clock}</th>
          </tr>
        </thead>
        <tbody>
          {loading && !rows && <LoadingRow cols={4} />}
          {items.map((item, i) =>
            i === 0 ? (
              <tr key={i}>
                <td className="gold-name">{item.name}</td>
                <td>{item.buy > 0 ? formatNumber(item.buy) : '0'}</td>
                <td>{item.sell > 0 ? formatNumber(item.sell) : '0'}</td>
                <td rowSpan={7} className="hite-chart-cell">
                  <img
                    src="https://www.kitco.com/chart-images/images/live/gold.gif"
                    alt="Kitco Gold Chart"
                  />
                </td>
              </tr>
            ) : (
              <tr key={i}>
                <td className="gold-name">{item.name}</td>
                <td>{item.buy > 0 ? formatNumber(item.buy) : '0'}</td>
                <td>{item.sell > 0 ? formatNumber(item.sell) : '0'}</td>
              </tr>
            )
          )}
          {Array.from({ length: empties }).map((_, i) => (
            <tr key={'e' + i}>
              <td className="gold-name">-</td>
              <td>-</td>
              <td>-</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
