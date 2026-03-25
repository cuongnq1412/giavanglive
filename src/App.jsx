import React, { useState } from 'react';
import Header from './components/Header';
import AdPopup from './components/AdPopup';
import PriceInfoBox from './components/PriceInfoBox';
import TradingViewChart from './components/TradingViewChart';
import KitcoCharts from './components/KitcoCharts';
import HiteTable from './components/HiteTable';
import HaiHongTable from './components/HaiHongTable';
import SummaryBoxes from './components/SummaryBoxes';
import GenericGoldTable from './components/GenericGoldTable';
import MinhChauTable from './components/MinhChauTable';
import SilverTable from './components/SilverTable';

import {
  useGoldPrice,
  useVNGold,
  useHite,
  useHaiHong,
  useNgocTham,
  useMinhChau,
  useManhHai,
  useGiaBac,
  usePopupConfig,
} from './hooks/index';
import { useSiteConfig } from './SiteConfigContext';
import { applyPriceAdjustmentToApiState, PRICE_ADJUSTMENT_SCALES } from './utils/siteConfig';

export default function App() {
  const [expanded, setExpanded] = useState(false);

  const siteConfig   = useSiteConfig();
  const wmOpacity    = siteConfig?.watermark?.opacity ?? 0.05;
  function wmText(key) {
    const wm = siteConfig?.watermark;
    if (!wm?.enabled) return null;
    const t = wm?.tables?.[key];
    if (t?.enabled === false) return null;
    return t?.text || siteConfig?.site_domain || 'giavanglive.com';
  }

  const goldPrice  = useGoldPrice();
  const vnGold     = useVNGold();
  const hite       = useHite();
  const haiHong    = useHaiHong();
  const ngocTham   = useNgocTham();
  const minhChau   = useMinhChau();
  const manhHai    = useManhHai();
  const giaBac     = useGiaBac();
  const popupCfg   = usePopupConfig();
  const priceAdjustments = siteConfig?.price_adjustments || {};

  const adjustedHite = applyPriceAdjustmentToApiState(hite, priceAdjustments.hite, {
    only999: true,
    scale: PRICE_ADJUSTMENT_SCALES.hite,
  });
  const adjustedHaiHong = applyPriceAdjustmentToApiState(haiHong, priceAdjustments.haihong, {
    scale: PRICE_ADJUSTMENT_SCALES.haihong,
  });
  const adjustedNgocTham = applyPriceAdjustmentToApiState(ngocTham, priceAdjustments.ngoctham, {
    scale: PRICE_ADJUSTMENT_SCALES.ngoctham,
  });
  const adjustedMinhChau = applyPriceAdjustmentToApiState(minhChau, priceAdjustments.minhchau, {
    scale: PRICE_ADJUSTMENT_SCALES.minhchau,
  });
  const adjustedManhHai = applyPriceAdjustmentToApiState(manhHai, priceAdjustments.manhhai, {
    scale: PRICE_ADJUSTMENT_SCALES.manhhai,
  });
  const adjustedGiaBac = applyPriceAdjustmentToApiState(giaBac, priceAdjustments.giabac, {
    scale: PRICE_ADJUSTMENT_SCALES.giabac,
  });

  const ngocThamBoxes = adjustedNgocTham?.data?.summary_boxes || [];
  const minhChauBoxes = adjustedMinhChau?.data?.summary_boxes || [];
  const manhHaiBoxes  = adjustedManhHai?.data?.summary_boxes  || [];

  return (
    <>
      <style>{`:root{--wm-opacity:${wmOpacity}}`}</style>
      {/* Ad Popup */}
      {popupCfg?.data && <AdPopup config={popupCfg.data} />}

      <div id="main-container" className={expanded ? 'container-fluid' : 'container'}>
        <div className={`main-container ${expanded ? 'main-container-expanded' : ''}`}>
          {/* World gold price */}
          <PriceInfoBox goldData={goldPrice} />

          {/* TradingView XAU/USD + expand button */}
          <section className={`mt-4 world-chart-section ${expanded ? 'world-chart-expanded' : ''}`}>
            <div className="card shadow-sm">
              <div className="card-header bg-white border-bottom">
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                  <h2 className="box-headline mb-0">
                    <i className="fas fa-chart-line text-warning"></i>{' '}
                    Biểu đồ giá vàng thế giới trực tiếp
                  </h2>
                  <button
                    id="phong_to"
                    className="btn btn-primary btn-sm"
                    onClick={() => setExpanded(e => !e)}
                    title={expanded ? 'Thu nhỏ biểu đồ' : 'Phóng to biểu đồ'}
                  >
                    <i className={`fas ${expanded ? 'fa-compress' : 'fa-expand'}`}></i>{' '}
                    {expanded ? 'Thu nhỏ' : 'Phóng to'}
                  </button>
                </div>
              </div>
              <div className="card-body p-0">
                <div className="tradingview-widget-container">
                  <iframe
                    scrolling="no"
                    allowTransparency="true"
                    frameBorder="0"
                    src="https://www.tradingview-widget.com/embed-widget/advanced-chart/?locale=vi_VN#%7B%22width%22%3A%22100%25%22%2C%22height%22%3A%22100%25%22%2C%22symbol%22%3A%22FX_IDC%3AXAUUSD%22%2C%22interval%22%3A%225%22%2C%22timezone%22%3A%22Asia%2FHo_Chi_Minh%22%2C%22theme%22%3A%22light%22%2C%22style%22%3A%221%22%2C%22backgroundColor%22%3A%22rgba(255%2C255%2C255%2C1)%22%2C%22withdateranges%22%3Atrue%2C%22hide_side_toolbar%22%3Afalse%2C%22allow_symbol_change%22%3Atrue%2C%22details%22%3Atrue%2C%22hotlist%22%3Atrue%2C%22show_popup_button%22%3Atrue%2C%22support_host%22%3A%22https%3A%2F%2Fwww.tradingview.com%22%7D"
                    title="advanced chart TradingView widget"
                    lang="en"
                    style={{ userSelect: 'none', boxSizing: 'border-box', display: 'block', height: 'calc(100% - 32px)', width: '100%' }}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Kitco charts */}
          <KitcoCharts />

          <hr className="my-5" />

          {/* ===== GIÁ VÀNG TRONG NƯỚC ===== */}
          <section className="mt-4">
            <b><h1 className="section-title">Giá vàng trong nước hôm nay</h1></b>

            {/* Hướng Dịu */}
            <HiteTable hiteData={adjustedHite} wmText={wmText('hite')} />

            {/* Hải Hồng */}
            <HaiHongTable haiHongData={adjustedHaiHong} wmText={wmText('haihong')} />

            {/* Ngọc Thẩm summary + table */}
            <SummaryBoxes boxes={ngocThamBoxes} />
            <GenericGoldTable
              apiData={adjustedNgocTham}
              title="Bảng giá vàng Ngọc Thẩm"
              icon="fa-gem text-info"
              theadClass="table-info"
              wmClass="wm-3"
              wmText={wmText('ngoctham')}
            />

            {/* Minh Châu summary + table */}
            <SummaryBoxes boxes={minhChauBoxes} />
            <MinhChauTable apiData={adjustedMinhChau} wmText={wmText('minhchau')} />

            {/* Mạnh Hải summary + table */}
            <SummaryBoxes boxes={manhHaiBoxes} />
            <GenericGoldTable
              apiData={adjustedManhHai}
              title="Bảng giá vàng Bảo Tín Mạnh Hải"
              icon="fa-coins text-warning"
              theadClass="table-warning"
              wmClass="wm-5"
              wmText={wmText('manhhai')}
            />
          </section>

          <hr className="my-5" />

          {/* ===== GIÁ BẠC TRONG NƯỚC ===== */}
          <section className="mt-4">
            <b><h1 className="section-title">Giá bạc trong nước hôm nay</h1></b>

            {/* TradingView XAG/USD */}
            <TradingViewChart symbol="silver" />

            {/* Silver table */}
            <div className="mt-4">
              <SilverTable giaBacData={adjustedGiaBac} wmText={wmText('giabac')} />
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
