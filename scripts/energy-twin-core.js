/**
 * Sainoi Energy Dashboard & 3D Building Digital Twin - Core Engine
 * Data Layer, Calculation Layer, State Management, Allocation Manager, and Analytics
 */

(function (window) {
  'use strict';

  // Defensive CSV Sanitizer against Formula Injection (CSV Injection)
  function sanitizeCsvValue(val) {
    if (val === null || val === undefined) return '';
    let str = String(val).replace(/"/g, '""');
    if (/^[=\+\-@\t\r]/.test(str)) {
      str = "'" + str;
    }
    return `"${str}"`;
  }

  // EnergyTwin Data and State Store
  const EnergyTwin = {
    // Loaded Raw Datasets
    mappingData: null,
    summaryData: null,
    validationData: null,
    fullEnergyDb: null,
    meaData: null,
    aliasData: null,
    eventLogs: [],
    allocationRows: [],
    customAllocations: null, // from localStorage

    // Active State
    state: {
      year: '2026',
      monthFrom: 1,           // 1-12
      monthTo: 12,           // 1-12 (defaults to full year matching index.html)
      month: '2026-06',      // backwards-compatibility
      week: '',
      department: 'ALL',
      colorMode: 'total_kwh', // total_kwh | mom_change | target_status | data_quality | energy_intensity
      visualMode: 'heatmap',  // heatmap | bars | flow
      theme: 'day',           // day | night
      selectedBuildingId: null,
      comparisonBuildings: [],
      qualityLevel: 'high',   // high | medium | low
      showLabels: true,
      showShadows: true,
      isPlayingTimeline: false,
      isKioskMode: false,
      viewMode: 'split'       // '3d' | 'split' | '2d'
    },

    // Listeners for state change
    subscribers: [],

    // Memoization Caches
    _aliasCache: {},
    _buildingsCache: null,
    _buildingsCacheKey: '',
    _campusTotalCache: null,
    _campusTotalCacheKey: '',

    invalidateCache() {
      this._buildingsCache = null;
      this._buildingsCacheKey = '';
      this._campusTotalCache = null;
      this._campusTotalCacheKey = '';
    },

    subscribe(callback) {
      if (typeof callback === 'function') {
        this.subscribers.push(callback);
      }
    },

    addListener(callback) {
      this.subscribe(callback);
    },

    get allocationData() {
      return this.customAllocations || this.allocationRows || [];
    },

    get currentBuildings() {
      return this.getBuildingsList();
    },

    notify(changeKey) {
      this.subscribers.forEach((cb) => {
        try {
          cb(this.state, changeKey);
        } catch (e) {
          console.error('Subscriber callback error:', e);
        }
      });
    },

    setState(updates) {
      const keys = Object.keys(updates);
      const cacheAffecting = ['year', 'monthFrom', 'monthTo', 'department', 'month'];
      if (keys.some(k => cacheAffecting.includes(k))) {
        this.invalidateCache();
      }

      Object.assign(this.state, updates);
      if (updates.monthFrom !== undefined || updates.monthTo !== undefined || updates.year !== undefined) {
        const to = updates.monthTo !== undefined ? updates.monthTo : this.state.monthTo;
        const y = updates.year !== undefined ? updates.year : this.state.year;
        this.state.month = `${y}-${String(to).padStart(2, '0')}`;
      }
      this.notify(updates);
    },

    // Return list of active month strings 'YYYY-MM' within the selected range
    getActiveMonths() {
      const y = this.state.year || '2026';
      const from = Math.min(Math.max(Number(this.state.monthFrom) || 1, 1), 12);
      const to = Math.min(Math.max(Number(this.state.monthTo) || from, 1), 12);
      const start = Math.min(from, to);
      const end = Math.max(from, to);
      const months = [];
      for (let m = start; m <= end; m++) {
        months.push(`${y}-${String(m).padStart(2, '0')}`);
      }
      return months;
    },

    // Return list of previous year month strings 'YYYY-MM' for exact YoY comparison
    getPrevPeriodMonths() {
      const prevYear = String((Number(this.state.year) || 2026) - 1);
      const from = Math.min(Math.max(Number(this.state.monthFrom) || 1, 1), 12);
      const to = Math.min(Math.max(Number(this.state.monthTo) || from, 1), 12);
      const start = Math.min(from, to);
      const end = Math.max(from, to);
      const months = [];
      for (let m = start; m <= end; m++) {
        months.push(`${prevYear}-${String(m).padStart(2, '0')}`);
      }
      return months;
    },

    // Return formatted Thai period label
    getPeriodLabel() {
      const y = Number(this.state.year) || 2026;
      const yThai = y + 543;
      const from = Math.min(Math.max(Number(this.state.monthFrom) || 1, 1), 12);
      const to = Math.min(Math.max(Number(this.state.monthTo) || from, 1), 12);
      const start = Math.min(from, to);
      const end = Math.max(from, to);
      const TH_MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];

      if (start === 1 && end === 12) {
        return `ทั้งปี ${yThai}`;
      }
      if (start === end) {
        return `${TH_MONTHS[start - 1]} ${yThai}`;
      }
      return `${TH_MONTHS[start - 1]} – ${TH_MONTHS[end - 1]} ${yThai}`;
    },

    // Grand Total and Target comparison strictly synchronized with index.html
    getCampusTotal() {
      const cacheKey = `${this.state.year}|${this.state.monthFrom}|${this.state.monthTo}|${this.state.department}`;
      if (this._campusTotalCache && this._campusTotalCacheKey === cacheKey) {
        return this._campusTotalCache;
      }

      const activeMonths = this.getActiveMonths();
      const prevMonths = this.getPrevPeriodMonths();
      const y = Number(this.state.year) || 2026;
      const selectedDept = this.state.department;

      let totalKwh = 0;
      let prevTotalKwh = 0;

      if (selectedDept === 'ALL' && this.summaryData && this.summaryData.campus_monthly_totals) {
        activeMonths.forEach(m => {
          totalKwh += (this.summaryData.campus_monthly_totals[m] || 0);
        });
        prevMonths.forEach(pm => {
          prevTotalKwh += (this.summaryData.campus_monthly_totals[pm] || 0);
        });
      } else if (selectedDept !== 'ALL' && this.summaryData && this.summaryData.department_monthly_totals && this.summaryData.department_monthly_totals[selectedDept]) {
        activeMonths.forEach(m => {
          totalKwh += (this.summaryData.department_monthly_totals[selectedDept][m] || 0);
        });
        prevMonths.forEach(pm => {
          prevTotalKwh += (this.summaryData.department_monthly_totals[selectedDept][pm] || 0);
        });
      } else {
        const buildings = this.getBuildingsList();
        buildings.forEach(b => {
          if (b.monthly_kwh !== null) totalKwh += b.monthly_kwh;
          if (b.prev_kwh !== null) prevTotalKwh += b.prev_kwh;
        });
      }

      const targetRate = (y === 2026 ? 8 : (y === 2025 ? 5 : 0));
      let diffPct = null;
      let savedPct = null;
      let targetStatus = 'no_target';

      if (prevTotalKwh > 0 && totalKwh > 0) {
        diffPct = ((totalKwh - prevTotalKwh) / prevTotalKwh) * 100;
        savedPct = -diffPct;
        targetStatus = (savedPct >= targetRate) ? 'achieved' : (savedPct >= 0 ? 'reduced_below_target' : 'exceeded');
      }

      const result = {
        totalKwh,
        prevTotalKwh,
        diffPct,
        savedPct,
        targetRate,
        targetStatus,
        periodLabel: this.getPeriodLabel(),
        monthsCount: activeMonths.length,
        activeMonths,
        year: y
      };

      this._campusTotalCacheKey = cacheKey;
      this._campusTotalCache = result;
      return result;
    },

    // Initialization: Load datasets concurrently
    async init(basePath = '') {
      try {
        const cleanBase = basePath.endsWith('/') ? basePath : (basePath ? basePath + '/' : '');

        // Fetch essential datasets in parallel
        const [mappingRes, summaryRes, aliasRes, eventRes, meaRes, allocRes, valRes] = await Promise.all([
          fetch(cleanBase + 'data/building_mapping.json').catch(() => null),
          fetch(cleanBase + 'data/building_energy_summary.json').catch(() => null),
          fetch(cleanBase + 'data/building_alias.json').catch(() => null),
          fetch(cleanBase + 'data/event_logs.json').catch(() => null),
          fetch(cleanBase + 'data/mea_data.json').catch(() => null),
          fetch(cleanBase + 'data/department_allocation_buildings.csv').catch(() => null),
          fetch(cleanBase + 'data/validation_report.json').catch(() => null)
        ]);

        if (mappingRes && mappingRes.ok) this.mappingData = await mappingRes.json();
        if (summaryRes && summaryRes.ok) this.summaryData = await summaryRes.json();
        if (aliasRes && aliasRes.ok) this.aliasData = await aliasRes.json();
        if (eventRes && eventRes.ok) this.eventLogs = await eventRes.json();
        if (meaRes && meaRes.ok) this.meaData = await meaRes.json();
        if (valRes && valRes.ok) this.validationData = await valRes.json();

        // Robust fallback: if fetch failed (e.g. CORS on file:///), use pre-bundled global
        if (!this.mappingData && window.SAINOI_BUILDING_MAPPING) {
          this.mappingData = window.SAINOI_BUILDING_MAPPING;
        }

        // Parse allocation CSV
        if (allocRes && allocRes.ok) {
          const csvText = await allocRes.text();
          this.parseAllocationCsv(csvText);
        }

        // Check for saved custom allocations in localStorage
        this.loadCustomAllocations();

        // Check for saved custom 3D building layout in localStorage
        this.loadCustomLayout();

        // Initialize roads and load saved custom roads
        this.roads = JSON.parse(JSON.stringify(this.defaultRoads));
        this.loadCustomRoads();

        // Initialize water and load saved custom water
        this.water = JSON.parse(JSON.stringify(this.defaultWater));
        this.loadCustomWater();

        // Initialize landmarks and load saved custom landmarks
        this.landmarks = JSON.parse(JSON.stringify(this.defaultLandmarks));
        this.loadCustomLandmarks();

        // Initialize campus boundary extents
        this.loadCampusBounds();

        // Check and sync latest system default layout if available
        await this.syncLayoutWithSystemDefault(false);

        // Default year and month range (default to full year matching index.html)
        if (this.summaryData && this.summaryData.periods) {
          const months = this.summaryData.periods.months || [];
          if (months.length > 0) {
            const latestMonth = months[months.length - 1];
            this.state.year = latestMonth.substring(0, 4);
            this.state.monthFrom = 1;
            this.state.monthTo = 12;
            this.state.month = latestMonth;
          }
        }

        return true;
      } catch (err) {
        console.error('Failed to initialize EnergyTwin Core:', err);
        // Even if error, fallback to pre-bundled
        if (!this.mappingData && window.SAINOI_BUILDING_MAPPING) {
          this.mappingData = window.SAINOI_BUILDING_MAPPING;
        }
        return false;
      }
    },

    // Parse CSV Allocation data
    parseAllocationCsv(csvText) {
      this.allocationRows = [];
      const lines = csvText.split(/\r?\n/).filter(line => line.trim().length > 0);
      if (lines.length <= 1) return;

      const header = lines[0].split(',').map(h => h.trim());
      for (let i = 1; i < lines.length; i++) {
        // Handle quotes in CSV
        const row = lines[i].match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g) || lines[i].split(',');
        const cleanRow = row.map(cell => cell.replace(/^"(.*)"$/, '$1').trim());
        
        if (cleanRow.length >= 5) {
          this.allocationRows.push({
            source_row: cleanRow[0] || i,
            department: cleanRow[1] || '',
            allocation_ratio: parseFloat(cleanRow[2]) || 0,
            meter_id: cleanRow[3] || '',
            b_code: cleanRow[4] || '',
            floor: cleanRow[5] || '',
            subb_code: cleanRow[6] || '',
            building_name: cleanRow[7] || '',
            allocation_building_name: cleanRow[8] || cleanRow[7] || ''
          });
        }
      }
    },

    // Load custom allocations from localStorage and merge into mappingData
    loadCustomAllocations() {
      try {
        const saved = localStorage.getItem('sainoi_custom_allocations');
        if (saved) {
          this.customAllocations = JSON.parse(saved);
          this.applyAllocationsToMapping(this.customAllocations);
        }
      } catch (e) {
        console.warn('Could not load custom allocations from localStorage:', e);
      }
    },

    // Apply allocation rows into mappingData department_shares
    applyAllocationsToMapping(rows) {
      if (!this.mappingData || !this.mappingData.buildings) return;
      
      // Group by b_code
      const sharesByBuilding = {};
      rows.forEach(r => {
        if (!sharesByBuilding[r.b_code]) sharesByBuilding[r.b_code] = {};
        if (r.department && r.allocation_ratio > 0) {
          sharesByBuilding[r.b_code][r.department] = (sharesByBuilding[r.b_code][r.department] || 0) + r.allocation_ratio;
        }
      });

      for (const [bCode, shares] of Object.entries(sharesByBuilding)) {
        if (this.mappingData.buildings[bCode]) {
          this.mappingData.buildings[bCode].department_shares = shares;
          this.mappingData.buildings[bCode].departments = Object.keys(shares);
        }
      }
      this.invalidateCache();
    },

    // Save custom allocations to localStorage
    saveCustomAllocations(updatedRows) {
      try {
        localStorage.setItem('sainoi_custom_allocations', JSON.stringify(updatedRows));
        this.customAllocations = updatedRows;
        this.applyAllocationsToMapping(updatedRows);
        this.invalidateCache();
        this.notify('allocation_change');
        return true;
      } catch (e) {
        console.error('Failed to save allocations to localStorage:', e);
        return false;
      }
    },

    // Reset custom allocations to default CSV
    resetCustomAllocations() {
      localStorage.removeItem('sainoi_custom_allocations');
      this.customAllocations = null;
      if (this.allocationRows.length > 0) {
        this.applyAllocationsToMapping(this.allocationRows);
      }
      this.invalidateCache();
      this.notify('allocation_change');
    },

    // ── Campus Boundary Extents Management ──────────────────────
    defaultBounds: {
      minX: -210,
      maxX: 180,
      minZ: -220,
      maxZ: 140
    },
    bounds: null,

    loadCampusBounds() {
      try {
        const saved = localStorage.getItem('sainoi_campus_bounds');
        if (saved) {
          const parsed = JSON.parse(saved);
          const minX = parsed.minX !== undefined ? parsed.minX : parsed.xMin;
          const maxX = parsed.maxX !== undefined ? parsed.maxX : parsed.xMax;
          const minZ = parsed.minZ !== undefined ? parsed.minZ : parsed.zMin;
          const maxZ = parsed.maxZ !== undefined ? parsed.maxZ : parsed.zMax;
          this.bounds = {
            minX: minX !== undefined ? Number(minX) : this.defaultBounds.minX,
            maxX: maxX !== undefined ? Number(maxX) : this.defaultBounds.maxX,
            minZ: minZ !== undefined ? Number(minZ) : this.defaultBounds.minZ,
            maxZ: maxZ !== undefined ? Number(maxZ) : this.defaultBounds.maxZ
          };
        } else {
          this.bounds = { ...this.defaultBounds };
        }
      } catch (e) {
        this.bounds = { ...this.defaultBounds };
      }
      return this.bounds;
    },

    saveCampusBounds(newBounds) {
      if (!this.bounds) this.bounds = { ...this.defaultBounds };
      const minX = newBounds.minX !== undefined ? newBounds.minX : newBounds.xMin;
      const maxX = newBounds.maxX !== undefined ? newBounds.maxX : newBounds.xMax;
      const minZ = newBounds.minZ !== undefined ? newBounds.minZ : newBounds.zMin;
      const maxZ = newBounds.maxZ !== undefined ? newBounds.maxZ : newBounds.zMax;

      if (minX !== undefined && !isNaN(Number(minX))) this.bounds.minX = Math.round(Number(minX) / 10) * 10;
      if (maxX !== undefined && !isNaN(Number(maxX))) this.bounds.maxX = Math.round(Number(maxX) / 10) * 10;
      if (minZ !== undefined && !isNaN(Number(minZ))) this.bounds.minZ = Math.round(Number(minZ) / 10) * 10;
      if (maxZ !== undefined && !isNaN(Number(maxZ))) this.bounds.maxZ = Math.round(Number(maxZ) / 10) * 10;
      localStorage.setItem('sainoi_campus_bounds', JSON.stringify(this.bounds));
      if (this.notify) this.notify('layout_change');
      return this.bounds;
    },

    resetCampusBounds() {
      try {
        localStorage.removeItem('sainoi_campus_bounds');
        this.bounds = { ...this.defaultBounds };
        this.notify('layout_change');
        return this.bounds;
      } catch (e) {
        return this.defaultBounds;
      }
    },

    getCampusBounds() {
      if (!this.bounds) this.loadCampusBounds();
      return this.bounds;
    },

    // ── Custom 3D Building Layout Management ──────────────────────
    loadCustomLayout() {
      try {
        const saved = localStorage.getItem('sainoi_custom_layout');
        if (saved && this.mappingData && this.mappingData.buildings) {
          const custom = JSON.parse(saved);
          Object.entries(custom).forEach(([bid, pos]) => {
            if (this.mappingData.buildings[bid]) {
              if (!this.mappingData.buildings[bid].layout_position) {
                this.mappingData.buildings[bid].layout_position = { x: 0, y: 0, z: 0 };
              }
              if (pos.x !== undefined && !isNaN(Number(pos.x))) this.mappingData.buildings[bid].layout_position.x = Number(pos.x);
              if (pos.z !== undefined && !isNaN(Number(pos.z))) this.mappingData.buildings[bid].layout_position.z = Number(pos.z);
              if (pos.y !== undefined && !isNaN(Number(pos.y))) this.mappingData.buildings[bid].layout_position.y = Number(pos.y);
              if (pos.rotation_y !== undefined && !isNaN(Number(pos.rotation_y))) {
                this.mappingData.buildings[bid].rotation_y = Number(pos.rotation_y);
              }
              if (pos.hidden !== undefined) {
                this.mappingData.buildings[bid].hidden = Boolean(pos.hidden);
              }
              if (pos.dimensions || pos.width !== undefined || pos.depth !== undefined) {
                if (!this.mappingData.buildings[bid].dimensions) {
                  this.mappingData.buildings[bid].dimensions = { width: 20, depth: 20, height: 10 };
                }
                const dims = pos.dimensions || pos;
                if (dims.width !== undefined && !isNaN(Number(dims.width))) {
                  this.mappingData.buildings[bid].dimensions.width = Number(dims.width);
                }
                if (dims.depth !== undefined && !isNaN(Number(dims.depth))) {
                  this.mappingData.buildings[bid].dimensions.depth = Number(dims.depth);
                }
                if (dims.height !== undefined && !isNaN(Number(dims.height))) {
                  this.mappingData.buildings[bid].dimensions.height = Number(dims.height);
                }
              }
            }
          });
        }
      } catch (e) {
        console.warn('Could not load custom layout from localStorage:', e);
      }
    },

    saveCustomLayout(layoutMap) {
      try {
        let fullMap = {};
        try {
          const existing = localStorage.getItem('sainoi_custom_layout');
          if (existing) fullMap = JSON.parse(existing);
        } catch (_) {}

        Object.entries(layoutMap).forEach(([bid, pos]) => {
          if (this.mappingData && this.mappingData.buildings && this.mappingData.buildings[bid]) {
            if (!this.mappingData.buildings[bid].layout_position) {
              this.mappingData.buildings[bid].layout_position = { x: 0, y: 0, z: 0 };
            }
            if (pos.x !== undefined && !isNaN(Number(pos.x))) this.mappingData.buildings[bid].layout_position.x = Number(pos.x);
            if (pos.z !== undefined && !isNaN(Number(pos.z))) this.mappingData.buildings[bid].layout_position.z = Number(pos.z);
            if (pos.y !== undefined && !isNaN(Number(pos.y))) this.mappingData.buildings[bid].layout_position.y = Number(pos.y);
            if (pos.rotation_y !== undefined && !isNaN(Number(pos.rotation_y))) {
              this.mappingData.buildings[bid].rotation_y = Number(pos.rotation_y);
            }
            if (pos.hidden !== undefined) {
              this.mappingData.buildings[bid].hidden = Boolean(pos.hidden);
            }
            if (pos.dimensions || pos.width !== undefined || pos.depth !== undefined) {
              if (!this.mappingData.buildings[bid].dimensions) {
                this.mappingData.buildings[bid].dimensions = { width: 20, depth: 20, height: 10 };
              }
              const dims = pos.dimensions || pos;
              if (dims.width !== undefined && !isNaN(Number(dims.width))) {
                this.mappingData.buildings[bid].dimensions.width = Number(dims.width);
              }
              if (dims.depth !== undefined && !isNaN(Number(dims.depth))) {
                this.mappingData.buildings[bid].dimensions.depth = Number(dims.depth);
              }
              if (dims.height !== undefined && !isNaN(Number(dims.height))) {
                this.mappingData.buildings[bid].dimensions.height = Number(dims.height);
              }
            }
          }
          fullMap[bid] = { ...(fullMap[bid] || {}), ...pos };
        });
        localStorage.setItem('sainoi_custom_layout', JSON.stringify(fullMap));
        if (this.invalidateCache) this.invalidateCache();
        if (this.notify) this.notify('layout_change');
        return true;
      } catch (e) {
        console.error('Failed to save custom layout to localStorage:', e);
        return false;
      }
    },

    updateBuildingDimension(bid, dimKey, val) {
      if (!this.mappingData?.buildings?.[bid]) return false;
      const b = this.mappingData.buildings[bid];
      if (!b.dimensions) b.dimensions = { width: 20, depth: 20, height: 10 };
      const num = Number(val);
      if (isNaN(num) || num <= 0) return false;
      b.dimensions[dimKey] = num;
      return this.saveCustomLayout({ [bid]: { dimensions: { ...b.dimensions } } });
    },

    async syncLayoutWithSystemDefault(force = false) {
      try {
        const host = (typeof window !== 'undefined' && window.location && window.location.hostname) ? window.location.hostname : '127.0.0.1';
        let layout = null;
        try {
          const apiRes = await fetch('http://' + host + ':3333/api/get-default-layout', { cache: 'no-store' });
          if (apiRes.ok) layout = await apiRes.json();
        } catch (_) {}

        if (!layout) {
          const jsonRes = await fetch('data/campus_layout_default.json?t=' + Date.now(), { cache: 'no-store' });
          if (jsonRes.ok) layout = await jsonRes.json();
        }

        if (layout) {
          const lastSynced = typeof localStorage !== 'undefined' ? localStorage.getItem('sainoi_layout_last_synced') : null;
          const isNewSystemVersion = layout.updated_at && layout.updated_at !== lastSynced;
          const hasLocalDraft = typeof localStorage !== 'undefined' ? Boolean(localStorage.getItem('sainoi_custom_layout')) : false;

          // If forced, or if a new system version has been published, or if no local draft exists, sync!
          if (force || isNewSystemVersion || !hasLocalDraft) {
            if (typeof localStorage !== 'undefined') {
              try {
                localStorage.removeItem('sainoi_custom_layout');
                localStorage.removeItem('sainoi_custom_roads');
                localStorage.removeItem('sainoi_custom_water');
                localStorage.removeItem('sainoi_custom_landmarks');
                localStorage.removeItem('sainoi_campus_bounds');
                if (layout.updated_at) {
                  localStorage.setItem('sainoi_layout_last_synced', layout.updated_at);
                }
              } catch (_) {}
            }
            this.applyCompleteLayout(layout);
            return true;
          }
        }
      } catch (err) {
        console.warn('[EnergyTwin] Could not sync system layout:', err);
      }
      return false;
    },

    applyCompleteLayout(data) {
      if (!data) return;
      if (data.bounds && this.saveCampusBounds) {
        this.saveCampusBounds(data.bounds);
      }
      if (data.buildings && this.mappingData?.buildings) {
        Object.entries(data.buildings).forEach(([bid, b]) => {
          const target = this.mappingData.buildings[bid];
          if (target) {
            if (!target.layout_position) target.layout_position = { x: 0, y: 0, z: 0 };
            const pos = b.layout_position || { x: b.x, z: b.z };
            if (pos.x !== undefined) target.layout_position.x = Number(pos.x);
            if (pos.z !== undefined) target.layout_position.z = Number(pos.z);
            target.layout_position.y = 0;
            if (b.rotation_y !== undefined) target.rotation_y = Number(b.rotation_y);
            if (b.hidden !== undefined) target.hidden = Boolean(b.hidden);
            if (b.dimensions) {
              if (!target.dimensions) target.dimensions = {};
              if (b.dimensions.width !== undefined && !isNaN(Number(b.dimensions.width))) target.dimensions.width = Number(b.dimensions.width);
              if (b.dimensions.depth !== undefined && !isNaN(Number(b.dimensions.depth))) target.dimensions.depth = Number(b.dimensions.depth);
              if (b.dimensions.height !== undefined && !isNaN(Number(b.dimensions.height))) target.dimensions.height = Number(b.dimensions.height);
            }
          }
        });
      }
      if (data.roads && this.saveCustomRoads) {
        this.roads = JSON.parse(JSON.stringify(data.roads));
        this.saveCustomRoads(data.roads);
      }
      if (data.water && this.saveCustomWater) {
        this.water = JSON.parse(JSON.stringify(data.water));
        this.saveCustomWater(data.water);
      }
      if (data.landmarks && this.saveCustomLandmarks) {
        this.landmarks = JSON.parse(JSON.stringify(data.landmarks));
        this.saveCustomLandmarks(data.landmarks);
      }
      if (this.invalidateCache) this.invalidateCache();
      if (this.notify) this.notify('layout_change');
    },

    resetCustomLayout() {
      try {
        localStorage.removeItem('sainoi_custom_layout');
        const defaultSource = window.SAINOI_BUILDING_MAPPING || null;
        if (defaultSource && defaultSource.buildings && this.mappingData && this.mappingData.buildings) {
          Object.entries(defaultSource.buildings).forEach(([bid, orig]) => {
            if (this.mappingData.buildings[bid]) {
              if (orig.layout_position) this.mappingData.buildings[bid].layout_position = { ...orig.layout_position };
              if (orig.dimensions) this.mappingData.buildings[bid].dimensions = { ...orig.dimensions };
              this.mappingData.buildings[bid].rotation_y = orig.rotation_y || 0;
              this.mappingData.buildings[bid].hidden = false;
            }
          });
        }
        this.invalidateCache();
        this.notify('layout_change');
        return true;
      } catch (e) {
        console.error('Failed to reset custom layout:', e);
        return false;
      }
    },

    isUserAddedAsset(type, id) {
      if (!id) return false;
      if (type === 'bld') return false;
      if (type === 'water') {
        return Boolean(id.startsWith('POND_CUSTOM_') || !this.defaultWater || !this.defaultWater[id]);
      }
      if (type === 'landmark') {
        return Boolean(id.startsWith('PARKING_CUSTOM_') || id.startsWith('LM_CUSTOM_') || !this.defaultLandmarks || !this.defaultLandmarks[id]);
      }
      if (type === 'road') {
        return Boolean(!this.defaultRoads || !this.defaultRoads[id]);
      }
      return false;
    },

    getLayoutSnapshot() {
      const snap = {
        bounds: { ...(this.getCampusBounds() || this.defaultBounds) },
        buildings: {},
        roads: JSON.parse(JSON.stringify(this.roads || this.defaultRoads || {})),
        water: JSON.parse(JSON.stringify(this.water || this.defaultWater || {})),
        landmarks: JSON.parse(JSON.stringify(this.landmarks || this.defaultLandmarks || {}))
      };
      if (this.mappingData && this.mappingData.buildings) {
        Object.entries(this.mappingData.buildings).forEach(([bid, b]) => {
          snap.buildings[bid] = {
            layout_position: b.layout_position ? { ...b.layout_position } : { x: 0, y: 0, z: 0 },
            dimensions: b.dimensions ? { ...b.dimensions } : { width: 20, depth: 20, height: 10 },
            rotation_y: Number(b.rotation_y) || 0,
            hidden: Boolean(b.hidden)
          };
        });
      }
      return snap;
    },

    restoreLayoutSnapshot(snap) {
      if (!snap) return false;
      try {
        if (snap.bounds) {
          this.bounds = { ...snap.bounds };
          localStorage.setItem('sainoi_campus_bounds', JSON.stringify(this.bounds));
        }

        if (snap.buildings && this.mappingData && this.mappingData.buildings) {
          const bMap = {};
          Object.entries(snap.buildings).forEach(([bid, b]) => {
            const target = this.mappingData.buildings[bid];
            if (target) {
              target.layout_position = { ...(b.layout_position || { x: 0, y: 0, z: 0 }) };
              if (b.dimensions) target.dimensions = { ...b.dimensions };
              target.rotation_y = Number(b.rotation_y) || 0;
              target.hidden = Boolean(b.hidden);
              bMap[bid] = {
                x: target.layout_position.x,
                z: target.layout_position.z,
                y: target.layout_position.y || 0,
                rotation_y: target.rotation_y,
                hidden: target.hidden,
                dimensions: target.dimensions ? { ...target.dimensions } : undefined
              };
            }
          });
          localStorage.setItem('sainoi_custom_layout', JSON.stringify(bMap));
        }

        if (snap.roads) {
          this.roads = JSON.parse(JSON.stringify(snap.roads));
          localStorage.setItem('sainoi_custom_roads', JSON.stringify(this.roads));
        }

        if (snap.water) {
          this.water = JSON.parse(JSON.stringify(snap.water));
          localStorage.setItem('sainoi_custom_water', JSON.stringify(this.water));
        }

        if (snap.landmarks) {
          this.landmarks = JSON.parse(JSON.stringify(snap.landmarks));
          localStorage.setItem('sainoi_custom_landmarks', JSON.stringify(this.landmarks));
        }

        if (this.invalidateCache) this.invalidateCache();
        if (this.notify) this.notify('layout_change');
        return true;
      } catch (e) {
        console.error('Failed to restore layout snapshot:', e);
        return false;
      }
    },

    toggleObjectVisibility(type, id, isVisible) {
      const hidden = !isVisible;
      if (type === 'bld') {
        if (this.mappingData?.buildings?.[id]) {
          this.mappingData.buildings[id].hidden = hidden;
          this.saveCustomLayout({ [id]: { hidden } });
        }
      } else if (type === 'road') {
        if (this.roads?.[id]) {
          this.roads[id].hidden = hidden;
          this.saveCustomRoads({ [id]: { hidden } });
        }
      } else if (type === 'water') {
        if (this.water?.[id]) {
          this.water[id].hidden = hidden;
          this.saveCustomWater({ [id]: { hidden } });
        }
      } else if (type === 'landmark') {
        if (this.landmarks?.[id]) {
          this.landmarks[id].hidden = hidden;
          this.saveCustomLandmarks({ [id]: { hidden } });
        }
      }
    },

    getCompassText(rotDeg) {
      const norm = ((rotDeg % 360) + 360) % 360;
      if (norm >= 337.5 || norm < 22.5) return 'ใต้ (S 0°)';
      if (norm >= 22.5 && norm < 67.5) return 'ต.อ.เฉียงใต้ (SE 45°)';
      if (norm >= 67.5 && norm < 112.5) return 'ตะวันออก (E 90°)';
      if (norm >= 112.5 && norm < 157.5) return 'ต.อ.เฉียงเหนือ (NE 135°)';
      if (norm >= 157.5 && norm < 202.5) return 'เหนือ (N 180°)';
      if (norm >= 202.5 && norm < 247.5) return 'ต.ต.เฉียงเหนือ (NW 225°)';
      if (norm >= 247.5 && norm < 292.5) return 'ตะวันตก (W 270°)';
      return 'ต.ต.เฉียงใต้ (SW 315°)';
    },

    getCompassInfo(rotDeg) {
      const norm = Math.round(((rotDeg % 360) + 360) % 360);
      if (norm >= 337.5 || norm < 22.5) return { dir: 'ใต้ (S)', icon: '⬇️', deg: norm };
      if (norm >= 22.5 && norm < 67.5) return { dir: 'ต.อ.ใต้ (SE)', icon: '↘️', deg: norm };
      if (norm >= 67.5 && norm < 112.5) return { dir: 'ตะวันออก (E)', icon: '➡️', deg: norm };
      if (norm >= 112.5 && norm < 157.5) return { dir: 'ต.อ.เหนือ (NE)', icon: '↗️', deg: norm };
      if (norm >= 157.5 && norm < 202.5) return { dir: 'เหนือ (N)', icon: '⬆️', deg: norm };
      if (norm >= 202.5 && norm < 247.5) return { dir: 'ต.ต.เหนือ (NW)', icon: '↖️', deg: norm };
      if (norm >= 247.5 && norm < 292.5) return { dir: 'ตะวันตก (W)', icon: '⬅️', deg: norm };
      return { dir: 'ต.ต.ใต้ (SW)', icon: '↙️', deg: norm };
    },

    getLayoutExportData() {
      if (!this.mappingData || !this.mappingData.buildings) return {};
      const res = {
        version: '2026.11.13',
        bounds: this.getCampusBounds(),
        buildings: {},
        roads: {},
        water: {},
        landmarks: {}
      };

      Object.entries(this.mappingData.buildings).forEach(([bid, b]) => {
        const rotRad = b.rotation_y || 0;
        const rotDeg = Math.round(((rotRad * 180 / Math.PI) % 360) + 360) % 360;
        res.buildings[bid] = {
          name: b.name,
          short_name: b.short_name,
          category_th: b.category_th,
          layout_position: { ...b.layout_position },
          dimensions: { ...b.dimensions },
          rotation_y: rotRad,
          rotation_deg: rotDeg,
          hidden: Boolean(b.hidden)
        };
      });

      const roadList = this.getRoadsList ? this.getRoadsList() : [];
      roadList.forEach(r => {
        const rotRad = r.rotation_y || 0;
        const rotDeg = Math.round(((rotRad * 180 / Math.PI) % 360) + 360) % 360;
        res.roads[r.id] = {
          name: r.name,
          category: r.category,
          x: r.x,
          z: r.z,
          width: r.width,
          length: r.length,
          rotation_y: rotRad,
          rotation_deg: rotDeg,
          hidden: Boolean(r.hidden)
        };
      });

      const waterList = this.getWaterList ? this.getWaterList() : [];
      waterList.forEach(w => {
        const rotRad = w.rotation_y || 0;
        const rotDeg = Math.round(((rotRad * 180 / Math.PI) % 360) + 360) % 360;
        res.water[w.id] = {
          name: w.name,
          category: w.category,
          x: w.x,
          z: w.z,
          width: w.width,
          depth: w.depth,
          rotation_y: rotRad,
          rotation_deg: rotDeg,
          hidden: Boolean(w.hidden)
        };
      });

      const landmarkList = this.getLandmarksList ? this.getLandmarksList() : [];
      landmarkList.forEach(l => {
        const rotRad = l.rotation_y || 0;
        const rotDeg = Math.round(((rotRad * 180 / Math.PI) % 360) + 360) % 360;
        res.landmarks[l.id] = {
          name: l.name,
          category: l.category,
          x: l.x,
          z: l.z,
          ...(l.width !== undefined ? { width: l.width } : {}),
          ...(l.depth !== undefined ? { depth: l.depth } : {}),
          ...(l.isCovered !== undefined ? { isCovered: Boolean(l.isCovered) } : {}),
          ...(l.customType ? { customType: l.customType } : {}),
          rotation_y: rotRad,
          rotation_deg: rotDeg,
          hidden: Boolean(l.hidden)
        };
      });

      return res;
    },

    generateLayoutTableData() {
      const rows = [];
      const bList = this.getBuildingsList ? this.getBuildingsList() : [];
      bList.forEach(b => {
        const rotDeg = Math.round(((b.rotation_y || 0) * 180 / Math.PI) % 360);
        const normRot = ((rotDeg % 360) + 360) % 360;
        rows.push({
          'รหัสวัตถุ (ID)': b.b_code,
          'ชื่อวัตถุ (Name)': b.short_name || b.name,
          'ประเภท (Type)': 'อาคาร (Building)',
          'หมวดหมู่ (Category)': b.category_th || b.category || 'อาคาร',
          'พิกัด X (แกนแนวนอน ตะวันตก-ออก)': b.layout_position ? b.layout_position.x : 0,
          'พิกัด Z (แกนแนวตั้ง เหนือ-ใต้)': b.layout_position ? b.layout_position.z : 0,
          'ทิศทางการหันหน้า (องศา 0-360)': normRot,
          'ทิศทางเข็มทิศ': this.getCompassText(normRot),
          'การแสดงผล (Status)': b.hidden ? 'ซ่อน' : 'แสดง',
          'ความกว้าง (เมตร)': b.dimensions?.width || 20,
          'ความยาว/ลึก (เมตร)': b.dimensions?.depth || 20
        });
      });

      const rList = this.getRoadsList ? this.getRoadsList() : [];
      rList.forEach(r => {
        const rotDeg = Math.round(((r.rotation_y || 0) * 180 / Math.PI) % 360);
        const normRot = ((rotDeg % 360) + 360) % 360;
        rows.push({
          'รหัสวัตถุ (ID)': r.id,
          'ชื่อวัตถุ (Name)': r.name,
          'ประเภท (Type)': 'ถนน (Road)',
          'หมวดหมู่ (Category)': r.category || 'เส้นทางถนน',
          'พิกัด X (แกนแนวนอน ตะวันตก-ออก)': r.x,
          'พิกัด Z (แกนแนวตั้ง เหนือ-ใต้)': r.z,
          'ทิศทางการหันหน้า (องศา 0-360)': normRot,
          'ทิศทางเข็มทิศ': this.getCompassText(normRot),
          'การแสดงผล (Status)': r.hidden ? 'ซ่อน' : 'แสดง',
          'ความกว้าง (เมตร)': r.width,
          'ความยาว/ลึก (เมตร)': r.length
        });
      });

      const wList = this.getWaterList ? this.getWaterList() : [];
      wList.forEach(w => {
        const rotDeg = Math.round(((w.rotation_y || 0) * 180 / Math.PI) % 360);
        const normRot = ((rotDeg % 360) + 360) % 360;
        rows.push({
          'รหัสวัตถุ (ID)': w.id,
          'ชื่อวัตถุ (Name)': w.name,
          'ประเภท (Type)': 'แหล่งน้ำ (Water)',
          'หมวดหมู่ (Category)': w.category || 'แหล่งน้ำ',
          'พิกัด X (แกนแนวนอน ตะวันตก-ออก)': w.x,
          'พิกัด Z (แกนแนวตั้ง เหนือ-ใต้)': w.z,
          'ทิศทางการหันหน้า (องศา 0-360)': normRot,
          'ทิศทางเข็มทิศ': this.getCompassText(normRot),
          'การแสดงผล (Status)': w.hidden ? 'ซ่อน' : 'แสดง',
          'ความกว้าง (เมตร)': w.width,
          'ความยาว/ลึก (เมตร)': w.depth
        });
      });

      const lmList = this.getLandmarksList ? this.getLandmarksList() : [];
      lmList.forEach(l => {
        const rotDeg = Math.round(((l.rotation_y || 0) * 180 / Math.PI) % 360);
        const normRot = ((rotDeg % 360) + 360) % 360;
        rows.push({
          'รหัสวัตถุ (ID)': l.id,
          'ชื่อวัตถุ (Name)': l.name,
          'ประเภท (Type)': 'แลนด์มาร์ค (Landmark)',
          'หมวดหมู่ (Category)': l.category || 'แลนด์มาร์ค',
          'พิกัด X (แกนแนวนอน ตะวันตก-ออก)': l.x,
          'พิกัด Z (แกนแนวตั้ง เหนือ-ใต้)': l.z,
          'ทิศทางการหันหน้า (องศา 0-360)': normRot,
          'ทิศทางเข็มทิศ': this.getCompassText(normRot),
          'การแสดงผล (Status)': l.hidden ? 'ซ่อน' : 'แสดง',
          'ความกว้าง (เมตร)': l.width || 10,
          'ความยาว/ลึก (เมตร)': l.depth || 10
        });
      });

      return rows;
    },

    exportLayoutToJson() {
      const data = this.getLayoutExportData();
      const jsonStr = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `sainoi_campus_layout_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },

    exportLayoutToXlsx() {
      if (!window.XLSX) {
        this.exportLayoutToCsv();
        return;
      }
      const rows = this.generateLayoutTableData();
      const wb = window.XLSX.utils.book_new();
      const ws = window.XLSX.utils.json_to_sheet(rows);

      // Set column widths
      ws['!cols'] = [
        { wch: 18 }, // ID
        { wch: 32 }, // Name
        { wch: 20 }, // Type
        { wch: 22 }, // Category
        { wch: 16 }, // X
        { wch: 16 }, // Z
        { wch: 16 }, // Rotation
        { wch: 18 }, // Compass
        { wch: 14 }, // Status
        { wch: 14 }, // Width
        { wch: 14 }  // Length
      ];
      window.XLSX.utils.book_append_sheet(wb, ws, 'Layout_Table');
      window.XLSX.writeFile(wb, `sainoi_campus_layout_${new Date().toISOString().slice(0, 10)}.xlsx`);
    },

    exportLayoutToCsv() {
      const rows = this.generateLayoutTableData();
      if (!rows || rows.length === 0) return;
      const headers = Object.keys(rows[0]);
      const csvLines = [headers.join(',')];
      rows.forEach(r => {
        const line = headers.map(h => {
          const val = String(r[h] !== undefined ? r[h] : '');
          return val.includes(',') ? `"${val.replace(/"/g, '""')}"` : val;
        }).join(',');
        csvLines.push(line);
      });
      const csvContent = '\uFEFF' + csvLines.join('\r\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `sainoi_campus_layout_${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },

    // ── Road Network Management ──────────────────────────────────
    // ── Road Network Management (3 Standard Sizes: 12m Main, 8m Secondary, 5m Access Lane) ──
    ROAD_PRESETS: {
      'main': { key: 'main', name: 'ถนนสายหลัก (12 ม.)', width: 12, length: 100, category: 'ถนนสายหลัก (12 ม.)' },
      'secondary': { key: 'secondary', name: 'ถนนสายรอง (8 ม.)', width: 8, length: 60, category: 'ถนนสายรอง (8 ม.)' },
      'lane': { key: 'lane', name: 'ทางเชื่อมซอย (5 ม.)', width: 5, length: 30, category: 'ทางเชื่อมซอย (5 ม.)' }
    },

    defaultRoads: {
      "ROAD_1": {
            "name": "ROAD_1",
            "x": 65,
            "z": 40,
            "width": 12,
            "length": 510,
            "category": "ถนน",
            "rotation_y": 0,
            "hidden": false
      },
      "ROAD_4": {
            "name": "ROAD_4",
            "x": -155,
            "z": -15,
            "width": 8,
            "length": 230,
            "category": "ถนน",
            "rotation_y": 0,
            "hidden": false
      },
      "ROAD_6": {
            "name": "ROAD_6",
            "x": -35,
            "z": -95,
            "width": 5,
            "length": 260,
            "category": "ถนน",
            "rotation_y": 0,
            "hidden": false
      },
      "ROAD_7": {
            "name": "ROAD_7",
            "x": -5,
            "z": -105,
            "width": 5,
            "length": 50,
            "category": "ถนน",
            "rotation_y": 4.71238898038469,
            "hidden": false
      },
      "ROAD_8": {
            "name": "ROAD_8",
            "x": 20,
            "z": -160,
            "width": 5,
            "length": 110,
            "category": "ถนน",
            "rotation_y": 0,
            "hidden": false
      },
      "ROAD_9": {
            "name": "ROAD_9",
            "x": -120,
            "z": 105,
            "width": 8,
            "length": 70,
            "category": "ถนน",
            "rotation_y": 1.5707963267948966,
            "hidden": false
      },
      "ROAD_11": {
            "name": "ROAD_11",
            "x": -135,
            "z": -130,
            "width": 8,
            "length": 200,
            "category": "ถนน",
            "rotation_y": 4.71238898038469,
            "hidden": false
      },
      "ROAD_12": {
            "name": "ROAD_12",
            "x": 15,
            "z": 35,
            "width": 5,
            "length": 100,
            "category": "ถนน",
            "rotation_y": 1.5707963267948966,
            "hidden": false
      },
      "ROAD_13": {
            "name": "ROAD_13",
            "x": 125,
            "z": -165,
            "width": 5,
            "length": 110,
            "category": "ถนน",
            "rotation_y": 4.71238898038469,
            "hidden": false
      },
      "ROAD_3": {
            "name": "ROAD_3",
            "x": 20,
            "z": -220,
            "width": 5,
            "length": 100,
            "category": "ถนน",
            "rotation_y": 4.71238898038469,
            "hidden": false
      },
      "ROAD_2": {
            "name": "ROAD_2",
            "x": 95,
            "z": -95,
            "width": 5,
            "length": 50,
            "category": "ถนน",
            "rotation_y": 4.71238898038469,
            "hidden": false
      },
      "ROAD_14": {
            "name": "ROAD_14",
            "x": 125,
            "z": -55,
            "width": 5,
            "length": 220,
            "category": "ถนน",
            "rotation_y": 0,
            "hidden": false
      },
      "ROAD_15": {
            "name": "ROAD_15",
            "x": 95,
            "z": -35,
            "width": 5,
            "length": 50,
            "category": "ถนน",
            "rotation_y": 4.71238898038469,
            "hidden": false
      },
      "ROAD_16": {
            "name": "ROAD_16",
            "x": 95,
            "z": 50,
            "width": 5,
            "length": 50,
            "category": "ถนน",
            "rotation_y": 4.71238898038469,
            "hidden": false
      },
      "ROAD_17": {
            "name": "ROAD_17",
            "x": 15,
            "z": -150,
            "width": 5,
            "length": 90,
            "category": "ถนน",
            "rotation_y": 4.71238898038469,
            "hidden": false
      },
      "ROAD_18": {
            "name": "ROAD_18",
            "x": 15,
            "z": -45,
            "width": 5,
            "length": 100,
            "category": "ถนน",
            "rotation_y": 4.71238898038469,
            "hidden": false
      },
      "ROAD_5": {
            "name": "ROAD_5",
            "x": -155,
            "z": -150,
            "width": 5,
            "length": 140,
            "category": "ถนน",
            "rotation_y": 0,
            "hidden": false
      },
      "ROAD_ENTRANCE_RED": {
            "name": "ทางเดิน/ถนนทางเข้าหลักสีแดง",
            "x": 65,
            "z": 140,
            "width": 4,
            "length": 140,
            "category": "ทางเท้า",
            "rotation_y": 0,
            "hidden": false
      }
},
    roads: null,

    loadCustomRoads() {
      try {
        const saved = localStorage.getItem('sainoi_custom_roads');
        if (saved) {
          const custom = JSON.parse(saved);
          // If old legacy pre-baked road IDs exist, migrate/clear them to provide a clean slate
          const legacyKeys = ['ROAD_MAIN_BOULEVARD', 'ROAD_SPINE_WORKSHOP', 'ROAD_WEST_CANAL', 'ROAD_CROSS_140'];
          const hasLegacy = Object.keys(custom).some(k => legacyKeys.includes(k) || k.startsWith('ROAD_CROSS_'));
          if (hasLegacy) {
            const cleaned = {};
            Object.entries(custom).forEach(([k, v]) => {
              if (!legacyKeys.includes(k) && !k.startsWith('ROAD_CROSS_') && !k.startsWith('ROAD_OHK_') && k !== 'ROAD_EAST_CONNECTOR') {
                cleaned[k] = v;
              }
            });
            localStorage.setItem('sainoi_custom_roads', JSON.stringify(cleaned));
            this.roads = cleaned;
          } else {
            this.roads = {};
            Object.entries(custom).forEach(([rid, pos]) => {
              this.roads[rid] = { ...pos };
            });
          }
        } else {
          // If no custom roads saved yet, initialize from default roads
          this.roads = JSON.parse(JSON.stringify(this.defaultRoads));
        }
      } catch (e) {
        console.warn('Could not load custom roads from localStorage:', e);
        if (!this.roads) {
          this.roads = JSON.parse(JSON.stringify(this.defaultRoads));
        }
      }
    },

    saveCustomRoads(roadMap, replaceAll = false) {
      try {
        if (!this.roads) this.roads = {};
        if (replaceAll) {
          this.roads = {};
          Object.entries(roadMap || {}).forEach(([rid, r]) => {
            this.roads[rid] = { ...r };
          });
          localStorage.setItem('sainoi_custom_roads', JSON.stringify(this.roads));
          this.notify('layout_change');
          return true;
        }

        let fullRoads = {};
        try {
          const existing = localStorage.getItem('sainoi_custom_roads');
          if (existing) fullRoads = JSON.parse(existing);
        } catch (_) {}

        Object.entries(roadMap).forEach(([rid, pos]) => {
          if (!this.roads[rid]) {
            this.roads[rid] = { ...pos };
          } else {
            if (pos.x !== undefined && !isNaN(Number(pos.x))) this.roads[rid].x = Number(pos.x);
            if (pos.z !== undefined && !isNaN(Number(pos.z))) this.roads[rid].z = Number(pos.z);
            if (pos.width !== undefined && !isNaN(Number(pos.width))) this.roads[rid].width = Number(pos.width);
            if (pos.length !== undefined && !isNaN(Number(pos.length))) this.roads[rid].length = Number(pos.length);
            if (pos.rotation_y !== undefined && !isNaN(Number(pos.rotation_y))) this.roads[rid].rotation_y = Number(pos.rotation_y);
            if (pos.hidden !== undefined) this.roads[rid].hidden = Boolean(pos.hidden);
            if (pos.name) this.roads[rid].name = pos.name;
            if (pos.category) this.roads[rid].category = pos.category;
          }
          fullRoads[rid] = { ...(fullRoads[rid] || {}), ...this.roads[rid] };
        });
        localStorage.setItem('sainoi_custom_roads', JSON.stringify(fullRoads));
        this.notify('layout_change');
        return true;
      } catch (e) {
        console.error('Failed to save custom roads:', e);
        return false;
      }
    },

    resetCustomRoads() {
      try {
        localStorage.removeItem('sainoi_custom_roads');
        this.roads = JSON.parse(JSON.stringify(this.defaultRoads));
        this.notify('layout_change');
        return true;
      } catch (e) {
        return false;
      }
    },

    addRoad(presetKey = 'secondary', x = 0, z = 0, angleRad = 0) {
      if (!this.roads) this.roads = {};
      const preset = this.ROAD_PRESETS[presetKey] || this.ROAD_PRESETS['secondary'];
      let nextIdx = 1;
      while (this.roads[`ROAD_${nextIdx}`]) {
        nextIdx++;
      }
      const newId = `ROAD_${nextIdx}`;
      const newRoad = {
        name: `ถนน ${nextIdx} (${preset.category})`,
        category: preset.category,
        x: Number(x) || 0,
        z: Number(z) || 0,
        width: preset.width,
        length: preset.length,
        rotation_y: Number(angleRad) || 0,
        hidden: false
      };
      this.roads[newId] = newRoad;
      this.saveCustomRoads({ [newId]: newRoad });
      return newId;
    },

    deleteRoad(roadId) {
      if (!this.roads || !this.roads[roadId]) return false;
      delete this.roads[roadId];
      try {
        let fullRoads = {};
        const existing = localStorage.getItem('sainoi_custom_roads');
        if (existing) fullRoads = JSON.parse(existing);
        delete fullRoads[roadId];
        localStorage.setItem('sainoi_custom_roads', JSON.stringify(fullRoads));
      } catch (_) {}
      this.notify('layout_change');
      return true;
    },

    clearAllRoads() {
      this.roads = {};
      localStorage.setItem('sainoi_custom_roads', JSON.stringify({}));
      this.notify('layout_change');
      return true;
    },

    duplicateRoad(roadId) {
      if (!this.roads || !this.roads[roadId]) return null;
      const src = this.roads[roadId];
      let nextIdx = 1;
      while (this.roads[`ROAD_${nextIdx}`]) {
        nextIdx++;
      }
      const newId = `ROAD_${nextIdx}`;
      const newRoad = {
        name: `ถนน ${nextIdx} (${src.category || 'ถนน'})`,
        category: src.category || 'ถนนสายรอง',
        x: (src.x || 0) + 15,
        z: (src.z || 0) + 15,
        width: src.width || 8,
        length: src.length || 60,
        rotation_y: src.rotation_y || 0,
        hidden: false
      };
      this.roads[newId] = newRoad;
      this.saveCustomRoads({ [newId]: newRoad });
      return newId;
    },

    setRoadPresetWidth(roadId, width) {
      if (!this.roads || !this.roads[roadId]) return false;
      const w = Number(width);
      let cat = 'ถนนสายรอง (8 ม.)';
      if (w >= 12) cat = 'ถนนสายหลัก (12 ม.)';
      else if (w <= 6) cat = 'ทางเชื่อมซอย (5 ม.)';

      this.roads[roadId].width = w;
      this.roads[roadId].category = cat;
      this.saveCustomRoads({ [roadId]: { width: w, category: cat } });
      return true;
    },

    getRoadsList() {
      if (!this.roads) this.roads = {};
      return Object.entries(this.roads).map(([id, r]) => ({
        id,
        name: r.name || id,
        category: r.category || 'ถนน',
        x: Number(r.x) || 0,
        z: Number(r.z) || 0,
        width: Number(r.width) || 8,
        length: Number(r.length) || 50,
        type: r.type || 'custom',
        rotation_y: Number(r.rotation_y) || 0,
        hidden: Boolean(r.hidden)
      }));
    },

    // ── Water Network Management ──────────────────────────────────
    defaultWater: {
      "WEST_CANAL": {
            "name": "คลองสงวน (West Perimeter Canal)",
            "x": 0,
            "z": -275,
            "width": 19,
            "depth": 560,
            "category": "คลองระบายน้ำแนวเขต",
            "rotation_y": 1.5707963267948966,
            "hidden": false
      },
      "POND_RETENTION_1": {
            "name": "สระน้ำระบายน้ำ 1 (North Pond)",
            "x": -120,
            "z": -45,
            "width": 36,
            "depth": 44,
            "category": "สระกักเก็บน้ำ",
            "rotation_y": 0,
            "hidden": false
      },
      "POND_RETENTION_2": {
            "name": "สระน้ำ 2 ข้างแฟลตที่พัก (Central Pond)",
            "x": -125,
            "z": 25,
            "width": 36,
            "depth": 38,
            "category": "สระกักเก็บน้ำ",
            "rotation_y": 0,
            "hidden": false
      },
      "POND_RETENTION_3": {
            "name": "สระน้ำ 3 หน้าโรงอาหาร (South Pond)",
            "x": 335,
            "z": -140,
            "width": 32,
            "depth": 38,
            "category": "สระกักเก็บน้ำ",
            "rotation_y": 0,
            "hidden": true
      },
      "OHK_RETENTION_POND": {
            "name": "สระน้ำชะลอน้ำ อหข. (Peanut Retention Pond)",
            "x": -200,
            "z": -95,
            "width": 19,
            "depth": 23,
            "category": "สระกักเก็บน้ำ",
            "rotation_y": 0,
            "hidden": false
      },
      "LAKE_PROMENADE": {
            "name": "สระน้ำและสะพานไม้ริมน้ำหลัง ท.0019",
            "x": 165,
            "z": -40,
            "width": 26,
            "depth": 47,
            "category": "สระน้ำและภูมิทัศน์",
            "rotation_y": 0,
            "hidden": false
      },
      "LAKE_FOUNTAIN": {
            "name": "สระน้ำพุวงเวียนหอนาฬิกา",
            "x": 345,
            "z": -230,
            "width": 14,
            "depth": 14,
            "category": "สระน้ำพุและภูมิทัศน์",
            "rotation_y": 0,
            "hidden": true
      },
      "SWIMMING_POOL": {
            "name": "สระว่ายน้ำสโมสรไทรน้อย",
            "x": 345,
            "z": -185,
            "width": 16,
            "depth": 25,
            "category": "สระว่ายน้ำสวัสดิการ",
            "rotation_y": 0,
            "hidden": true
      }
},
    water: null,

    loadCustomWater() {
      try {
        if (!this.water) this.water = JSON.parse(JSON.stringify(this.defaultWater));
        const saved = localStorage.getItem('sainoi_custom_water');
        if (saved) {
          const custom = JSON.parse(saved);
          Object.entries(custom).forEach(([wid, pos]) => {
            if (!this.water[wid]) {
              this.water[wid] = { ...pos };
            } else {
              const x = Number(pos.x);
              const z = Number(pos.z);
              if (!isNaN(x)) this.water[wid].x = x;
              if (!isNaN(z)) this.water[wid].z = z;
              if (pos.width !== undefined && !isNaN(Number(pos.width))) this.water[wid].width = Number(pos.width);
              if (pos.depth !== undefined && !isNaN(Number(pos.depth))) this.water[wid].depth = Number(pos.depth);
              if (pos.rotation_y !== undefined && !isNaN(Number(pos.rotation_y))) this.water[wid].rotation_y = Number(pos.rotation_y);
              if (pos.hidden !== undefined) this.water[wid].hidden = Boolean(pos.hidden);
              if (pos.name) this.water[wid].name = pos.name;
              if (pos.category) this.water[wid].category = pos.category;
            }
          });
        }
      } catch (e) {
        console.warn('Could not load custom water from localStorage:', e);
      }
    },

    saveCustomWater(waterMap) {
      try {
        if (!this.water) this.water = JSON.parse(JSON.stringify(this.defaultWater));
        let fullWater = {};
        try {
          const existing = localStorage.getItem('sainoi_custom_water');
          if (existing) fullWater = JSON.parse(existing);
        } catch (_) {}

        Object.entries(waterMap).forEach(([wid, pos]) => {
          if (!this.water[wid]) {
            this.water[wid] = { ...pos };
          } else {
            if (pos.x !== undefined && !isNaN(Number(pos.x))) this.water[wid].x = Number(pos.x);
            if (pos.z !== undefined && !isNaN(Number(pos.z))) this.water[wid].z = Number(pos.z);
            if (pos.width !== undefined && !isNaN(Number(pos.width))) this.water[wid].width = Number(pos.width);
            if (pos.depth !== undefined && !isNaN(Number(pos.depth))) this.water[wid].depth = Number(pos.depth);
            if (pos.rotation_y !== undefined && !isNaN(Number(pos.rotation_y))) this.water[wid].rotation_y = Number(pos.rotation_y);
            if (pos.hidden !== undefined) this.water[wid].hidden = Boolean(pos.hidden);
            if (pos.name) this.water[wid].name = pos.name;
            if (pos.category) this.water[wid].category = pos.category;
          }
          fullWater[wid] = { ...(fullWater[wid] || {}), ...this.water[wid] };
        });
        localStorage.setItem('sainoi_custom_water', JSON.stringify(fullWater));
        this.notify('layout_change');
        return true;
      } catch (e) {
        console.error('Failed to save custom water:', e);
        return false;
      }
    },

    addWater(presetKey = 'pond', x = 0, z = 0, width = null, depth = null) {
      if (!this.water) this.water = JSON.parse(JSON.stringify(this.defaultWater));
      let nextIdx = 1;
      while (this.water[`POND_CUSTOM_${nextIdx}`]) {
        nextIdx++;
      }
      const newId = `POND_CUSTOM_${nextIdx}`;
      const defW = width || (presetKey === 'large' ? 50 : (presetKey === 'small' ? 20 : 35));
      const defD = depth || (presetKey === 'large' ? 30 : (presetKey === 'small' ? 15 : 20));
      const newWater = {
        name: `บ่อน้ำ ${nextIdx} (${defW}×${defD} ม.)`,
        category: "สระกักเก็บน้ำ",
        x: Number(x) || 0,
        z: Number(z) || 0,
        width: defW,
        depth: defD,
        rotation_y: 0,
        hidden: false
      };
      this.water[newId] = newWater;
      this.saveCustomWater({ [newId]: newWater });
      return newId;
    },

    duplicateWater(waterId) {
      if (!this.water || !this.water[waterId]) return null;
      if (!this.isUserAddedAsset('water', waterId)) return null;
      const src = this.water[waterId];
      let nextIdx = 1;
      while (this.water[`POND_CUSTOM_${nextIdx}`]) {
        nextIdx++;
      }
      const newId = `POND_CUSTOM_${nextIdx}`;
      const w = Number(src.width) || 35;
      const d = Number(src.depth) || 20;
      const newWater = {
        name: `บ่อน้ำ ${nextIdx} (${w}×${d} ม.)`,
        category: src.category || "สระกักเก็บน้ำ",
        x: (Number(src.x) || 0) + 15,
        z: (Number(src.z) || 0) + 15,
        width: w,
        depth: d,
        rotation_y: Number(src.rotation_y) || 0,
        hidden: false
      };
      this.water[newId] = newWater;
      this.saveCustomWater({ [newId]: newWater });
      return newId;
    },

    deleteWater(waterId) {
      if (!this.water || !this.water[waterId]) return false;
      if (!this.isUserAddedAsset('water', waterId)) return false;
      delete this.water[waterId];
      try {
        let fullWater = {};
        const existing = localStorage.getItem('sainoi_custom_water');
        if (existing) fullWater = JSON.parse(existing);
        delete fullWater[waterId];
        localStorage.setItem('sainoi_custom_water', JSON.stringify(fullWater));
      } catch (_) {}
      this.notify('layout_change');
      return true;
    },

    resetCustomWater() {
      try {
        localStorage.removeItem('sainoi_custom_water');
        this.water = JSON.parse(JSON.stringify(this.defaultWater));
        this.notify('layout_change');
        return true;
      } catch (e) {
        return false;
      }
    },

    getWaterList() {
      if (!this.water) this.water = JSON.parse(JSON.stringify(this.defaultWater));
      return Object.entries(this.water).map(([id, w]) => ({
        id,
        name: w.name,
        category: w.category,
        x: w.x,
        z: w.z,
        width: w.width,
        depth: w.depth,
        rotation_y: w.rotation_y || 0,
        hidden: Boolean(w.hidden)
      }));
    },

    // ── Landmarks & Infrastructure Management ─────────────────────
    defaultLandmarks: {
      "SW_YARD": {
            "name": "ลานสวิตช์ยาร์ด 500 kV (Switchyard)",
            "x": -45,
            "z": 205,
            "category": "ระบบส่งไฟฟ้าแรงสูง",
            "rotation_y": 0,
            "hidden": false,
            "width": 65,
            "depth": 60
      },
      "FOOTBALL": {
            "name": "สนามฟุตบอลใหญ่ (Main Football Pitch)",
            "x": 145,
            "z": -125,
            "category": "สันทนาการและกีฬา",
            "rotation_y": 0,
            "hidden": false,
            "width": 28,
            "depth": 56
      },
      "TURBINE_SCULPTURE": {
            "name": "ลานปฏิมากรรมกังหันไอน้ำ (Turbine Plaza)",
            "x": 95,
            "z": 30,
            "category": "แลนด์มาร์คสำคัญ",
            "rotation_y": 0,
            "hidden": false
      },
      "SUNFLOWER_FIELD": {
            "name": "ทุ่งทานตะวัน (Sunflower Field)",
            "x": -15,
            "z": 260,
            "category": "ภูมิทัศน์ธรรมชาติ",
            "rotation_y": 0,
            "hidden": false,
            "width": 34,
            "depth": 44
      },
      "CAMPUS_SIGN": {
            "name": "ป้ายสัญลักษณ์ กฟผ. ไทรน้อย",
            "x": -30,
            "z": 285,
            "category": "ป้ายแลนด์มาร์ค",
            "rotation_y": 0,
            "hidden": false
      },
      "OHK_ROUNDABOUT": {
            "name": "วงเวียนใหญ่ศูนย์ขนส่ง อหข.",
            "x": -265,
            "z": -160,
            "category": "ระบบการจราจร",
            "rotation_y": 0,
            "hidden": false,
            "width": 28,
            "depth": 28
      },
      "OHK_GAZEBO": {
            "name": "ศาลาพักผ่อนริมน้ำ อหข.",
            "x": -220,
            "z": -70,
            "category": "อาคารสันทนาการริมน้ำ",
            "rotation_y": 0,
            "hidden": false
      },
      "EAST_ROUNDABOUT": {
            "name": "วงเวียนฝั่งตะวันออก (East Roundabout)",
            "x": 200,
            "z": -165,
            "category": "ระบบการจราจร",
            "rotation_y": 0,
            "hidden": false,
            "width": 24,
            "depth": 24
      },
      "SHRINE_VISHNU": {
            "name": "ศาลพระวิษณุกรรม",
            "x": 140,
            "z": -80,
            "category": "สถานที่ศักดิ์สิทธิ์",
            "rotation_y": 0,
            "hidden": false
      },
      "SHRINE_SEVEN_KINGS": {
            "name": "ศาลหลวงพ่อเจ็ดกษัตริย์",
            "x": -175,
            "z": -110,
            "category": "สถานที่ศักดิ์สิทธิ์",
            "rotation_y": 0,
            "hidden": false
      },
      "PARKING_SHED_16": {
            "name": "โรงจอดรถยนต์ ต.0016",
            "x": 385,
            "z": -170,
            "category": "อาคารจอดรถ",
            "rotation_y": 0,
            "hidden": true,
            "width": 10,
            "depth": 26
      },
      "PARKING_SHED_18": {
            "name": "โรงจอดรถยนต์ ต.0018",
            "x": 375,
            "z": -200,
            "category": "อาคารจอดรถ",
            "rotation_y": 0,
            "hidden": true,
            "width": 30,
            "depth": 10
      },
      "CAMPUS_ENTRANCE": {
            "name": "ซุ้มประตูและป้อมยามทางเข้าหลัก (ท.0021)",
            "x": 65,
            "z": 140,
            "category": "ระบบรักษาความปลอดภัย",
            "rotation_y": 0,
            "hidden": false,
            "width": 14,
            "depth": 10
      },
      "STORAGE_YARD": {
            "name": "ลานกองของ อบค. (Storage Yard)",
            "x": 15,
            "z": -195,
            "category": "ลานจัดเก็บพัสดุ",
            "rotation_y": 0,
            "hidden": false,
            "width": 36,
            "depth": 24
      },
      "SIGN_OFFICE_MAIN_2": {
            "name": "ป้ายหน้าสำนักงานไทรน้อย (แบบซุ้มเฉลิมพระเกียรติ)",
            "x": 75,
            "z": 180,
            "category": "ป้ายแลนด์มาร์ค",
            "rotation_y": 0,
            "hidden": false,
            "width": 14,
            "depth": 4
      },
      "MASCOT_ENGY_SALUTE": {
            "name": "มาสคอต ENGY ทานตะวัน 1 (วันทยหัตถ์)",
            "x": -22,
            "z": 245,
            "category": "มาสคอตและจุดเช็คอิน",
            "rotation_y": 0.2,
            "hidden": false,
            "width": 4,
            "depth": 4
      },
      "MASCOT_ENGY_THUMBSUP": {
            "name": "มาสคอต ENGY ทานตะวัน 2 (ยกนิ้วโป้ง)",
            "x": -10,
            "z": 252,
            "category": "มาสคอตและจุดเช็คอิน",
            "rotation_y": -0.2,
            "hidden": false,
            "width": 4,
            "depth": 4
      },
      "MASCOT_ENGY_CHEER": {
            "name": "มาสคอต ENGY ทานตะวัน 3 (ชูกำปั้น)",
            "x": -18,
            "z": 270,
            "category": "มาสคอตและจุดเช็คอิน",
            "rotation_y": 0.1,
            "hidden": false,
            "width": 4,
            "depth": 4
      },
      "PYLON_CAMPUS_TALL": {
            "name": "ป้ายสูงทาวเวอร์หน้าสำนักงาน (Office Pylon Sign)",
            "x": 50,
            "z": 165,
            "category": "ป้ายแลนด์มาร์ค",
            "rotation_y": 0,
            "hidden": false,
            "width": 4,
            "depth": 4
      },
      "SIGN_SUNFLOWER_CHECKIN": {
            "name": "ป้ายเช็คอินทุ่งทานตะวัน (Check-in Sunflower)",
            "x": -28,
            "z": 240,
            "category": "มาสคอตและจุดเช็คอิน",
            "rotation_y": 0.3,
            "hidden": false,
            "width": 8,
            "depth": 3
      },
      "FENCE_WALL_SIGN": {
            "name": "ป้ายรั้วทางเข้า EGAT สแตนเลส (Fence Sign)",
            "x": 105,
            "z": 215,
            "category": "ป้ายแลนด์มาร์ค",
            "rotation_y": -0.15,
            "hidden": false,
            "width": 22,
            "depth": 4
      },
      "PARKING_LOT_1": {
            "name": "ลานจอดรถยนต์กลาง (Main Parking Lot)",
            "x": 25,
            "z": -30,
            "category": "ลานจอดรถ",
            "rotation_y": 0,
            "hidden": false,
            "width": 26,
            "depth": 16
      }
},
    landmarks: null,

    loadCustomLandmarks() {
      try {
        if (!this.landmarks) this.landmarks = JSON.parse(JSON.stringify(this.defaultLandmarks));
        const saved = localStorage.getItem('sainoi_custom_landmarks');
        if (saved) {
          const custom = JSON.parse(saved);
          Object.entries(custom).forEach(([lid, pos]) => {
            if (!this.landmarks[lid]) {
              this.landmarks[lid] = { ...pos };
            } else {
              if (pos.x !== undefined && !isNaN(Number(pos.x))) this.landmarks[lid].x = Number(pos.x);
              if (pos.z !== undefined && !isNaN(Number(pos.z))) this.landmarks[lid].z = Number(pos.z);
              if (pos.width !== undefined && !isNaN(Number(pos.width))) this.landmarks[lid].width = Number(pos.width);
              if (pos.depth !== undefined && !isNaN(Number(pos.depth))) this.landmarks[lid].depth = Number(pos.depth);
              if (pos.rotation_y !== undefined && !isNaN(Number(pos.rotation_y))) this.landmarks[lid].rotation_y = Number(pos.rotation_y);
              if (pos.hidden !== undefined) this.landmarks[lid].hidden = Boolean(pos.hidden);
              if (pos.name) this.landmarks[lid].name = pos.name;
              if (pos.category) this.landmarks[lid].category = pos.category;
              if (pos.isCovered !== undefined) this.landmarks[lid].isCovered = Boolean(pos.isCovered);
              if (pos.customType) this.landmarks[lid].customType = pos.customType;
            }
          });
        }
        // Guarantee all default landmarks exist
        Object.entries(this.defaultLandmarks).forEach(([k, defVal]) => {
          if (!this.landmarks[k]) {
            this.landmarks[k] = JSON.parse(JSON.stringify(defVal));
          }
        });
      } catch (e) {
        console.warn('Could not load custom landmarks from localStorage:', e);
      }
    },

    saveCustomLandmarks(landmarkMap) {
      try {
        if (!this.landmarks) this.landmarks = JSON.parse(JSON.stringify(this.defaultLandmarks));
        let fullLandmarks = {};
        try {
          const existing = localStorage.getItem('sainoi_custom_landmarks');
          if (existing) fullLandmarks = JSON.parse(existing);
        } catch (_) {}

        Object.entries(landmarkMap).forEach(([lid, pos]) => {
          if (!this.landmarks[lid]) {
            this.landmarks[lid] = { ...pos };
          } else {
            if (pos.x !== undefined && !isNaN(Number(pos.x))) this.landmarks[lid].x = Number(pos.x);
            if (pos.z !== undefined && !isNaN(Number(pos.z))) this.landmarks[lid].z = Number(pos.z);
            if (pos.width !== undefined && !isNaN(Number(pos.width))) this.landmarks[lid].width = Number(pos.width);
            if (pos.depth !== undefined && !isNaN(Number(pos.depth))) this.landmarks[lid].depth = Number(pos.depth);
            if (pos.rotation_y !== undefined && !isNaN(Number(pos.rotation_y))) this.landmarks[lid].rotation_y = Number(pos.rotation_y);
            if (pos.hidden !== undefined) this.landmarks[lid].hidden = Boolean(pos.hidden);
            if (pos.name) this.landmarks[lid].name = pos.name;
            if (pos.category) this.landmarks[lid].category = pos.category;
            if (pos.isCovered !== undefined) this.landmarks[lid].isCovered = Boolean(pos.isCovered);
            if (pos.customType) this.landmarks[lid].customType = pos.customType;
          }
          fullLandmarks[lid] = { ...(fullLandmarks[lid] || {}), ...this.landmarks[lid] };
        });
        localStorage.setItem('sainoi_custom_landmarks', JSON.stringify(fullLandmarks));
        this.notify('layout_change');
        return true;
      } catch (e) {
        console.error('Failed to save custom landmarks:', e);
        return false;
      }
    },

    addParkingLot(presetKey = 'standard', x = 0, z = 0, width = null, depth = null) {
      if (!this.landmarks) this.landmarks = JSON.parse(JSON.stringify(this.defaultLandmarks));
      let nextIdx = 1;
      while (this.landmarks[`PARKING_CUSTOM_${nextIdx}`]) {
        nextIdx++;
      }
      const newId = `PARKING_CUSTOM_${nextIdx}`;
      const isCovered = presetKey === 'covered';
      const defW = width || (presetKey === 'large' ? 45 : (isCovered ? 25 : 30));
      const defD = depth || (presetKey === 'large' ? 22 : (isCovered ? 15 : 16));
      const newParking = {
        name: isCovered ? `โรงจอดรถหลังคาโซลาร์ ${nextIdx}` : `ลานจอดรถยนต์ ${nextIdx}`,
        category: isCovered ? "อาคารจอดรถ" : "ลานจอดรถ",
        x: Number(x) || 0,
        z: Number(z) || 0,
        width: defW,
        depth: defD,
        rotation_y: 0,
        hidden: false,
        isCovered: isCovered
      };
      this.landmarks[newId] = newParking;
      this.saveCustomLandmarks({ [newId]: newParking });
      return newId;
    },

    addCustomLandmark(presetKey = 'sign', x = 0, z = 0) {
      if (!this.landmarks) this.landmarks = JSON.parse(JSON.stringify(this.defaultLandmarks));
      let nextIdx = 1;
      while (this.landmarks[`LM_CUSTOM_${nextIdx}`]) {
        nextIdx++;
      }
      const newId = `LM_CUSTOM_${nextIdx}`;
      const presets = {
        sign: { label: 'ป้ายสัญลักษณ์ / จุดเช็คอิน', category: 'ป้ายแลนด์มาร์ค', width: 10, depth: 4 },
        pavilion: { label: 'ศาลาพักผ่อน / จุดนัดพบ', category: 'สิ่งอำนวยความสะดวก', width: 12, depth: 12 },
        garden: { label: 'สวนหย่อม / พื้นที่สีเขียว', category: 'ภูมิทัศน์ธรรมชาติ', width: 24, depth: 18 }
      };
      const p = presets[presetKey] || presets.sign;
      const newLm = {
        name: `${p.label} ${nextIdx}`,
        category: p.category,
        x: Number(x) || 0,
        z: Number(z) || 0,
        width: p.width,
        depth: p.depth,
        rotation_y: 0,
        hidden: false,
        customType: presetKey
      };
      this.landmarks[newId] = newLm;
      this.saveCustomLandmarks({ [newId]: newLm });
      return newId;
    },

    duplicateLandmark(landmarkId) {
      if (!this.landmarks || !this.landmarks[landmarkId]) return null;
      if (!this.isUserAddedAsset('landmark', landmarkId)) return null;
      const src = this.landmarks[landmarkId];
      const isParking = landmarkId.startsWith('PARKING_');
      const prefix = isParking ? 'PARKING_CUSTOM_' : 'LM_CUSTOM_';
      let nextIdx = 1;
      while (this.landmarks[`${prefix}${nextIdx}`]) {
        nextIdx++;
      }
      const newId = `${prefix}${nextIdx}`;
      const baseName = (src.name || newId).replace(/\s+\d+(\s*\(.*\))?$/, '').trim();
      const newLm = {
        ...JSON.parse(JSON.stringify(src)),
        name: `${baseName} ${nextIdx}`,
        x: (Number(src.x) || 0) + 15,
        z: (Number(src.z) || 0) + 15,
        hidden: false
      };
      this.landmarks[newId] = newLm;
      this.saveCustomLandmarks({ [newId]: newLm });
      return newId;
    },

    deleteLandmark(landmarkId) {
      if (!this.landmarks || !this.landmarks[landmarkId]) return false;
      if (!this.isUserAddedAsset('landmark', landmarkId)) return false;
      delete this.landmarks[landmarkId];
      try {
        let fullLandmarks = {};
        const existing = localStorage.getItem('sainoi_custom_landmarks');
        if (existing) fullLandmarks = JSON.parse(existing);
        delete fullLandmarks[landmarkId];
        localStorage.setItem('sainoi_custom_landmarks', JSON.stringify(fullLandmarks));
      } catch (_) {}
      this.notify('layout_change');
      return true;
    },

    resetCustomLandmarks() {
      try {
        localStorage.removeItem('sainoi_custom_landmarks');
        this.landmarks = JSON.parse(JSON.stringify(this.defaultLandmarks));
        this.notify('layout_change');
        return true;
      } catch (e) {
        return false;
      }
    },

    getLandmarksList() {
      if (!this.landmarks) this.landmarks = JSON.parse(JSON.stringify(this.defaultLandmarks));
      return Object.entries(this.landmarks).map(([id, lm]) => ({
        id,
        name: lm.name,
        category: lm.category,
        x: lm.x,
        z: lm.z,
        width: lm.width || (this.defaultLandmarks[id] && this.defaultLandmarks[id].width) || (id === 'SW_YARD' ? 65 : (id === 'SUNFLOWER_FIELD' ? 34 : (id === 'FOOTBALL' ? 28 : (id === 'OHK_ROUNDABOUT' ? 28 : (id === 'EAST_ROUNDABOUT' ? 24 : 15))))),
        depth: lm.depth || (this.defaultLandmarks[id] && this.defaultLandmarks[id].depth) || (id === 'SW_YARD' ? 60 : (id === 'SUNFLOWER_FIELD' ? 44 : (id === 'FOOTBALL' ? 56 : (id === 'OHK_ROUNDABOUT' ? 28 : (id === 'EAST_ROUNDABOUT' ? 24 : 15))))),
        rotation_y: lm.rotation_y || 0,
        hidden: Boolean(lm.hidden),
        ...(lm.isCovered !== undefined ? { isCovered: Boolean(lm.isCovered) } : {}),
        ...(lm.customType ? { customType: lm.customType } : {})
      }));
    },

    importCustomLayout(jsonStr) {
      try {
        const parsed = typeof jsonStr === 'string' ? JSON.parse(jsonStr) : jsonStr;
        const layoutMap = {};
        const roadMap = {};
        const waterMap = {};
        const landmarkMap = {};

        // Import campus boundary if present
        if (parsed.bounds && this.saveCampusBounds) {
          this.saveCampusBounds(parsed.bounds);
        }

        const dataSrc = parsed.buildings || parsed;
        Object.entries(dataSrc).forEach(([bid, val]) => {
          if (bid === 'bounds' || bid === 'version') return;

          const rot = val.rotation_y !== undefined ? Number(val.rotation_y) : (val.rotation_deg !== undefined ? (Number(val.rotation_deg) * Math.PI / 180) : undefined);
          const hid = val.hidden !== undefined ? Boolean(val.hidden) : (val.visible !== undefined ? !val.visible : undefined);

          if (bid.startsWith('ROAD_')) {
            if (val.x !== undefined || val.z !== undefined) {
              roadMap[bid] = {
                x: Number(val.x),
                z: Number(val.z),
                ...(rot !== undefined ? { rotation_y: rot } : {}),
                ...(hid !== undefined ? { hidden: hid } : {}),
                ...(val.width !== undefined ? { width: Number(val.width) } : {}),
                ...(val.length !== undefined ? { length: Number(val.length) } : {})
              };
            }
          } else if (bid.startsWith('POND_') || bid === 'WEST_CANAL' || bid === 'LAKE_FOUNTAIN' || bid === 'SWIMMING_POOL' || bid === 'OHK_RETENTION_POND' || bid === 'LAKE_PROMENADE') {
            if (val.x !== undefined || val.z !== undefined) {
              waterMap[bid] = {
                x: Number(val.x),
                z: Number(val.z),
                ...(rot !== undefined ? { rotation_y: rot } : {}),
                ...(hid !== undefined ? { hidden: hid } : {}),
                ...(val.width !== undefined ? { width: Number(val.width) } : {}),
                ...(val.depth !== undefined ? { depth: Number(val.depth) } : {})
              };
            }
          } else if (val.layout_position) {
            layoutMap[bid] = {
              x: Number(val.layout_position.x),
              z: Number(val.layout_position.z),
              y: Number(val.layout_position.y || 0),
              ...(rot !== undefined ? { rotation_y: rot } : {}),
              ...(hid !== undefined ? { hidden: hid } : {}),
              ...(val.dimensions ? { dimensions: { ...val.dimensions } } : {})
            };
          } else if (val.x !== undefined || val.z !== undefined) {
            layoutMap[bid] = {
              x: Number(val.x),
              z: Number(val.z),
              y: val.y !== undefined ? Number(val.y) : undefined,
              ...(rot !== undefined ? { rotation_y: rot } : {}),
              ...(hid !== undefined ? { hidden: hid } : {}),
              ...(val.dimensions ? { dimensions: { ...val.dimensions } } : {})
            };
          }
        });

        if (parsed.roads) {
          Object.entries(parsed.roads).forEach(([rid, val]) => {
            if (val.x !== undefined || val.z !== undefined) {
              const rot = val.rotation_y !== undefined ? Number(val.rotation_y) : (val.rotation_deg !== undefined ? (Number(val.rotation_deg) * Math.PI / 180) : undefined);
              const hid = val.hidden !== undefined ? Boolean(val.hidden) : (val.visible !== undefined ? !val.visible : undefined);
              roadMap[rid] = {
                x: Number(val.x),
                z: Number(val.z),
                ...(val.name ? { name: val.name } : {}),
                ...(val.category ? { category: val.category } : {}),
                ...(rot !== undefined ? { rotation_y: rot } : {}),
                ...(hid !== undefined ? { hidden: hid } : {}),
                ...(val.width !== undefined ? { width: Number(val.width) } : {}),
                ...(val.length !== undefined ? { length: Number(val.length) } : {})
              };
            }
          });
        }

        if (parsed.water) {
          Object.entries(parsed.water).forEach(([wid, val]) => {
            if (val.x !== undefined || val.z !== undefined) {
              const rot = val.rotation_y !== undefined ? Number(val.rotation_y) : (val.rotation_deg !== undefined ? (Number(val.rotation_deg) * Math.PI / 180) : undefined);
              const hid = val.hidden !== undefined ? Boolean(val.hidden) : (val.visible !== undefined ? !val.visible : undefined);
              waterMap[wid] = {
                x: Number(val.x),
                z: Number(val.z),
                ...(val.name ? { name: val.name } : {}),
                ...(val.category ? { category: val.category } : {}),
                ...(rot !== undefined ? { rotation_y: rot } : {}),
                ...(hid !== undefined ? { hidden: hid } : {}),
                ...(val.width !== undefined ? { width: Number(val.width) } : {}),
                ...(val.depth !== undefined ? { depth: Number(val.depth) } : {})
              };
            }
          });
        }

        if (parsed.landmarks) {
          Object.entries(parsed.landmarks).forEach(([lid, val]) => {
            if (val.x !== undefined || val.z !== undefined) {
              const rot = val.rotation_y !== undefined ? Number(val.rotation_y) : (val.rotation_deg !== undefined ? (Number(val.rotation_deg) * Math.PI / 180) : undefined);
              const hid = val.hidden !== undefined ? Boolean(val.hidden) : (val.visible !== undefined ? !val.visible : undefined);
              landmarkMap[lid] = {
                x: Number(val.x),
                z: Number(val.z),
                ...(val.name ? { name: val.name } : {}),
                ...(val.category ? { category: val.category } : {}),
                ...(val.isCovered !== undefined ? { isCovered: Boolean(val.isCovered) } : {}),
                ...(val.customType ? { customType: val.customType } : {}),
                ...(rot !== undefined ? { rotation_y: rot } : {}),
                ...(hid !== undefined ? { hidden: hid } : {}),
                ...(val.width !== undefined ? { width: Number(val.width) } : {}),
                ...(val.depth !== undefined ? { depth: Number(val.depth) } : {})
              };
            }
          });
        }

        if (Object.keys(roadMap).length > 0) {
          this.saveCustomRoads(roadMap);
        }
        if (Object.keys(waterMap).length > 0) {
          this.saveCustomWater(waterMap);
        }
        if (Object.keys(landmarkMap).length > 0 && this.saveCustomLandmarks) {
          this.saveCustomLandmarks(landmarkMap);
        }

        return this.saveCustomLayout(layoutMap);
      } catch (e) {
        console.error('Failed to import layout JSON:', e);
        throw new Error('รูปแบบ JSON ไม่ถูกต้อง: ' + e.message);
      }
    },

    // Export master Excel (.xlsx) template with full color palette, fonts and 4 sheets
    exportLayoutXlsx() {
      const a = document.createElement('a');
      a.href = 'data/sainoi_campus_layout_template.xlsx?v=' + Date.now();
      a.download = 'sainoi_campus_layout_template.xlsx';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    },

    // Export current layout table as CSV (Buildings + Roads)
    exportLayoutCsv() {
      if (!this.mappingData || !this.mappingData.buildings) return;
      const buildings = this.mappingData.buildings;
      const headers = [
        'Building_Code', 'Building_Name', 'Category', 'Zone',
        'X_Coord', 'Z_Coord', 'Y_Coord',
        'Width_m', 'Depth_m', 'Height_m',
        'Primary_Meter_ID'
      ];
      const rows = [headers.join(',')];

      const zoneLookup = {
        'T.0019': 'East (สำนักงาน & แล็บ)', 'D.0019': 'East (สำนักงาน & แล็บ)', 'T.0020': 'East (สำนักงาน & แล็บ)',
        'D.0025': 'East (สำนักงาน & แล็บ)', 'T.0017': 'East (สำนักงาน & แล็บ)', 'T.0018': 'East (สำนักงาน & แล็บ)',
        'T.0007': 'Central (โรงงาน & คลัง)', 'T.0006': 'Central (โรงงาน & คลัง)', 'T.0008': 'Central (โรงงาน & คลัง)',
        'T.0010': 'Central (โรงงาน & คลัง)', 'T.0009': 'Central (โรงงาน & คลัง)', 'T.0011': 'Central (โรงงาน & คลัง)',
        'T.0012': 'Central (โรงงาน & คลัง)', 'D.0017': 'Central (โรงงาน & คลัง)', 'D.0026': 'Central (โรงงาน & คลัง)',
        'T.0014': 'Central (โรงงาน & คลัง)', 'T.0015': 'Central (โรงงาน & คลัง)', 'T.0016': 'Central (โรงงาน & คลัง)',
        'T.0023': 'Central (โรงงาน & คลัง)', 'T.0024': 'Central (โรงงาน & คลัง)', 'T.0025': 'Central (โรงงาน & คลัง)',
        'D.0015': 'OHK (ศูนย์ขนส่ง อหข.)', 'D.0031': 'OHK (ศูนย์ขนส่ง อหข.)', 'D.0033': 'OHK (ศูนย์ขนส่ง อหข.)',
        'T.0026': 'OHK (ศูนย์ขนส่ง อหข.)', 'T.0027': 'OHK (ศูนย์ขนส่ง อหข.)', 'T.0028': 'OHK (ศูนย์ขนส่ง อหข.)',
        'T.0029': 'OHK (ศูนย์ขนส่ง อหข.)',
        'B.0001': 'West (บ้านพัก & ริมคลอง)'
      };

      // 1. Export Buildings
      Object.entries(buildings).sort(([a], [b]) => a.localeCompare(b)).forEach(([code, b]) => {
        const pos = b.layout_position || { x: 0, z: 0, y: 0 };
        const dim = b.dimensions || { width: 0, depth: 0, height: 0 };
        const zn = zoneLookup[code] || '-';
        const row = [
          code,
          `"${(b.name || '').replace(/"/g, '""')}"`,
          `"${(b.category_th || '').replace(/"/g, '""')}"`,
          `"${zn}"`,
          pos.x,
          pos.z,
          pos.y !== undefined ? pos.y : 0,
          dim.width || 0,
          dim.depth || 0,
          dim.height || 0,
          `"${b.primary_meter || '-'}"`
        ];
        rows.push(row.join(','));
      });

      // 2. Export Road Network
      const roadList = this.getRoadsList();
      roadList.forEach(r => {
        const row = [
          r.id,
          `"${(r.name || '').replace(/"/g, '""')}"`,
          `"${(r.category || 'เส้นทางถนน').replace(/"/g, '""')}"`,
          `"Road Network"`,
          r.x,
          r.z,
          0,
          r.width || 8,
          r.length || 50,
          0.2,
          `"ROAD"`
        ];
        rows.push(row.join(','));
      });

      const csvContent = '\uFEFF' + rows.join('\r\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'sainoi_campus_layout.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    },

    // Export 2D Matrix Grid Map as CSV (Buildings + Roads)
    exportGridMapCsv() {
      if (!this.mappingData || !this.mappingData.buildings) return;
      const buildings = this.mappingData.buildings;
      const gridStep = 10;
      const xMin = -210, xMax = 180;
      const zMin = -220, zMax = 140;

      const xValues = [];
      for (let x = xMin; x <= xMax; x += gridStep) xValues.push(x);
      const zValues = [];
      for (let z = zMin; z <= zMax; z += gridStep) zValues.push(z);

      const itemGrid = {};

      // 1. Mark Roads
      const roadList = this.getRoadsList();
      roadList.forEach(r => {
        const gx = Math.round(r.x / gridStep) * gridStep;
        const gz = Math.round(r.z / gridStep) * gridStep;
        itemGrid[`${gx},${gz}`] = r.id;
      });

      // 2. Mark Buildings (priority on top)
      Object.entries(buildings).forEach(([code, b]) => {
        if (!b.layout_position) return;
        const gx = Math.round(b.layout_position.x / gridStep) * gridStep;
        const gz = Math.round(b.layout_position.z / gridStep) * gridStep;
        itemGrid[`${gx},${gz}`] = code;
      });

      const headerRow = ['Z \\ X (m)', ...xValues.map(x => `X=${x}`)];
      const rows = [headerRow.join(',')];

      zValues.forEach(z => {
        const row = [`Z=${z}`];
        xValues.forEach(x => {
          const val = itemGrid[`${x},${z}`] || '';
          row.push(val);
        });
        rows.push(row.join(','));
      });

      const csvContent = '\uFEFF' + rows.join('\r\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'sainoi_campus_grid_map.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    },

    // ── Canonical Mappings and Recognizers for Layout Import ─────────
    canonicalBuildingCodes: new Set([
      'B.0001',
      'D.0015', 'D.0017', 'D.0019', 'D.0025', 'D.0026', 'D.0031', 'D.0033',
      'T.0006', 'T.0007', 'T.0008', 'T.0009', 'T.0010', 'T.0011', 'T.0012',
      'T.0014', 'T.0015', 'T.0016', 'T.0017', 'T.0018', 'T.0019', 'T.0020',
      'T.0023', 'T.0024', 'T.0025', 'T.0026', 'T.0027', 'T.0028', 'T.0029'
    ]),

    buildingKeywordMap: {
      'สำนักงาน': 'T.0019',
      'สนง': 'T.0019',
      'ชธธ': 'T.0019',
      'หบท': 'T.0019',
      'ธุรกิจบำรุงรักษา': 'T.0019',
      'เคมี': 'T.0020',
      'สมรรถนะ': 'T.0020',
      'นันทนาการ': 'D.0019',
      'ฟิตเนส': 'D.0019',
      'สโมสร': 'D.0019',
      'โรงอาหาร': 'D.0017',
      'อาหาร': 'D.0017',
      'คอมพิวเตอร์': 'D.0025',
      'อเนกประสงค์': 'D.0025',
      'ประปา': 'D.0026',
      'แฟลต': 'B.0001',
      'flat': 'B.0001',
      'บ้านพัก': 'B.0001',
      'คลังพัสดุ 1': 'T.0006',
      'พัสดุ 1': 'T.0006',
      'คลังพัสดุ 2': 'T.0008',
      'พัสดุ 2': 'T.0008',
      'กองบริหาร': 'T.0007',
      'บร-ธ': 'T.0007',
      'ซ่อมบำรุง': 'T.0010',
      'เครื่องมือฝ่าย': 'T.0011',
      'เครื่องกลหนัก': 'T.0012',
      'โรงซ่อมหนัก': 'T.0012',
      'อบฟ': 'T.0012',
      'ไฟฟ้าโยธา': 'T.0014',
      'ทดสอบช่าง': 'T.0017',
      'ช่างสากล': 'T.0017',
      'เครื่องมือวัด': 'T.0018',
      'มาตรวิทยา': 'T.0018',
      'เครื่องจักรกล อหข': 'D.0015',
      'โรงซ่อม อหข': 'D.0015',
      'อสร': 'D.0015',
      'บริการ อหข': 'D.0031',
      'ปฏิบัติการขนส่ง': 'D.0033',
      'ก่อสร้าง': 'T.0023',
      'construction': 'T.0023',
      'ศูนย์ฝึกอบรม': 'T.0024',
      'ฝึกอบรมและทดสอบ': 'T.0024',
      'work shop ท.0024': 'T.0024',
      'กองพัสดุ อบค': 'T.0025',
      'สนง.อหข': 'T.0026',
      'สำนักงาน อหข': 'T.0026',
      'จอดรถ อหข': 'T.0027',
      'ตรวจสภาพ': 'T.0027',
      'workshop ท.0027': 'T.0027',
      'workshop 0027': 'T.0027',
      'โรงซ่อม ท.0027': 'T.0027',
      'เครื่องจักรกลหนัก 1': 'T.0028',
      'ซ่อมหนัก 1': 'T.0028',
      'เครื่องจักรกลหนัก 2': 'T.0029',
      'ซ่อมหนัก 2': 'T.0029'
    },

    roadPrefixMap: {
      'ROAD_MAIN_BOULEVARD': 'ROAD_MAIN_BOULEVARD',
      'ROAD_MAIN': 'ROAD_MAIN_BOULEVARD',
      'ถนนหลัก': 'ROAD_MAIN_BOULEVARD',
      'สายหลัก': 'ROAD_MAIN_BOULEVARD',
      'ถ.หลัก': 'ROAD_MAIN_BOULEVARD',
      'ROAD_SPINE_WORKSHOP': 'ROAD_SPINE_WORKSHOP',
      'ROAD_SPINE': 'ROAD_SPINE_WORKSHOP',
      'ถนนโรงซ่อม': 'ROAD_SPINE_WORKSHOP',
      'ถนนสายกลาง': 'ROAD_SPINE_WORKSHOP',
      'ถนนกลาง': 'ROAD_SPINE_WORKSHOP',
      'ถ.กลาง': 'ROAD_SPINE_WORKSHOP',
      'ROAD_WEST_CANAL': 'ROAD_WEST_CANAL',
      'ROAD_WEST_C': 'ROAD_WEST_CANAL',
      'ROAD_WEST': 'ROAD_WEST_CANAL',
      'ถนนเลียบคลอง': 'ROAD_WEST_CANAL',
      'ถ.เลียบคลอง': 'ROAD_WEST_CANAL',
      'ROAD_CROSS_140': 'ROAD_CROSS_140',
      'ROAD_CROSS_50': 'ROAD_CROSS_50',
      'ROAD_CROSS_15': 'ROAD_CROSS_15',
      'ROAD_CROSS_M20': 'ROAD_CROSS_M20',
      'ROAD_CROSS_M55': 'ROAD_CROSS_M55',
      'ROAD_CROSS_M85': 'ROAD_CROSS_M85',
      'ROAD_CROSS_M115': 'ROAD_CROSS_M115',
      'ROAD_CROSS_M150': 'ROAD_CROSS_M150',
      'ROAD_EAST_CONNECTOR': 'ROAD_EAST_CONNECTOR',
      'ROAD_EAST': 'ROAD_EAST_CONNECTOR',
      'ถนนเชื่อม': 'ROAD_EAST_CONNECTOR',
      'ROAD_OHK_ACCESS': 'ROAD_OHK_ACCESS',
      'ROAD_OHK_A': 'ROAD_OHK_ACCESS',
      'ถนนขนส่ง': 'ROAD_OHK_ACCESS',
      'เข้าขนส่ง': 'ROAD_OHK_ACCESS',
      'ROAD_OHK_NORTH_LOOP': 'ROAD_OHK_NORTH_LOOP',
      'ROAD_OHK_N': 'ROAD_OHK_NORTH_LOOP',
      'วงเวียนเหนือ': 'ROAD_OHK_NORTH_LOOP',
      'ROAD_OHK_EAST_LOOP': 'ROAD_OHK_EAST_LOOP',
      'ROAD_OHK_E': 'ROAD_OHK_EAST_LOOP',
      'วงเวียนออก': 'ROAD_OHK_EAST_LOOP'
    },

    // Resolves cell text to canonical building code (supports T.19, ท.19, ท19, ต.17, ด.17, บ.1, names, etc.)
    resolveBuildingCode(raw) {
      if (!raw || typeof raw !== 'string') return null;
      const text = raw.trim();
      if (!text) return null;

      // Exact match check
      if (this.canonicalBuildingCodes.has(text)) return text;
      if (this.canonicalBuildingCodes.has(text.toUpperCase())) return text.toUpperCase();

      // 1. Shorthand & Standard Code regex: T.19, ท.19, ท19, T19, ท-19, T.0019, ต.17, ด.17, D.17, บ.1, etc.
      const m = text.match(/(?:^|[^\w\u0E00-\u0E7F])([TDBทดับต]\.?\s*-?\s*\d{1,4})(?:$|[^\w\u0E00-\u0E7F])/i);
      if (m) {
        const token = m[1].replace(/[\s\-_]/g, '').toUpperCase();
        let prefix = token[0];
        if (prefix === 'ท') prefix = 'T';
        else if (prefix === 'ด' || prefix === 'ต') prefix = 'D';
        else if (prefix === 'บ') prefix = 'B';
        const numPart = token.replace(/[^0-9]/g, '');
        if (numPart.length > 0) {
          const num = parseInt(numPart, 10);
          const formatted = `${prefix}.${String(num).padStart(4, '0')}`;
          if (this.canonicalBuildingCodes.has(formatted)) {
            return formatted;
          }
        }
      }

      // 2. Direct name / keyword lookup
      const lower = text.toLowerCase();
      for (const [kw, code] of Object.entries(this.buildingKeywordMap)) {
        if (lower.includes(kw.toLowerCase())) {
          return code;
        }
      }

      return null;
    },

    // Resolves cell text to canonical road ID
    resolveRoadId(raw, xVal, zVal) {
      if (!raw || typeof raw !== 'string') return null;
      const text = raw.trim();
      const upper = text.toUpperCase();

      // Exact match check
      if (this.defaultRoads && this.defaultRoads[text]) return text;
      if (this.defaultRoads && this.defaultRoads[upper]) return upper;
      if (this.roads && this.roads[text]) return text;
      if (this.roads && this.roads[upper]) return upper;

      const isRoad = upper.includes('ROAD') || /ถนน|ทางรถ|ทางสัญจร|ถ\./.test(text);
      if (!isRoad) return null;

      // 1. Direct prefix / keyword check
      for (const [kw, fullId] of Object.entries(this.roadPrefixMap)) {
        if (upper.includes(kw) || text.includes(kw)) {
          return fullId;
        }
      }

      // 2. Check cross roads by Z coordinate
      if (text.includes('ขวาง') || upper.includes('CROSS')) {
        const crossRoads = [
          { id: 'ROAD_CROSS_140', z: 140 },
          { id: 'ROAD_CROSS_50', z: 50 },
          { id: 'ROAD_CROSS_15', z: 15 },
          { id: 'ROAD_CROSS_M20', z: -20 },
          { id: 'ROAD_CROSS_M55', z: -55 },
          { id: 'ROAD_CROSS_M85', z: -85 },
          { id: 'ROAD_CROSS_M115', z: -115 },
          { id: 'ROAD_CROSS_M150', z: -150 }
        ];
        return crossRoads.reduce((prev, curr) => Math.abs(curr.z - zVal) < Math.abs(prev.z - zVal) ? curr : prev).id;
      }

      // 3. Fallback based on X position
      if (xVal < -130 && zVal < -90) return 'ROAD_OHK_ACCESS';
      if (xVal < -130) return 'ROAD_WEST_CANAL';
      if (xVal > 20) return 'ROAD_MAIN_BOULEVARD';
      return 'ROAD_SPINE_WORKSHOP';
    },

    // Resolves cell text to canonical water ID (supports canal, retention ponds, fountain, swimming pool)
    resolveWaterId(raw, xVal, zVal) {
      if (!raw || typeof raw !== 'string') return null;
      const text = raw.trim();
      const clean = text.replace(/[\[\]]/g, '').trim().toUpperCase();

      // Exact match check
      if (this.defaultWater && this.defaultWater[text]) return text;
      if (this.defaultWater && this.defaultWater[clean]) return clean;
      if (this.water && this.water[text]) return text;
      if (this.water && this.water[clean]) return clean;

      // Check explicit canal / west canal
      if (clean.startsWith('WEST_CAN') || clean.includes('CANAL') || text.includes('คลอง') || clean === 'WEST_CAN' || clean.includes('WEST_CA')) {
        return 'WEST_CANAL';
      }
      // Check retention ponds
      if (clean.startsWith('OHK_RET') || clean.startsWith('OHK_RETE') || (text.includes('อหข') && text.includes('สระ'))) {
        return 'OHK_RETENTION_POND';
      }
      if (clean.startsWith('LAKE_PRO') || clean.includes('PROMENADE') || (text.includes('สระ') && text.includes('สะพาน'))) {
        return 'LAKE_PROMENADE';
      }
      if (clean.startsWith('LAKE_FO') || clean.includes('FOUNTAIN') || text.includes('น้ำพุ')) {
        return 'LAKE_FOUNTAIN';
      }
      if (clean.startsWith('SWIMMING') || text.includes('สระว่าย')) {
        return 'SWIMMING_POOL';
      }
      if (clean.includes('POND_1') || clean.includes('RETENTION_1') || text.includes('สระ 1') || text.includes('สระน้ำ 1')) {
        return 'POND_RETENTION_1';
      }
      if (clean.includes('POND_2') || clean.includes('RETENTION_2') || text.includes('สระ 2') || text.includes('แฟลต')) {
        return 'POND_RETENTION_2';
      }
      if (clean.includes('POND_3') || clean.includes('RETENTION_3') || text.includes('สระ 3') || text.includes('โรงอาหาร')) {
        return 'POND_RETENTION_3';
      }

      // Check generic water words
      const isWater = clean.includes('LAKE') || clean.includes('POND') || clean.includes('CANAL') || clean.includes('WATER') || /น้ำ|สระ|คลอง|บ่อ|บึง/.test(text);
      if (!isWater) return null;

      // Fallback by position
      if (xVal < -150) return 'WEST_CANAL';
      if (zVal > 20) return 'POND_RETENTION_1';
      if (zVal >= -40) return 'POND_RETENTION_2';
      if (zVal < -40 && xVal < 0) return 'POND_RETENTION_3';
      return 'POND_RETENTION_2';
    },

    // Resolves cell text to landmark ID
    resolveLandmarkId(raw) {
      if (!raw || typeof raw !== 'string') return null;
      const text = raw.trim();
      const clean = text.replace(/[\[\]]/g, '').trim().toUpperCase();

      // Exact match check
      if (this.defaultLandmarks && this.defaultLandmarks[text]) return text;
      if (this.defaultLandmarks && this.defaultLandmarks[clean]) return clean;
      if (this.landmarks && this.landmarks[text]) return text;
      if (this.landmarks && this.landmarks[clean]) return clean;

      if (clean.startsWith('SW_YARD') || clean.includes('SWITCHYARD') || text.includes('สวิตช์ยาร์ด') || text.includes('สถานีไฟฟ้า')) return 'SW_YARD';
      if (clean.startsWith('FOOTBALL') || text.includes('ฟุตบอล') || text.includes('สนามบอล')) return 'FOOTBALL';
      if (clean.startsWith('TURBINE') || text.includes('กังหัน') || text.includes('ปฏิมากรรม')) return 'TURBINE_SCULPTURE';
      if (clean.startsWith('MASCOT_1') || clean.includes('SALUTE') || text.includes('วันทยหัตถ์')) return 'MASCOT_ENGY_SALUTE';
      if (clean.startsWith('MASCOT_2') || clean.includes('THUMB') || text.includes('ยกนิ้ว')) return 'MASCOT_ENGY_THUMBSUP';
      if (clean.startsWith('MASCOT_3') || clean.includes('CHEER') || text.includes('ชูกำปั้น')) return 'MASCOT_ENGY_CHEER';
      if (clean.startsWith('SIGN_SUNFLOWER') || clean.includes('CHECKIN') || text.includes('เช็คอิน')) return 'SIGN_SUNFLOWER_CHECKIN';
      if (clean.startsWith('PYLON') || clean.includes('TALL') || text.includes('ป้ายสูง')) return 'PYLON_CAMPUS_TALL';
      if (clean.startsWith('FENCE') || text.includes('หน้ารั้ว') || text.includes('รั้ว')) return 'FENCE_WALL_SIGN';
      if (clean.startsWith('SIGN_OFFICE') || text.includes('ป้ายหน้าสำนักงาน')) return 'SIGN_OFFICE_MAIN_2';
      if (clean.startsWith('SUNFLOW') || text.includes('ทานตะวัน')) return 'SUNFLOWER_FIELD';
      if (clean.startsWith('CAMPUS_S') || clean.includes('CAMPUS_SIGN') || text.includes('ป้าย')) return 'CAMPUS_SIGN';
      if (clean.startsWith('OHK_ROUN') || clean.includes('OHK_ROUNDABOUT') || (text.includes('วงเวียน') && text.includes('อหข'))) return 'OHK_ROUNDABOUT';
      if (clean.startsWith('EAST_ROU') || clean.includes('EAST_ROUNDABOUT') || (text.includes('วงเวียน') && text.includes('ตะวันออก'))) return 'EAST_ROUNDABOUT';
      if (clean.startsWith('OHK_GAZE') || clean.includes('OHK_GAZEBO') || text.includes('ศาลา')) return 'OHK_GAZEBO';
      if (clean.startsWith('SHRINE_V') || text.includes('วิษณุ')) return 'SHRINE_VISHNU';
      if (clean.startsWith('SHRINE_S') || clean.includes('SEVEN_KINGS') || text.includes('เจ็ดกษัตริย์')) return 'SHRINE_SEVEN_KINGS';
      if (clean.startsWith('PARKING_LOT') || text.includes('ลานจอดรถยนต์กลาง')) return 'PARKING_LOT_1';
      if (clean.startsWith('PARKING_SHED_18') || text.includes('ต.0018')) return 'PARKING_SHED_18';
      if (clean.startsWith('PARKING') || text.includes('ต.0016') || text.includes('จอดรถ')) return 'PARKING_SHED_16';
      return null;
    },

    // Parse 2D Grid Matrix rows (supports SheetJS 2D array or CSV rows)
    parseGridMatrixRows(rows) {
      if (!Array.isArray(rows) || rows.length < 2) return null;

      // 1. Find the header row containing X coordinates (scan ALL rows up to 40)
      let headerRowIdx = -1;
      let colXMap = {};
      let zColIdx = 0;

      for (let r = 0; r < Math.min(rows.length, 40); r++) {
        const row = rows[r];
        if (!row || !Array.isArray(row)) continue;
        const candidateCols = {};
        let xMatches = 0;

        for (let c = 0; c < row.length; c++) {
          const raw = row[c];
          if (raw === undefined || raw === null || raw === '') continue;
          const val = String(raw).trim();
          if (!val) continue;

          // Check if cell is an X coordinate: 'X=-210', 'X = -210', 'X: -210', or numeric -210
          const m = val.match(/(?:X\s*[:=]\s*)?([-+]?\d+(?:\.\d+)?)/i);
          if (m) {
            const num = parseFloat(m[1]);
            if (/[xX]\s*[:=]/.test(val) || (!isNaN(num) && num >= -400 && num <= 400 && String(num) === m[1])) {
              candidateCols[c] = num;
              xMatches++;
            }
          }
        }

        // If at least 3 X coordinates found, this is the header row!
        if (xMatches >= 3) {
          headerRowIdx = r;
          colXMap = candidateCols;

          // Find which column has the Z row labels
          const minCol = Math.min(...Object.keys(candidateCols).map(Number));
          for (let c = 0; c < minCol; c++) {
            const v = String(row[c] || '').toLowerCase();
            if (v.includes('z')) {
              zColIdx = c;
              break;
            }
          }
          break;
        }
      }

      if (headerRowIdx === -1 || Object.keys(colXMap).length === 0) {
        return null;
      }

      const layoutMap = {};
      const roadCoords = {};     // roadId -> array of {x, z}
      const waterCoords = {};    // waterId -> array of {x, z}
      const landmarkCoords = {}; // landmarkId -> array of {x, z}

      // 2. Scan data rows below header row
      for (let r = headerRowIdx + 1; r < rows.length; r++) {
        const row = rows[r];
        if (!row || !Array.isArray(row) || row.length === 0) continue;

        // Find Z coordinate for this row: check zColIdx first, then columns 0, 1, 2
        let zVal = null;
        const testCols = [zColIdx, 0, 1, 2].filter((v, i, a) => a.indexOf(v) === i);
        for (const tc of testCols) {
          if (row[tc] !== undefined && row[tc] !== null && row[tc] !== '') {
            const zStr = String(row[tc]).trim();
            const mZ = zStr.match(/(?:Z\s*[:=]\s*)?([-+]?\d+(?:\.\d+)?)/i);
            if (mZ) {
              const num = parseFloat(mZ[1]);
              if (!isNaN(num) && num >= -500 && num <= 500) {
                zVal = num;
                break;
              }
            }
          }
        }

        if (zVal === null) continue;

        // Scan columns in colXMap
        for (const [cStr, xVal] of Object.entries(colXMap)) {
          const c = parseInt(cStr, 10);
          if (c === zColIdx) continue;
          const rawCell = row[c];
          if (rawCell === undefined || rawCell === null) continue;
          const cellVal = String(rawCell).trim();
          if (!cellVal) continue;

          // 2.1 Check building (supports T.19, ท.19, ท19, ต.17, ด.17, บ.1, etc.)
          const bCode = this.resolveBuildingCode(cellVal);
          if (bCode) {
            layoutMap[bCode] = { x: xVal, z: zVal };
            continue;
          }

          // 2.2 Check road (supports English & Thai keywords)
          const roadId = this.resolveRoadId(cellVal, xVal, zVal);
          if (roadId) {
            if (!roadCoords[roadId]) roadCoords[roadId] = [];
            roadCoords[roadId].push({ x: xVal, z: zVal });
            continue;
          }

          // 2.3 Check water (supports canal, retention ponds, fountain, pool)
          const waterId = this.resolveWaterId(cellVal, xVal, zVal);
          if (waterId) {
            if (!waterCoords[waterId]) waterCoords[waterId] = [];
            waterCoords[waterId].push({ x: xVal, z: zVal });
            continue;
          }

          // 2.4 Check landmark
          const lmId = this.resolveLandmarkId(cellVal);
          if (lmId) {
            if (!landmarkCoords[lmId]) landmarkCoords[lmId] = [];
            landmarkCoords[lmId].push({ x: xVal, z: zVal });
          }
        }
      }

      // Consolidate road coordinates
      const roadMap = {};
      Object.entries(roadCoords).forEach(([rid, coords]) => {
        const avgX = coords.reduce((acc, c) => acc + c.x, 0) / coords.length;
        const avgZ = coords.reduce((acc, c) => acc + c.z, 0) / coords.length;
        roadMap[rid] = { x: Math.round(avgX), z: Math.round(avgZ) };
      });

      // Consolidate water coordinates
      const waterMap = {};
      Object.entries(waterCoords).forEach(([wid, coords]) => {
        const avgX = coords.reduce((acc, c) => acc + c.x, 0) / coords.length;
        const avgZ = coords.reduce((acc, c) => acc + c.z, 0) / coords.length;
        waterMap[wid] = { x: Math.round(avgX), z: Math.round(avgZ) };
      });

      // Consolidate landmark coordinates
      const landmarkMap = {};
      Object.entries(landmarkCoords).forEach(([lmid, coords]) => {
        const avgX = coords.reduce((acc, c) => acc + c.x, 0) / coords.length;
        const avgZ = coords.reduce((acc, c) => acc + c.z, 0) / coords.length;
        landmarkMap[lmid] = { x: Math.round(avgX), z: Math.round(avgZ) };
      });

      const bldCount = Object.keys(layoutMap).length;
      const roadCount = Object.keys(roadMap).length;
      const waterCount = Object.keys(waterMap).length;
      const landmarkCount = Object.keys(landmarkMap).length;
      const total = bldCount + roadCount + waterCount + landmarkCount;

      return {
        count: total,
        bldCount,
        roadCount,
        waterCount,
        landmarkCount,
        layoutMap,
        roadMap,
        waterMap,
        landmarkMap
      };
    },

    // Parse Coordinates Table rows (from SheetJS sheet_to_json or CSV table)
    parseCoordinatesTableRows(rows) {
      if (!Array.isArray(rows) || rows.length < 2) return null;

      let headerRowIdx = -1;
      let bCodeIdx = -1, xIdx = -1, zIdx = -1;
      let rotIdx = -1, visIdx = -1, widthIdx = -1, lengthIdx = -1;

      for (let r = 0; r < Math.min(rows.length, 12); r++) {
        const row = rows[r];
        if (!row || !Array.isArray(row)) continue;
        const lower = row.map(c => String(c || '').toLowerCase().trim());
        let bc = -1, xi = -1, zi = -1;
        let ri = -1, vi = -1, wi = -1, li = -1;

        lower.forEach((h, idx) => {
          if (!h) return;
          // Skip meter columns
          if (h.includes('meter') || h.includes('มิเตอร์')) return;

          // Building / Object Code / ID
          const isCode = (
            h === 'id' || h === 'code' || h === 'b_code' || h === 'building_code' ||
            h === 'road_code' || h === 'water_code' || h === 'landmark_code' ||
            h.endsWith('_id') || h.startsWith('id_') || h.startsWith('id ') || h.startsWith('id(') ||
            h.includes('รหัส') || h.includes('ชื่ออาคาร') ||
            /\bid\b/i.test(h)
          );
          if (isCode && !h.includes('width') && !h.includes('grid')) {
            if (bc === -1 || h.includes('code') || h === 'id' || h.includes('รหัส')) bc = idx;
          }

          // X Coordinate
          if (
            h === 'x' || h === 'x_coord' || h.includes('พิกัด x') || h === 'พิกัดx' ||
            h.includes('แกน x') || (h.includes('พิกัด') && h.includes('x')) ||
            (h.includes('ตะวันตก') && h.includes('ออก'))
          ) {
            xi = idx;
          }

          // Z Coordinate
          if (
            h === 'z' || h === 'z_coord' || h.includes('พิกัด z') || h === 'พิกัดz' ||
            h.includes('แกน z') || (h.includes('พิกัด') && h.includes('z')) ||
            (h.includes('เหนือ') && h.includes('ใต้'))
          ) {
            zi = idx;
          }

          // Rotation (degrees) - do not match compass / เข็มทิศ column
          if (!h.includes('เข็มทิศ') && !h.includes('compass')) {
            if (h.includes('rot') || h.includes('องศา') || h.includes('หมุน') || h.includes('หันหน้า')) {
              ri = idx;
            }
          }

          // Status / Visibility
          if (h.includes('status') || h.includes('visible') || h.includes('hidden') || h.includes('สถานะ') || h.includes('การแสดงผล') || h === 'แสดง' || h === 'ซ่อน') {
            vi = idx;
          }

          // Dimensions
          if (h.includes('width') || h.includes('กว้าง')) wi = idx;
          if (h.includes('length') || h.includes('depth') || h.includes('ยาว') || h.includes('ลึก')) li = idx;
        });

        if (bc !== -1 && xi !== -1 && zi !== -1) {
          headerRowIdx = r;
          bCodeIdx = bc;
          xIdx = xi;
          zIdx = zi;
          rotIdx = ri;
          visIdx = vi;
          widthIdx = wi;
          lengthIdx = li;
          break;
        }
      }

      if (headerRowIdx === -1) return null;

      const layoutMap = {};
      const roadMap = {};
      const waterMap = {};
      const landmarkMap = {};

      for (let r = headerRowIdx + 1; r < rows.length; r++) {
        const row = rows[r];
        if (!row || !Array.isArray(row) || row.length <= Math.max(bCodeIdx, xIdx, zIdx)) continue;
        const rawCode = String(row[bCodeIdx] || '').replace(/["']/g, '').trim();
        const xVal = parseFloat(row[xIdx]);
        const zVal = parseFloat(row[zIdx]);
        if (!rawCode || isNaN(xVal) || isNaN(zVal)) continue;

        let rotRad = undefined;
        if (rotIdx !== -1 && row[rotIdx] !== undefined && row[rotIdx] !== '') {
          const rawRot = String(row[rotIdx]).trim();
          const m = rawRot.match(/([-+]?\d+(?:\.\d+)?)/);
          if (m) {
            const deg = parseFloat(m[1]);
            if (!isNaN(deg)) rotRad = (deg * Math.PI) / 180;
          }
        }

        let isHidden = undefined;
        if (visIdx !== -1 && row[visIdx] !== undefined && row[visIdx] !== '') {
          const str = String(row[visIdx]).toLowerCase().trim();
          isHidden = (str.includes('ซ่อน') || str === 'hidden' || str === 'false' || str === '0');
        }

        const wVal = widthIdx !== -1 ? parseFloat(row[widthIdx]) : NaN;
        const lVal = lengthIdx !== -1 ? parseFloat(row[lengthIdx]) : NaN;

        const bCode = this.resolveBuildingCode(rawCode);
        if (bCode) {
          layoutMap[bCode] = {
            x: xVal,
            z: zVal,
            ...(rotRad !== undefined ? { rotation_y: rotRad } : {}),
            ...(isHidden !== undefined ? { hidden: isHidden } : {})
          };
          continue;
        }

        const roadId = this.resolveRoadId(rawCode, xVal, zVal);
        if (roadId) {
          roadMap[roadId] = {
            x: xVal,
            z: zVal,
            ...(rotRad !== undefined ? { rotation_y: rotRad } : {}),
            ...(isHidden !== undefined ? { hidden: isHidden } : {}),
            ...(!isNaN(wVal) ? { width: wVal } : {}),
            ...(!isNaN(lVal) ? { length: lVal } : {})
          };
          continue;
        }

        const waterId = this.resolveWaterId(rawCode, xVal, zVal);
        if (waterId) {
          waterMap[waterId] = {
            x: xVal,
            z: zVal,
            ...(rotRad !== undefined ? { rotation_y: rotRad } : {}),
            ...(isHidden !== undefined ? { hidden: isHidden } : {}),
            ...(!isNaN(wVal) ? { width: wVal } : {}),
            ...(!isNaN(lVal) ? { depth: lVal } : {})
          };
          continue;
        }

        const lmId = this.resolveLandmarkId(rawCode);
        if (lmId) {
          landmarkMap[lmId] = {
            x: xVal,
            z: zVal,
            ...(rotRad !== undefined ? { rotation_y: rotRad } : {}),
            ...(isHidden !== undefined ? { hidden: isHidden } : {}),
            ...(!isNaN(wVal) ? { width: wVal } : {}),
            ...(!isNaN(lVal) ? { depth: lVal } : {})
          };
        }
      }

      const bldCount = Object.keys(layoutMap).length;
      const roadCount = Object.keys(roadMap).length;
      const waterCount = Object.keys(waterMap).length;
      const landmarkCount = Object.keys(landmarkMap).length;
      const total = bldCount + roadCount + waterCount + landmarkCount;

      return {
        count: total,
        bldCount,
        roadCount,
        waterCount,
        landmarkCount,
        layoutMap,
        roadMap,
        waterMap,
        landmarkMap
      };
    },

    // Parse CSV Text (Auto-detects Table format or 2D Grid Matrix format)
    parseLayoutCsvText(csvText) {
      if (!csvText || typeof csvText !== 'string') throw new Error('ไฟล์ CSV ว่างเปล่า');
      const lines = csvText.replace(/^\uFEFF/, '').trim().split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      if (lines.length < 2) throw new Error('ไฟล์ CSV มีข้อมูลไม่เพียงพอ');

      const parseLine = (line) => {
        const result = [];
        let cur = '';
        let inQuotes = false;
        for (let i = 0; i < line.length; i++) {
          const ch = line[i];
          if (ch === '"') {
            if (inQuotes && line[i + 1] === '"') {
              cur += '"';
              i++;
            } else {
              inQuotes = !inQuotes;
            }
          } else if (ch === ',' && !inQuotes) {
            result.push(cur.trim());
            cur = '';
          } else {
            cur += ch;
          }
        }
        result.push(cur.trim());
        return result;
      };

      const allRows = lines.map(l => parseLine(l));

      // Try 1: 2D Grid Matrix (Sheet 1 format)
      let res = this.parseGridMatrixRows(allRows);

      // Try 2: Coordinates Table format
      if (!res || res.count === 0) {
        res = this.parseCoordinatesTableRows(allRows);
      }

      if (!res || res.count === 0) {
        throw new Error('ไม่พบตำแหน่งพิกัดของอาคาร ถนน หรือแหล่งน้ำในไฟล์ CSV\n(รองรับทั้งแบบผังตาราง 2D Grid และตารางพิกัด Building_Coordinates, รหัสอาคารย่อ ท.19, ต.17, ถนนหลัก, สระน้ำ ฯลฯ)');
      }

      if (res.bldCount > 0) {
        this.saveCustomLayout(res.layoutMap);
      }
      if (res.roadCount > 0) {
        this.saveCustomRoads(res.roadMap);
      }
      if (res.waterCount > 0 && this.saveCustomWater) {
        this.saveCustomWater(res.waterMap);
      }
      if (res.landmarkCount > 0 && this.saveCustomLandmarks) {
        this.saveCustomLandmarks(res.landmarkMap);
      }

      return res;
    },

    // Parse XLSX (Excel) file using SheetJS - Scans ALL worksheets with priority to 2D Grid Map
    parseLayoutXlsx(workbook) {
      if (!workbook || !workbook.SheetNames || workbook.SheetNames.length === 0) {
        throw new Error('ไฟล์ Excel ไม่ถูกต้องหรือไม่พบชีตข้อมูล');
      }

      const sheetNames = workbook.SheetNames;
      let gridRes = null;
      let tableBldRes = null;
      let tableRoadRes = null;
      let tableWaterRes = null;
      let tableLandmarkRes = null;
      let gridSheetName = '';

      // 1. Scan ALL worksheets in the workbook
      for (const sName of sheetNames) {
        const sheet = workbook.Sheets[sName];
        if (!sheet) continue;
        const rows = window.XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
        if (!rows || rows.length < 2) continue;

        // Try parsing as 2D Grid Matrix
        const gRes = this.parseGridMatrixRows(rows);
        if (gRes && gRes.count > 0) {
          // If multiple sheets match, prioritize the first sheet or the one with highest count
          if (!gridRes || gRes.count > gridRes.count || sName === sheetNames[0]) {
            gridRes = gRes;
            gridSheetName = sName;
          }
        }

        // Try parsing as Coordinates Table
        const tRes = this.parseCoordinatesTableRows(rows);
        if (tRes && tRes.count > 0) {
          if (tRes.bldCount > 0 && (!tableBldRes || tRes.bldCount > tableBldRes.bldCount)) {
            tableBldRes = tRes;
          }
          if (tRes.roadCount > 0 && (!tableRoadRes || tRes.roadCount > tableRoadRes.roadCount)) {
            tableRoadRes = tRes;
          }
          if (tRes.waterCount > 0 && (!tableWaterRes || tRes.waterCount > tableWaterRes.waterCount)) {
            tableWaterRes = tRes;
          }
          if (tRes.landmarkCount > 0 && (!tableLandmarkRes || tRes.landmarkCount > tableLandmarkRes.landmarkCount)) {
            tableLandmarkRes = tRes;
          }
        }
      }

      // 2. Merge:
      // - Buildings: Sheet 1 (2D Grid Matrix edits) has absolute priority over tables!
      const mergedLayoutMap = {
        ...(tableBldRes?.layoutMap || {}),
        ...(gridRes?.layoutMap || {})
      };

      // - Roads: Explicit Road Network table (Sheet 3) has priority over 2D grid cell centroid averages!
      const mergedRoadMap = {
        ...(gridRes?.roadMap || {}),
        ...(tableRoadRes?.roadMap || {})
      };

      // - Water: Explicit Landmarks & Environment table (Sheet 4) has priority over 2D grid cell centroid averages!
      const mergedWaterMap = {
        ...(gridRes?.waterMap || {}),
        ...(tableBldRes?.waterMap || {}),
        ...(tableWaterRes?.waterMap || {})
      };

      // - Landmarks: Explicit Landmarks & Environment table (Sheet 4) has priority over 2D grid cell centroid averages!
      const mergedLandmarkMap = {
        ...(gridRes?.landmarkMap || {}),
        ...(tableLandmarkRes?.landmarkMap || {})
      };

      const bldCount = Object.keys(mergedLayoutMap).length;
      const roadCount = Object.keys(mergedRoadMap).length;
      const waterCount = Object.keys(mergedWaterMap).length;
      const landmarkCount = Object.keys(mergedLandmarkMap).length;
      const totalCount = bldCount + roadCount + waterCount + landmarkCount;

      if (totalCount === 0) {
        throw new Error(`ไม่พบตำแหน่งพิกัดของอาคาร ถนน แหล่งน้ำ หรือแลนด์มาร์คในไฟล์ Excel ที่อัปโหลด\n\nคำแนะนำการแก้ไข:\n1. หากแก้ไขบนผังตาราง 2D Grid: ตรวจสอบว่ามีแถวหัวตารางพิกัด X (เช่น X=-210, X=-200) และแถวพิกัด Z (เช่น Z=-220)\n2. รหัสอาคารรองรับทั้งแบบทางการ (เช่น T.0019, D.0017, B.0001) และแบบย่อ (เช่น ท.19, ต.17, ด.17, บ.1, T.19)\n3. เส้นทางถนนรองรับทั้งภาษาไทยและอังกฤษ (เช่น ถนนหลัก, ถนนโรงซ่อม, ถนนเลียบคลอง, ROAD_MAIN)\n4. แหล่งน้ำและแลนด์มาร์ครองรับคำว่า (คลอง, สระน้ำ, สระ 1, สระ 2, สระ 3, บ่อน้ำ, LAKE, POND, CANAL, [WEST_CAN], [OHK_RETE], [SW_YARD], [CAMPUS_SIGN])`);
      }

      // Save custom layout (Buildings)
      if (bldCount > 0) {
        this.saveCustomLayout(mergedLayoutMap);
      }

      // Save custom roads
      if (roadCount > 0) {
        this.saveCustomRoads(mergedRoadMap);
      }

      // Save custom water
      if (waterCount > 0 && this.saveCustomWater) {
        this.saveCustomWater(mergedWaterMap);
      }

      // Save custom landmarks
      if (landmarkCount > 0 && this.saveCustomLandmarks) {
        this.saveCustomLandmarks(mergedLandmarkMap);
      }

      const sourceInfo = (gridRes && gridRes.bldCount > 0) 
        ? `ผังตารางเซลล์ชีต (${gridSheetName})` 
        : 'ตารางพิกัด (Building_Coordinates)';

      return {
        count: totalCount,
        bldCount,
        roadCount,
        waterCount,
        landmarkCount,
        layoutMap: mergedLayoutMap,
        roadMap: mergedRoadMap,
        waterMap: mergedWaterMap,
        landmarkMap: mergedLandmarkMap,
        source: sourceInfo
      };
    },

    // Commit allocation CSV to GitHub repository via GitHub REST API
    async commitAllocationsToGithub(pat, commitMessage = 'Update department allocations via Allocation Manager') {
      if (!pat) throw new Error('กรุณาระบุ GitHub Personal Access Token (PAT)');
      const repo = 'maleeart/Energy-Dashboard';
      const path = 'data/department_allocation_buildings.csv';
      const apiUrl = `https://api.github.com/repos/${repo}/contents/${path}`;

      // 1. Get current file SHA
      const getRes = await fetch(apiUrl, {
        headers: {
          'Authorization': `Bearer ${pat}`,
          'Accept': 'application/vnd.github.v3+json'
        }
      });

      if (!getRes.ok) {
        throw new Error(`ไม่สามารถเข้าถึงไฟล์บน GitHub ได้ (HTTP ${getRes.status}) ตรวจสอบสิทธิ์ของ Token`);
      }

      const fileData = await getRes.json();
      const currentSha = fileData.sha;

      // 2. Generate new CSV text from current customAllocations or allocationRows
      const rows = this.customAllocations || this.allocationRows;
      const headers = ['source_row','department','allocation_ratio','meter_id','b_code','floor','subb_code','building_name','allocation_building_name'];
      const csvLines = [headers.join(',')];
      rows.forEach(r => {
        csvLines.push([
          r.source_row,
          sanitizeCsvValue(r.department),
          r.allocation_ratio,
          r.meter_id,
          r.b_code,
          r.floor,
          r.subb_code,
          sanitizeCsvValue(r.building_name),
          sanitizeCsvValue(r.allocation_building_name)
        ].join(','));
      });
      const newCsvContent = '\uFEFF' + csvLines.join('\r\n');

      // Base64 encode UTF-8
      const encodedContent = btoa(unescape(encodeURIComponent(newCsvContent)));

      // 3. Put commit
      const putRes = await fetch(apiUrl, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${pat}`,
          'Accept': 'application/vnd.github.v3+json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: commitMessage,
          content: encodedContent,
          sha: currentSha,
          branch: 'main'
        })
      });

      if (!putRes.ok) {
        const errJson = await putRes.json().catch(() => ({}));
        throw new Error(`การบันทึกขึ้น GitHub ล้มเหลว: ${errJson.message || putRes.statusText}`);
      }

      // 4. Trigger GitHub Actions workflow dispatch if available
      try {
        await fetch(`https://api.github.com/repos/${repo}/actions/workflows/build-energy-db.yml/dispatches`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${pat}`,
            'Accept': 'application/vnd.github.v3+json',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ ref: 'main' })
        });
      } catch (_) {
        // Dispatch is secondary; file commit already triggers push event
      }

      return await putRes.json();
    },

    // Fetch commit history for allocation CSV
    async fetchAllocationCommitHistory(pat = '') {
      const repo = 'maleeart/Energy-Dashboard';
      const path = 'data/department_allocation_buildings.csv';
      const url = `https://api.github.com/repos/${repo}/commits?path=${path}&per_page=10`;
      const headers = { 'Accept': 'application/vnd.github.v3+json' };
      if (pat) headers['Authorization'] = `Bearer ${pat}`;

      const res = await fetch(url, { headers });
      if (!res.ok) throw new Error('ไม่สามารถดึงประวัติ Commit ได้');
      return await res.json();
    },

    // Commit campus layout default JSON to GitHub repository via GitHub REST API
    async commitLayoutToGithub(pat, commitMessage) {
      const cleanPat = String(pat || '').trim();
      if (!cleanPat) throw new Error('กรุณาระบุ GitHub Personal Access Token (PAT)');
      const repo = 'maleeart/Energy-Dashboard';
      const branch = 'main';

      // 1. Prepare export layout data
      const exportData = this.getLayoutExportData();
      exportData.version = exportData.version || '2026.11.18';
      exportData.updated_at = new Date().toISOString();

      const layoutJsonStr = JSON.stringify(exportData, null, 2);
      const encodedContent = btoa(unescape(encodeURIComponent(layoutJsonStr)));

      const path = 'data/campus_layout_default.json';
      const apiUrl = `https://api.github.com/repos/${repo}/contents/${path}`;

      // 2. Get current file SHA (bypass browser cache to prevent stale SHA 409 conflict)
      const getRes = await fetch(`${apiUrl}?ref=${branch}&t=${Date.now()}`, {
        cache: 'no-store',
        headers: {
          'Authorization': `Bearer ${cleanPat}`,
          'Accept': 'application/vnd.github.v3+json'
        }
      });

      if (!getRes.ok && getRes.status !== 404) {
        const errInfo = await getRes.json().catch(() => ({}));
        throw new Error(`ไม่สามารถเข้าถึง GitHub ได้ (HTTP ${getRes.status}: ${errInfo.message || getRes.statusText}) กรุณาตรวจสอบสิทธิ์ของ Token`);
      }

      let currentSha = null;
      if (getRes.ok) {
        const fileData = await getRes.json();
        currentSha = fileData.sha;
      }

      const msg = commitMessage || `Update campus layout default via Digital Twin Studio (${new Date().toLocaleDateString('th-TH')})`;

      // 3. Put commit for campus_layout_default.json
      const putBody = {
        message: msg,
        content: encodedContent,
        branch: branch
      };
      if (currentSha) putBody.sha = currentSha;

      const putRes = await fetch(apiUrl, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${cleanPat}`,
          'Accept': 'application/vnd.github.v3+json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(putBody)
      });

      if (!putRes.ok) {
        const errJson = await putRes.json().catch(() => ({}));
        throw new Error(`การบันทึกขึ้น GitHub ล้มเหลว: ${errJson.message || putRes.statusText}`);
      }

      const putResult = await putRes.json();

      // 4. Update data/building_mapping.json as secondary file (best-effort)
      try {
        if (this.mappingData && exportData.buildings) {
          const mapping = JSON.parse(JSON.stringify(this.mappingData));
          Object.entries(exportData.buildings).forEach(([bid, b]) => {
            if (mapping.buildings && mapping.buildings[bid]) {
              const target = mapping.buildings[bid];
              const pos = b.layout_position || { x: b.x, z: b.z };
              if (!target.layout_position) target.layout_position = { x: 0, y: 0, z: 0 };
              if (pos.x !== undefined) target.layout_position.x = Number(pos.x);
              if (pos.z !== undefined) target.layout_position.z = Number(pos.z);
              if (b.rotation_y !== undefined) target.rotation_y = Number(b.rotation_y);
              if (b.hidden !== undefined) target.hidden = Boolean(b.hidden);
              if (b.dimensions) target.dimensions = b.dimensions;
            }
          });
          mapping.generated_at = new Date().toISOString();
          const mapJsonStr = JSON.stringify(mapping, null, 2);
          const mapEncoded = btoa(unescape(encodeURIComponent(mapJsonStr)));

          const mapPath = 'data/building_mapping.json';
          const mapApiUrl = `https://api.github.com/repos/${repo}/contents/${mapPath}`;
          const mapGet = await fetch(`${mapApiUrl}?ref=${branch}&t=${Date.now()}`, {
            cache: 'no-store',
            headers: { 'Authorization': `Bearer ${cleanPat}`, 'Accept': 'application/vnd.github.v3+json' }
          });
          if (mapGet.ok) {
            const mapData = await mapGet.json();
            await fetch(mapApiUrl, {
              method: 'PUT',
              headers: {
                'Authorization': `Bearer ${cleanPat}`,
                'Accept': 'application/vnd.github.v3+json',
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                message: `Update building_mapping.json via Digital Twin Studio`,
                content: mapEncoded,
                sha: mapData.sha,
                branch: branch
              })
            });
          }
        }
      } catch (e) {
        console.warn('Secondary mapping commit failed (non-fatal):', e);
      }

      // Update local last synced timestamp
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('sainoi_layout_last_synced', exportData.updated_at);
      }

      return putResult;
    },

    // Fetch commit history for layout default JSON
    async fetchLayoutCommitHistory(pat = '') {
      const repo = 'maleeart/Energy-Dashboard';
      const path = 'data/campus_layout_default.json';
      const url = `https://api.github.com/repos/${repo}/commits?path=${path}&per_page=10`;
      const headers = { 'Accept': 'application/vnd.github.v3+json' };
      if (pat) headers['Authorization'] = `Bearer ${pat}`;

      const res = await fetch(url, { headers });
      if (!res.ok) throw new Error('ไม่สามารถดึงประวัติ Commit ได้');
      return await res.json();
    },

    // Background loader for full energy_db.json
    async loadFullEnergyDb(basePath = '') {
      if (this.fullEnergyDb) return this.fullEnergyDb;
      try {
        const cleanBase = basePath.endsWith('/') ? basePath : (basePath ? basePath + '/' : '');
        const res = await fetch(cleanBase + 'data/energy_db.json');
        if (res.ok) {
          this.fullEnergyDb = await res.json();
          return this.fullEnergyDb;
        }
      } catch (e) {
        console.warn('Full energy_db load deferred or failed:', e);
      }
      return null;
    },

    // Get list of all buildings with current calculated metrics for the selected period
    getBuildingsList() {
      if (!this.mappingData || !this.mappingData.buildings) return [];

      const cacheKey = `${this.state.year}|${this.state.monthFrom}|${this.state.monthTo}|${this.state.department}`;
      if (this._buildingsCache && this._buildingsCacheKey === cacheKey) {
        return this._buildingsCache;
      }

      const mBuildings = this.mappingData.buildings;
      const sBuildings = (this.summaryData && this.summaryData.buildings) || {};

      const activeMonths = this.getActiveMonths();
      const prevMonths = this.getPrevPeriodMonths();
      const currentYear = this.state.year || '2026';
      const currentYearNum = parseInt(currentYear, 10) || 2026;
      const selectedDept = this.state.department;
      const targetRate = (currentYearNum === 2026 ? 8 : (currentYearNum === 2025 ? 5 : 0));

      const list = [];

      for (const [bCode, bMap] of Object.entries(mBuildings)) {
        // Department filter check
        if (selectedDept !== 'ALL') {
          const depts = bMap.departments || [];
          if (!depts.includes(selectedDept)) {
            continue; // Filtered out
          }
        }

        const bSum = sBuildings[bCode] || {};
        let deptShareRatio = 1.0;
        if (selectedDept !== 'ALL' && bMap.department_shares && bMap.department_shares[selectedDept]) {
          deptShareRatio = bMap.department_shares[selectedDept];
        }

        // 1. Current Period kWh
        let periodKwh = 0;
        let hasPeriodData = false;
        activeMonths.forEach(m => {
          if (selectedDept === 'ALL') {
            if (bSum.monthly_kwh && bSum.monthly_kwh[m] !== undefined) {
              periodKwh += bSum.monthly_kwh[m];
              hasPeriodData = true;
            }
          } else {
            if (bSum.monthly_by_dept && bSum.monthly_by_dept[m] && bSum.monthly_by_dept[m][selectedDept] !== undefined) {
              periodKwh += bSum.monthly_by_dept[m][selectedDept];
              hasPeriodData = true;
            } else if (bSum.monthly_kwh && bSum.monthly_kwh[m] !== undefined && deptShareRatio > 0) {
              periodKwh += bSum.monthly_kwh[m] * deptShareRatio;
              hasPeriodData = true;
            }
          }
        });
        if (!hasPeriodData) periodKwh = null;

        // 2. Previous Period kWh (YoY baseline)
        let prevPeriodKwh = 0;
        let hasPrevData = false;
        prevMonths.forEach(pm => {
          if (selectedDept === 'ALL') {
            if (bSum.monthly_kwh && bSum.monthly_kwh[pm] !== undefined) {
              prevPeriodKwh += bSum.monthly_kwh[pm];
              hasPrevData = true;
            }
          } else {
            if (bSum.monthly_by_dept && bSum.monthly_by_dept[pm] && bSum.monthly_by_dept[pm][selectedDept] !== undefined) {
              prevPeriodKwh += bSum.monthly_by_dept[pm][selectedDept];
              hasPrevData = true;
            } else if (bSum.monthly_kwh && bSum.monthly_kwh[pm] !== undefined && deptShareRatio > 0) {
              prevPeriodKwh += bSum.monthly_kwh[pm] * deptShareRatio;
              hasPrevData = true;
            }
          }
        });
        if (!hasPrevData) prevPeriodKwh = null;

        // 3. YoY Change %
        let yoyChangePct = null;
        if (periodKwh !== null && prevPeriodKwh !== null && prevPeriodKwh > 0) {
          yoyChangePct = ((periodKwh - prevPeriodKwh) / prevPeriodKwh) * 100;
        }

        // 4. MoM / Immediate Preceding Period Change %
        let momChangePct = null;
        if (activeMonths.length === 1) {
          // Single month: MoM comparison vs prior month
          const [yr, mo] = activeMonths[0].split('-').map(Number);
          const prevDate = new Date(yr, mo - 2, 1);
          const prevMonth = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;
          let prevMonthKwh = null;
          if (selectedDept === 'ALL') {
            if (bSum.monthly_kwh && bSum.monthly_kwh[prevMonth] !== undefined) prevMonthKwh = bSum.monthly_kwh[prevMonth];
          } else {
            if (bSum.monthly_by_dept && bSum.monthly_by_dept[prevMonth] && bSum.monthly_by_dept[prevMonth][selectedDept] !== undefined) {
              prevMonthKwh = bSum.monthly_by_dept[prevMonth][selectedDept];
            } else if (bSum.monthly_kwh && bSum.monthly_kwh[prevMonth] !== undefined) {
              prevMonthKwh = bSum.monthly_kwh[prevMonth] * deptShareRatio;
            }
          }
          if (periodKwh !== null && prevMonthKwh !== null && prevMonthKwh > 0) {
            momChangePct = ((periodKwh - prevMonthKwh) / prevMonthKwh) * 100;
          }
        } else {
          // Range mode: use YoY change % as representative trend
          momChangePct = yoyChangePct;
        }

        // 5. Annual Total
        let annualTotal = null;
        if (selectedDept === 'ALL') {
          if (bSum.annual_totals && bSum.annual_totals[currentYear] !== undefined) {
            annualTotal = bSum.annual_totals[currentYear];
          }
        } else {
          let deptAnn = 0;
          let hasAnn = false;
          for (let m = 1; m <= 12; m++) {
            const ym = `${currentYear}-${String(m).padStart(2, '0')}`;
            if (bSum.monthly_by_dept && bSum.monthly_by_dept[ym] && bSum.monthly_by_dept[ym][selectedDept] !== undefined) {
              deptAnn += bSum.monthly_by_dept[ym][selectedDept];
              hasAnn = true;
            } else if (bSum.monthly_kwh && bSum.monthly_kwh[ym] !== undefined && deptShareRatio > 0) {
              deptAnn += bSum.monthly_kwh[ym] * deptShareRatio;
              hasAnn = true;
            }
          }
          if (hasAnn) annualTotal = deptAnn;
        }

        // 6. Target Status (Reduction target: -8% in 2026, -5% in 2025)
        let targetKwh = null;
        let targetStatus = 'no_target'; // 'achieved' | 'exceeded' | 'no_target'
        let targetVariancePct = null;

        if (prevPeriodKwh !== null && prevPeriodKwh > 0) {
          targetKwh = prevPeriodKwh * (1 - targetRate / 100);
          if (periodKwh !== null) {
            targetVariancePct = ((periodKwh - targetKwh) / targetKwh) * 100;
            targetStatus = periodKwh <= targetKwh ? 'achieved' : 'exceeded';
          }
        }

        // 7. Data Quality Status
        let qualityStatus = 'normal'; // 'normal' | 'warning' | 'missing'
        let qualityNotes = [];
        if (periodKwh === null || periodKwh === 0) {
          qualityStatus = 'missing';
          qualityNotes.push('ไม่มีข้อมูลการอ่านค่าในช่วงนี้');
        }

        if (this.validationData && this.validationData.warnings) {
          const mainM = bMap.metering && bMap.metering.main_meter_id;
          const warnFound = this.validationData.warnings.find(w => w.meter_id === mainM);
          if (warnFound) {
            qualityStatus = qualityStatus === 'missing' ? 'missing' : 'warning';
            qualityNotes.push(`ข้อสังเกตมิเตอร์: ${warnFound.warning || 'ตรวจสอบค่า'}`);
          }
        }

        // Look up building aliases
        const aliases = this.getBuildingAliases(bCode);

        list.push({
          b_code: bCode,
          building_id: bCode,
          name: bMap.name,
          short_name: bMap.short_name,
          category: bMap.category,
          category_th: bMap.category_th,
          floors: bMap.floors,
          description: bMap.description,
          dimensions: bMap.dimensions,
          layout_position: bMap.layout_position,
          rotation_y: bMap.rotation_y || 0,
          hidden: Boolean(bMap.hidden),
          departments: bMap.departments || [],
          department_shares: bMap.department_shares || {},
          metering: bMap.metering || {},
          color_base: bMap.color_base,
          roof_type: bMap.roof_type,
          area_m2: bMap.area_m2,
          aliases: aliases,
          
          // Current calculated metrics
          monthly_kwh: periodKwh,
          prev_kwh: prevPeriodKwh,
          mom_change_pct: momChangePct,
          yoy_change_pct: yoyChangePct,
          annual_total: annualTotal,
          target_kwh: targetKwh,
          target_status: targetStatus,
          target_variance_pct: targetVariancePct,
          quality_status: qualityStatus,
          quality_notes: qualityNotes,
          raw_summary: bSum
        });
      }

      this._buildingsCacheKey = cacheKey;
      this._buildingsCache = list;
      return list;
    },

    // Get aliases for a building from building_alias.json
    getBuildingAliases(bCode) {
      if (!this.aliasData) return [];
      if (!this._aliasCache) this._aliasCache = {};
      if (this._aliasCache[bCode]) return this._aliasCache[bCode];

      const aliases = new Set();
      const codePattern = new RegExp(`\\b${bCode.replace('.', '\\.')}\\b`, 'i');
      
      for (const [aliasKey, aliasVal] of Object.entries(this.aliasData)) {
        if (codePattern.test(aliasKey) || codePattern.test(aliasVal)) {
          if (aliasKey.trim() !== aliasVal.trim()) {
            aliases.add(aliasKey.trim());
          }
          aliases.add(aliasVal.trim());
        }
      }
      const res = Array.from(aliases);
      this._aliasCache[bCode] = res;
      return res;
    },

    // Get event logs relevant to active period
    getEventLogs(periodStr = null) {
      if (!this.eventLogs || this.eventLogs.length === 0) return [];
      if (!periodStr) return this.eventLogs;

      // Filter events by year-month
      return this.eventLogs.filter(e => e.date && e.date.startsWith(periodStr.substring(0, 7)));
    },

    // Compare Internal Meter Sum vs MEA Monthly Bills (data/mea_data.json)
    getMeaComparison(periodStr = null) {
      if (!this.meaData) return null;

      const activeMonths = periodStr ? [periodStr] : this.getActiveMonths();
      if (activeMonths.length === 0) return null;

      // 1. Calculate campus total from internal primary main meters
      const buildings = this.getBuildingsList();
      let campusTotalKwh = 0;
      buildings.forEach(b => {
        if (b.monthly_kwh) campusTotalKwh += b.monthly_kwh;
      });

      // 2. Lookup MEA bill for the active months
      let totalMeaKwh = 0;
      let hasMea = false;
      activeMonths.forEach(m => {
        const [yr, mo] = m.split('-').map(Number);
        const yearStr = String(yr);
        const monthIdx = mo - 1;
        if (this.meaData[yearStr] && this.meaData[yearStr][monthIdx] !== undefined && this.meaData[yearStr][monthIdx] !== null) {
          totalMeaKwh += this.meaData[yearStr][monthIdx];
          hasMea = true;
        }
      });

      if (!hasMea || totalMeaKwh === 0) {
        return {
          month: this.getPeriodLabel(),
          campusTotalKwh,
          meaKwh: null,
          unaccountedKwh: null,
          unaccountedPct: null,
          status: 'no_mea_data'
        };
      }

      const unaccountedKwh = totalMeaKwh - campusTotalKwh;
      const unaccountedPct = (unaccountedKwh / totalMeaKwh) * 100;
      const status = Math.abs(unaccountedPct) <= 5.0 ? 'balanced' : (unaccountedPct > 5.0 ? 'loss_warning' : 'meter_discrepancy');

      return {
        month: this.getPeriodLabel(),
        campusTotalKwh,
        meaKwh: totalMeaKwh,
        unaccountedKwh,
        unaccountedPct,
        status
      };
    },

    // Active alert calculation (Over-target, MoM surge, missing data)
    getActiveAlerts() {
      const buildings = this.getBuildingsList();
      const alerts = [];

      buildings.forEach(b => {
        // Critical: Exceeded target by > 10%
        if (b.target_status === 'exceeded' && b.target_variance_pct !== null && b.target_variance_pct > 10) {
          alerts.push({
            id: `alert-target-${b.b_code}`,
            b_code: b.b_code,
            b_name: b.name,
            type: 'critical',
            icon: '🚨',
            title: `${b.short_name} ใช้ไฟเกินเป้าหมาย ${b.target_variance_pct.toFixed(1)}%`,
            message: `การใช้ไฟจริง ${b.monthly_kwh.toLocaleString('th-TH', {maximumFractionDigits:1})} kWh (เป้าหมาย ${b.target_kwh.toLocaleString('th-TH', {maximumFractionDigits:1})} kWh)`,
            value: b.target_variance_pct
          });
        }

        // Warning: Month-over-Month surge > 20%
        if (b.mom_change_pct !== null && b.mom_change_pct > 20) {
          alerts.push({
            id: `alert-surge-${b.b_code}`,
            b_code: b.b_code,
            b_name: b.name,
            type: 'warning',
            icon: '⚠️',
            title: `${b.short_name} อัตราการใช้ไฟพุ่งสูงขึ้น +${b.mom_change_pct.toFixed(1)}% MoM`,
            message: `เทียบกับเดือนก่อนหน้า ควรตรวจสอบอุปกรณ์ปรับอากาศหรือเครื่องจักรทำงานต่อเนื่อง`,
            value: b.mom_change_pct
          });
        }

        // Info: Missing / zero reading
        if (b.quality_status === 'missing') {
          alerts.push({
            id: `alert-missing-${b.b_code}`,
            b_code: b.b_code,
            b_name: b.name,
            type: 'info',
            icon: 'ℹ️',
            title: `${b.short_name} ยังไม่มีข้อมูลการอ่านค่า`,
            message: `มิเตอร์ประธาน ${b.metering.main_meter_id || '-'} ไม่พบรายการบันทึกในรอบนี้`,
            value: 0
          });
        }
      });

      return alerts;
    },

    // Get color code and hex for a building according to active colorMode
    getColorForBuilding(bData) {
      const mode = this.state.colorMode;
      const count = this.getActiveMonths().length || 1;

      if (mode === 'total_kwh') {
        const val = bData.monthly_kwh;
        if (val === null || val === undefined) return { hex: '#94A3B8', label: 'ไม่มีข้อมูล' };
        if (val > 50000 * count) return { hex: '#EF4444', label: `> ${(50000 * count).toLocaleString()} kWh` };
        if (val > 25000 * count) return { hex: '#F97316', label: `${(25000 * count).toLocaleString()} - ${(50000 * count).toLocaleString()} kWh` };
        if (val > 10000 * count) return { hex: '#F59E0B', label: `${(10000 * count).toLocaleString()} - ${(25000 * count).toLocaleString()} kWh` };
        if (val > 3000 * count)  return { hex: '#10B981', label: `${(3000 * count).toLocaleString()} - ${(10000 * count).toLocaleString()} kWh` };
        return { hex: '#3B82F6', label: `< ${(3000 * count).toLocaleString()} kWh` };
      }

      if (mode === 'mom_change') {
        const mom = bData.mom_change_pct;
        if (mom === null || mom === undefined) return { hex: '#94A3B8', label: 'ไม่สามารถคำนวณ' };
        if (mom > 15)  return { hex: '#EF4444', label: 'เพิ่มขึ้น > 15%' };
        if (mom > 5)   return { hex: '#F59E0B', label: 'เพิ่มขึ้น 5% ถึง 15%' };
        if (mom >= -5) return { hex: '#3B82F6', label: 'คงที่ (±5%)' };
        return { hex: '#10B981', label: 'ลดลง > 5%' };
      }

      if (mode === 'target_status') {
        const st = bData.target_status;
        if (st === 'achieved') return { hex: '#10B981', label: 'บรรลุเป้าหมายการประหยัด' };
        if (st === 'exceeded') return { hex: '#EF4444', label: 'ใช้ไฟเกินเป้าหมาย' };
        return { hex: '#94A3B8', label: 'ไม่มีข้อมูลอ้างอิงปีก่อน' };
      }

      if (mode === 'data_quality') {
        const q = bData.quality_status;
        if (q === 'normal')  return { hex: '#10B981', label: 'ข้อมูลสมบูรณ์' };
        if (q === 'warning') return { hex: '#F59E0B', label: 'มีข้อสังเกต' };
        return { hex: '#EF4444', label: 'ข้อมูลขาดหาย' };
      }

      return { hex: '#64748B', label: 'ค่าปกติ' };
    },

    // Legend definitions
    getLegendConfig() {
      const mode = this.state.colorMode;
      const count = this.getActiveMonths().length || 1;
      const periodLabel = this.getPeriodLabel();

      if (mode === 'total_kwh') {
        const note = count > 1 
          ? `แสดงผลรวม ${count} เดือน (เกณฑ์สัดส่วนเทียบเคียง > ${(50000).toLocaleString()} kWh/เดือน)`
          : 'คำนวณจากมิเตอร์ประธานและสัดส่วนจัดสรร';
        return {
          title: `การใช้ไฟฟ้ารวม (${periodLabel})`,
          note: note,
          items: [
            { color: '#EF4444', label: `> ${(50000 * count).toLocaleString()} kWh` },
            { color: '#F97316', label: `${(25000 * count).toLocaleString()} - ${(50000 * count).toLocaleString()} kWh` },
            { color: '#F59E0B', label: `${(10000 * count).toLocaleString()} - ${(25000 * count).toLocaleString()} kWh` },
            { color: '#10B981', label: `${(3000 * count).toLocaleString()} - ${(10000 * count).toLocaleString()} kWh` },
            { color: '#3B82F6', label: `< ${(3000 * count).toLocaleString()} kWh` },
            { color: '#94A3B8', label: 'ไม่มีข้อมูลการอ่านค่า' }
          ]
        };
      }
      if (mode === 'mom_change') {
        const isRange = count > 1;
        return {
          title: isRange ? 'การเปลี่ยนแปลงเทียบช่วงเดียวกันปีก่อน (% YoY)' : 'การเปลี่ยนแปลงเทียบเดือนก่อน (% MoM)',
          note: isRange ? 'เปรียบเทียบปริมาณการใช้ไฟฟ้ากับช่วงเดียวกันของปีก่อนหน้า' : 'เทียบกับปริมาณการใช้ไฟฟ้าในเดือนก่อนหน้า',
          items: [
            { color: '#EF4444', label: 'เพิ่มขึ้น > +15%' },
            { color: '#F59E0B', label: 'เพิ่มขึ้น +5% ถึง +15%' },
            { color: '#3B82F6', label: 'คงที่ (±5%)' },
            { color: '#10B981', label: 'ประหยัดลง > -5%' }
          ]
        };
      }
      if (mode === 'target_status') {
        const currentYearNum = parseInt(this.state.year, 10) || 2026;
        const targetRate = currentYearNum === 2026 ? 8 : (currentYearNum === 2025 ? 5 : 0);
        return {
          title: `สถานะเทียบเป้าหมายการประหยัด (Target ${targetRate}%)`,
          note: `เปรียบเทียบกับเกณฑ์เป้าหมายลดลง ${targetRate}% เทียบช่วงเดียวกันปีก่อน`,
          items: [
            { color: '#10B981', label: `บรรลุเป้าหมาย (ลดลงตามเป้า)` },
            { color: '#EF4444', label: 'เกินเป้าหมาย (ใช้สูงกว่าเป้า)' },
            { color: '#94A3B8', label: 'ไม่มีข้อมูลเปรียบเทียบปีก่อนหน้า' }
          ]
        };
      }
      if (mode === 'data_quality') {
        return {
          title: 'สถานะคุณภาพข้อมูล (Data Quality)',
          note: 'ตรวจสอบจากตาราง Weekly Readings & Validation',
          items: [
            { color: '#10B981', label: 'ข้อมูลวัดจริงครบถ้วนสมบูรณ์' },
            { color: '#F59E0B', label: 'มีข้อสังเกตการคำนวณ / ตรวจสอบ' },
            { color: '#EF4444', label: 'ข้อมูลขาดหาย / ไม่ได้อ่านค่า' }
          ]
        };
      }
      return {
        title: 'ความเข้มการใช้พลังงาน (kWh/m²)',
        note: '⚠️ อยู่ระหว่างการสำรวจรังวัดพื้นที่อาคารจริง',
        items: [{ color: '#64748B', label: 'ยังไม่มีข้อมูลพื้นที่อาคารอ้างอิง' }]
      };
    },

    // Generate monthly executive report data
    generateMonthlyReport(periodStr = null) {
      const period = periodStr || this.state.month;
      const buildings = this.getBuildingsList();

      let totalKwh = 0;
      let totalTargetKwh = 0;
      let prevTotalKwh = 0;
      const deptTotals = {};

      const months = (this.summaryData.periods && this.summaryData.periods.months) || [];
      const curIdx = months.indexOf(period);
      const prevPeriod = curIdx > 0 ? months[curIdx - 1] : null;

      buildings.forEach(b => {
        const kwh = b.monthly_kwh || 0;
        totalKwh += kwh;
        if (b.target_kwh) totalTargetKwh += b.target_kwh;

        (b.departments || []).forEach(d => {
          deptTotals[d] = (deptTotals[d] || 0) + (kwh / (b.departments.length || 1));
        });

        if (prevPeriod && b.raw_summary && b.raw_summary.monthly_kwh) {
          prevTotalKwh += (b.raw_summary.monthly_kwh[prevPeriod] || 0);
        }
      });

      const targetVariancePct = totalTargetKwh > 0 ? ((totalKwh - totalTargetKwh) / totalTargetKwh) * 100 : null;
      const momChangePct = prevTotalKwh > 0 ? ((totalKwh - prevTotalKwh) / prevTotalKwh) * 100 : null;

      const topConsumers = [...buildings]
        .sort((a, b) => (b.monthly_kwh || 0) - (a.monthly_kwh || 0))
        .slice(0, 5)
        .map(b => ({
          b_code: b.b_code,
          name: b.name,
          short_name: b.short_name,
          category_th: b.category_th,
          kwh: b.monthly_kwh || 0,
          pctOfTotal: totalKwh > 0 ? ((b.monthly_kwh || 0) / totalKwh) * 100 : 0
        }));

      const topSurges = [...buildings]
        .filter(b => b.mom_change_pct !== null && b.mom_change_pct > 0)
        .sort((a, b) => (b.mom_change_pct || 0) - (a.mom_change_pct || 0))
        .slice(0, 5)
        .map(b => ({
          b_code: b.b_code,
          name: b.name,
          short_name: b.short_name,
          category_th: b.category_th,
          mom_change_pct: b.mom_change_pct || 0,
          kwh: b.monthly_kwh || 0
        }));

      const activeAlerts = this.getActiveAlerts();

      return {
        period,
        totalKwh,
        totalTargetKwh,
        targetVariancePct,
        momChangePct,
        deptTotals,
        topConsumers,
        topSurges,
        alertsCount: activeAlerts.length,
        alerts: activeAlerts
      };
    },

    // Export current filtered buildings to CSV with formula injection protection
    exportToCsv() {
      const buildings = this.getBuildingsList();
      const periodLabel = this.getPeriodLabel();
      const currentYear = this.state.year;
      const dept = this.state.department;

      const headers = [
        'รหัสอาคาร (b_code)',
        'ชื่ออาคารทางการ',
        'ชื่อเรียกย่อ',
        'ประเภทอาคาร',
        'จำนวนชั้น',
        'มิเตอร์ประธาน (Main Meter)',
        'ฝ่ายที่รับผิดชอบ',
        `ปริมาณใช้ไฟฟ้า (${periodLabel}) (kWh)`,
        `ยอดสะสมปี ${currentYear} (kWh)`,
        'เปลี่ยนแปลงเทียบช่วงเดียวกันปีก่อน (%)',
        'สถานะเป้าหมาย',
        'คุณภาพข้อมูล'
      ];

      const rows = [headers.map(sanitizeCsvValue).join(',')];

      buildings.forEach((b) => {
        const row = [
          b.b_code,
          b.name,
          b.short_name,
          b.category_th,
          b.floors,
          b.metering.main_meter_id || 'N/A',
          b.departments.join(', ') || '-',
          b.monthly_kwh !== null ? b.monthly_kwh.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : 'ไม่มีข้อมูล',
          b.annual_total !== null ? b.annual_total.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : 'ไม่มีข้อมูล',
          b.yoy_change_pct !== null ? b.yoy_change_pct.toFixed(2) + '%' : (b.mom_change_pct !== null ? b.mom_change_pct.toFixed(2) + '%' : 'ไม่สามารถคำนวณได้'),
          b.target_status === 'achieved' ? 'บรรลุเป้าหมาย' : (b.target_status === 'exceeded' ? 'เกินเป้าหมาย' : 'ไม่มีเป้าหมาย'),
          b.quality_status === 'normal' ? 'สมบูรณ์' : (b.quality_status === 'warning' ? 'มีข้อสังเกต' : 'ขาดหาย')
        ];
        rows.push(row.map(sanitizeCsvValue).join(','));
      });

      const csvContent = '\uFEFF' + rows.join('\r\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      const cleanLabel = periodLabel.replace(/[\s\–\/]/g, '_');
      link.setAttribute('download', `Sainoi_Energy_Report_${cleanLabel}_${dept}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  window.EnergyTwin = EnergyTwin;

})(typeof window !== 'undefined' ? window : (typeof global !== 'undefined' ? global : this));
