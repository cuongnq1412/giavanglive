import React, { useState } from 'react';
import { formatNumber, formatVND, formatTimestamp } from '../utils/format';

export default function PriceInfoBox({ goldData, expanded, onToggleExpand }) {
  const d = goldData?.data;
  const priceData = d?.success && d?.data ? d.data : null;

  const price = priceData?.price ?? 0;
  const change = priceData?.change ?? 0;
  const percent = parseFloat(priceData?.percent) || 0;
  const isUp = change >= 0;

  const vndPerOunce = priceData?.vnd_per_ounce ?? 0;
  const vndPerLuong = priceData?.vnd_per_luong ?? 0;
  const ts = priceData?.timestamp ? formatTimestamp(priceData.timestamp) : 'Đang tải...';

  return (
    <div className="price-info-box mb-3">
      <h1 className="price-title">GIÁ VÀNG THẾ GIỚI - XAU/USD</h1>
      <p className="update-time">Cập nhật lúc: {ts}</p>

      <div className="price-display">
        <span className="current-price">
          {price ? formatNumber(price) : '...'}
        </span>
        <span className="currency">USD</span>
        <span className={`price-badge ${isUp ? 'up' : 'down'}`}>
          <i className={`fas fa-arrow-${isUp ? 'up' : 'down'} me-1`}></i>
          {isUp ? '+' : ''}{formatNumber(change)}
          {' '}({isUp ? '+' : ''}{formatNumber(percent)}%)
        </span>
      </div>

      <div className="price-details">
        <p>
          Giá vàng quốc tế (XAU) hôm nay là{' '}
          <strong>{price ? formatNumber(price) + ' USD' : 'Đang tải...'}</strong>{' '}
          (cập nhật lúc {ts}).
        </p>
        <p>
          Giá vàng thế giới nhìn chung có{' '}
          <span className={isUp ? 'trend-up' : 'trend-down'}>
            {isUp ? 'tăng' : 'giảm'} {isUp ? '+' : '-'}{formatNumber(Math.abs(percent))}% trong 24 giờ qua
          </span>
          , tương ứng{' '}
          <span className={isUp ? 'trend-up' : 'trend-down'}>
            {isUp ? 'tăng +' : 'giảm '}{formatNumber(Math.abs(change))} USD/Ounce
          </span>.
        </p>
        <p>Quy đổi theo tỷ giá Vietcombank thì{' '}
          <strong>1 Ounce = {vndPerOunce ? formatVND(vndPerOunce) + ' VND' : 'Đang tải...'}</strong>.
        </p>
        <p className="text-muted" style={{ fontSize: 13 }}>
          1 Lượng vàng = 1.20565303 Ounce (1 Ounce = 0.829426027 lượng vàng/cây vàng)
        </p>
        <div className="vnd-conversion">
          Vậy <strong>1 cây vàng theo giá vàng thế giới quy đổi sang tiền Việt Nam Đồng có giá là{' '}
            <span>{vndPerLuong ? formatVND(vndPerLuong) + ' VND' : 'Đang tải...'}</span>
          </strong>.
        </div>
      </div>
    </div>
  );
}
