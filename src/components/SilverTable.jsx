import React from 'react';
import { formatVND } from '../utils/format';

export default function SilverTable({ giaBacData, wmText }) {
  const result = giaBacData?.data;
  const rows = result?.success && result?.data ? result.data : null;
  const notes = result?.notes || [];
  const updatedAt = result?.updated_at || '';
  const loading = giaBacData?.loading;

  let currentCategory = '';

  return (
    <div className="card shadow-sm mb-3">
      <div className="card-header bg-white border-bottom">
        <h2 className="box-headline mb-2">
          <i className="fas fa-gem text-info"></i>{' '}
          Bảng giá bạc Phú Quý hôm nay
        </h2>
        <p className="mb-0 text-muted small">
          Bảng giá bạc được cập nhật mới nhất lúc {updatedAt || 'Đang tải...'}
        </p>
      </div>
      <div className="card-body p-0">
        <div className="table-responsive">
          <table
            className={`table table-hover table-bordered mb-0 giabac-table${wmText != null ? ' wm-base wm-1' : ''}`}
            {...(wmText != null ? { 'data-wm': wmText } : {})}
          >
            <colgroup>
              <col style={{ width: '40%' }} />
              <col style={{ width: '15%' }} />
              <col style={{ width: '20%' }} />
              <col style={{ width: '25%' }} />
            </colgroup>
            <thead>
              <tr>
                <th className="text-center fw-bold">SẢN PHẨM</th>
                <th className="text-center fw-bold">ĐƠN VỊ</th>
                <th className="text-center fw-bold">GIÁ MUA VÀO</th>
                <th className="text-center fw-bold">GIÁ BÁN RA</th>
              </tr>
            </thead>
            <tbody>
              {loading && !rows ? (
                <tr><td colSpan={4} className="loading-row"><span className="spinner me-2"></span>Đang tải dữ liệu...</td></tr>
              ) : rows ? (() => {
                let cc = '';
                return rows.flatMap((item, i) => {
                  const out = [];
                  if (item.category && item.category !== cc) {
                    cc = item.category;
                    out.push(
                      <tr key={'cat-' + i}>
                        <td colSpan={4}><strong>{cc}</strong></td>
                      </tr>
                    );
                  }
                  out.push(
                    <tr key={i}>
                      <td>{item.name}</td>
                      <td className="text-center">{item.unit}</td>
                      <td className="text-center">{item.buy > 0 ? formatVND(item.buy) : '-'}</td>
                      <td className="text-center">{item.sell > 0 ? formatVND(item.sell) : '-'}</td>
                    </tr>
                  );
                  return out;
                });
              })() : (
                <tr><td colSpan={4} className="loading-row text-danger">Không thể tải dữ liệu giá bạc</td></tr>
              )}
            </tbody>
          </table>
        </div>
        {notes.length > 0 && (
          <div className="p-2">
            {notes.map((note, i) => (
              <p key={i} className="text-muted small mb-1">
                <i className="fas fa-info-circle me-1"></i>{note}
              </p>
            ))}
          </div>
        )}
        <div className="card-footer bg-light">
          <small className="text-muted">Cập nhật lúc: {updatedAt || 'Đang tải...'}</small>
        </div>
      </div>
    </div>
  );
}
