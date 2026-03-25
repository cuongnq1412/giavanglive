import React from 'react';

const XAUUSD_SRC =
  "https://www.tradingview-widget.com/embed-widget/advanced-chart/?locale=vi_VN#%7B%22width%22%3A%22100%25%22%2C%22height%22%3A%22100%25%22%2C%22symbol%22%3A%22FX_IDC%3AXAUUSD%22%2C%22interval%22%3A%225%22%2C%22timezone%22%3A%22Asia%2FHo_Chi_Minh%22%2C%22theme%22%3A%22light%22%2C%22style%22%3A%221%22%2C%22backgroundColor%22%3A%22rgba(255%2C255%2C255%2C1)%22%2C%22withdateranges%22%3Atrue%2C%22hide_side_toolbar%22%3Afalse%2C%22allow_symbol_change%22%3Atrue%2C%22details%22%3Atrue%2C%22hotlist%22%3Atrue%2C%22show_popup_button%22%3Atrue%2C%22support_host%22%3A%22https%3A%2F%2Fwww.tradingview.com%22%7D";

const XAGUSD_SRC =
  "https://www.tradingview-widget.com/embed-widget/advanced-chart/?locale=vi_VN#%7B%22width%22%3A%22100%25%22%2C%22height%22%3A%22100%25%22%2C%22symbol%22%3A%22OANDA%3AXAGUSD%22%2C%22interval%22%3A%225%22%2C%22timezone%22%3A%22Asia%2FHo_Chi_Minh%22%2C%22theme%22%3A%22light%22%2C%22style%22%3A%221%22%2C%22backgroundColor%22%3A%22rgba(255%2C255%2C255%2C1)%22%2C%22withdateranges%22%3Atrue%2C%22hide_side_toolbar%22%3Afalse%2C%22allow_symbol_change%22%3Atrue%2C%22details%22%3Atrue%2C%22hotlist%22%3Atrue%2C%22show_popup_button%22%3Atrue%2C%22support_host%22%3A%22https%3A%2F%2Fwww.tradingview.com%22%7D";

export default function TradingViewChart({ symbol = 'gold' }) {
  const src = symbol === 'silver' ? XAGUSD_SRC : XAUUSD_SRC;
  const title = symbol === 'silver'
    ? 'Biểu đồ giá bạc thế giới trực tiếp (XAG/USD)'
    : 'Biểu đồ giá vàng thế giới trực tiếp';
  const icon = symbol === 'silver' ? 'fa-chart-line text-info' : 'fa-chart-line text-warning';

  return (
    <section className="mt-4">
      <div className="card shadow-sm">
        <div className="card-header bg-white border-bottom">
          <h2 className="box-headline mb-0">
            <i className={`fas ${icon}`}></i>
            {' '}{title}
          </h2>
        </div>
        <div className="card-body p-0">
          <div className="tradingview-widget-container">
            <iframe
              scrolling="no"
              allowTransparency="true"
              frameBorder="0"
              src={src}
              title={title}
              lang="en"
              style={{ userSelect: 'none', boxSizing: 'border-box', display: 'block', height: 'calc(100% - 32px)', width: '100%' }}
            />
            <div style={{ fontSize: 13, lineHeight: '32px', textAlign: 'center', color: '#B2B5BE' }}></div>
          </div>
        </div>
      </div>
    </section>
  );
}
