import React from 'react';
import { formatVNDPrice } from '../utils/format';

export default function SummaryBoxes({ boxes }) {
  if (!boxes || boxes.length === 0) return null;

  return (
    <div className="row mb-3">
      {boxes.map((box, i) => {
        const colorClass = i === 0 ? '' : 'gold-type-nhan';
        const icon = i === 0 ? '⬤' : '○';
        return (
          <div key={i} className="col-md-6 mb-3">
            <div className="gold-summary-box">
              <h3 className={`gold-type-icon ${colorClass}`}>
                {icon} {box.name}
              </h3>
              <div className="price-row">
                <div className="price-item">
                  <div className="label">MUA VÀO</div>
                  <div className="value buy">{formatVNDPrice(box.buy)}</div>
                  <div className="unit">x1000đ/lượng</div>
                </div>
                <div className="divider"></div>
                <div className="price-item">
                  <div className="label">BÁN RA</div>
                  <div className="value sell">{formatVNDPrice(box.sell)}</div>
                  <div className="unit">x1000đ/lượng</div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
