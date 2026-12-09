/**
 * =============================================================================
 * DATA LAYER (LEGACY): DATASET KOSONG TANPA DATA DUMMY
 * =============================================================================
 * Seluruh data dummy telah dihapus agar aplikasi dimulai dari kondisi bersih.
 */

const RAW_MEMBERS_DATA = [];

function buildFullDataset() {
  return JSON.parse(JSON.stringify(RAW_MEMBERS_DATA));
}

const BOTTLENECK_STATS = [];

const PRODUCT_CATEGORIES_DATA = {
  labels: [],
  data: [],
  percentages: [],
  colors: []
};

window.SimHalalData = {
  getMembers: buildFullDataset,
  bottlenecks: BOTTLENECK_STATS,
  categories: PRODUCT_CATEGORIES_DATA
};
