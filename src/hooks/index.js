import useApiData from './useApiData';

export function useGoldPrice() {
  return useApiData('/api/get_gold_price_v2.php', 900000); // 15 phút
}

export function useVNGold() {
  return useApiData('/api/get_vn_gold.php', 900000); // 15 phút
}

export function useHite() {
  return useApiData('/api/scrape_hite.php', 900000); // 15 phút
}

export function useHaiHong() {
  return useApiData('/api/scrape_haihong.php', 900000); // 15 phút
}

export function useNgocTham() {
  return useApiData('/api/scrape_ngoctham.php', 900000); // 15 phút
}

export function useMinhChau() {
  return useApiData('/api/scrape_minhchau.php', 900000); // 15 phút
}

export function useManhHai() {
  return useApiData('/api/scrape_manhhai.php', 900000); // 15 phút
}

export function useGiaBac() {
  return useApiData('/api/scrape_giabac.php', 900000); // 15 phút
}

export function usePopupConfig() {
  return useApiData('/api/get_popup_config.php', 99999999); // load once
}
