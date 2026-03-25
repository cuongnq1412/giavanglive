import React from 'react';

export default function KitcoCharts() {
  return (
    <section className="mt-4">
      <div className="card shadow-sm">
        <div className="card-header bg-white border-bottom">
          <h2 className="box-headline mb-0">
            <i className="fas fa-chart-area text-warning"></i>{' '}
            Giá vàng Kitco hôm nay
          </h2>
        </div>
        <div className="card-body">
          <div className="text-center">
            <img
              src="https://www.kitco.com/chart-images/images/live/gold.gif"
              alt="Live 24hrs gold chart"
              className="img-fluid kitco-img"
            />
            <p className="text-muted mt-2">Biểu đồ giá vàng thế giới 24h (Nguồn: Kitco)</p>
          </div>

          <div className="text-center mt-4">
            <img
              src="https://www.kitco.com/chart-images/images/live/nygold.gif"
              alt="Live New York gold Chart"
              className="img-fluid kitco-img"
            />
            <p className="text-muted mt-2">Biểu đồ giá vàng New York (Nguồn: Kitco)</p>
          </div>

          <div className="box-content mt-3">
            <h3 className="h5">Biểu đồ Kitco:</h3>
            <p>Mỗi màu tương ứng với mỗi ngày giao dịch.</p>
            <p><strong className="text-success">Màu xanh</strong> lá cây là giá ngày hiện tại.</p>
            <p><strong className="text-danger">Màu đỏ</strong> là giá ngày hôm qua.</p>
            <p><strong className="text-primary">Màu xanh da trời</strong> là giá ngày hôm kia.</p>
            <p>Giá kết thúc ngày hôm trước là giá khởi đầu ngày hôm sau.</p>
            <p>Hai trục thời gian ở dưới cùng, một theo giờ New York, một theo giờ chuẩn GMT.</p>
            <p>Các thanh (tên sàn giao dịch) trên các trục thời gian này, có độ dài tương ứng với thời gian giao dịch của sàn giao dịch đó. Các sàn chính là New York (USD), London (Bảng Anh) và HongKong.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
