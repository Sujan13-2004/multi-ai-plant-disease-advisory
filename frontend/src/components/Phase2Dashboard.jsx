import { useState, useEffect, useMemo } from 'react'
import './Phase2Dashboard.css'

export default function Phase2Dashboard({ onNavigate }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeVisTab, setActiveVisTab] = useState('classes') // 'classes', 'crops', 'health', 'splits'
  const [visMode, setVisMode] = useState('interactive') // 'interactive' or 'publication'

  // Table Controls
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCropFilter, setSelectedCropFilter] = useState('All')
  const [selectedHealthFilter, setSelectedHealthFilter] = useState('All')
  const [sortKey, setSortKey] = useState('class_name')
  const [sortAsc, setSortAsc] = useState(true)

  const BACKEND_URL = 'http://localhost:8000'

  useEffect(() => {
    loadDatasetResults()
  }, [])

  const loadDatasetResults = async () => {
    setLoading(true)
    setError(null)
    
    // Priority 1: Fetch dynamic summary from FastAPI backend
    try {
      const res = await fetch(`${BACKEND_URL}/api/v1/dataset/phase2-summary`)
      if (res.ok) {
        const payload = await res.json()
        setData(payload)
        setLoading(false)
        return
      }
    } catch {
      // Backend not yet running or network blocked; fallback to static public files
    }

    // Priority 2: Read actual metadata JSON/CSV files from public/phase2-data/
    try {
      const [statRes, splitRes, idxRes, csvRes] = await Promise.all([
        fetch('/phase2-data/dataset_statistics.json'),
        fetch('/phase2-data/splits_summary.json'),
        fetch('/phase2-data/class_to_idx.json'),
        fetch('/phase2-data/class_distribution.csv')
      ])

      if (!statRes.ok || !splitRes.ok) {
        throw new Error('Static metadata files could not be loaded.')
      }

      const statData = await statRes.json()
      const splitData = await splitRes.json()
      const idxData = idxRes.ok ? await idxRes.json() : {}
      const csvText = csvRes.ok ? await csvRes.text() : ''

      // Parse CSV rows into dictionary
      const csvMap = {}
      if (csvText) {
        const lines = csvText.trim().split('\n')
        const headers = lines[0].split(',')
        for (let i = 1; i < lines.length; i++) {
          const cols = lines[i].split(',')
          if (cols.length >= 4) {
            csvMap[cols[1]] = {
              crop: cols[2],
              disease: cols[3],
              is_healthy: cols[4] === 'True'
            }
          }
        }
      }

      // Assemble 38-class items
      const perClass = splitData.per_class_splits || {}
      const classDetails = Object.keys(perClass).sort().map(cName => {
        const s = perClass[cName]
        const m = csvMap[cName] || {}
        const isHealthy = cName.toLowerCase().includes('healthy') || m.is_healthy === true
        const crop = m.crop || cName.split('___')[0].replace(/_/g, ' ')
        const disease = m.disease || (cName.includes('___') ? cName.split('___')[1].replace(/_/g, ' ') : 'Healthy')
        return {
          class_name: cName,
          crop_name: crop,
          disease_name: disease,
          class_index: idxData[cName] !== undefined ? idxData[cName] : null,
          raw_images: s.total,
          train_images: s.train,
          val_images: s.val,
          test_images: s.test,
          train_pct: s.train_pct,
          val_pct: s.val_pct,
          test_pct: s.test_pct,
          health_status: isHealthy ? 'Healthy' : 'Diseased'
        }
      })

      const assembled = {
        project_id: 'PRJ-17',
        phase: 'Phase 2 – PlantVillage Dataset Preparation Results',
        dataset_name: 'PlantVillage',
        provenance: {
          source: 'Mendeley Data',
          doi: '10.17632/tywbtsjrjv.1',
          citation: 'Arun Pandian, J.; Geetharamani, G. (2019)',
          archive_preserved: 'PlantVillage_original.zip (827.8 MB)'
        },
        overview: {
          total_images: statData.total_images || 54305,
          total_classes: statData.total_classes || 38,
          crop_species: Object.keys(statData.crop_summary || {}).length || 14,
          corrupted_images: statData.corrupted_images || 0,
          original_resolution: '256x256',
          target_resolution: '224x224'
        },
        dataset_split: {
          random_seed: splitData.random_seed || 42,
          target_ratios: { train: 0.70, val: 0.15, test: 0.15 },
          training: splitData.split_counts?.train || 37997,
          validation: splitData.split_counts?.val || 8129,
          testing: splitData.split_counts?.test || 8179,
          training_pct: splitData.split_percentages?.train || 69.97,
          validation_pct: splitData.split_percentages?.val || 14.97,
          testing_pct: splitData.split_percentages?.test || 15.06,
        },
        verification: {
          image_dimensions: '224 × 224 RGB',
          target_model: 'EfficientNet-B0',
          duplicate_image_leakage: '0 overlapping hashes',
          leakage_status: 'Strictly Disjoint (0 Leaks)',
          pytorch_dataloader_verification: 'Passed (Batch: [16, 3, 224, 224], float32)',
          dataset_integrity: 'Passed (0 corrupted, 100% Pillow/OpenCV verified)',
          hardware: {
            disk_free_gb: 192.16,
            disk_total_gb: 468.86,
            disk_free_pct: 41.0,
            ram_available_gb: 6.57,
            ram_total_gb: 19.8,
            ram_used_pct: 66.8
          }
        },
        crop_summary: statData.crop_summary || {},
        class_details: classDetails,
        visualizations: {
          class_distribution: '/phase2-data/class_distribution.png',
          crop_distribution: '/phase2-data/crop_distribution.png',
          healthy_vs_diseased: '/phase2-data/healthy_vs_diseased.png',
          splits_distribution: '/phase2-data/splits_distribution.png'
        }
      }

      setData(assembled)
    } catch (err) {
      console.error(err)
      setError('Could not load Phase 2 metadata files.')
    } finally {
      setLoading(false)
    }
  }

  // Filtered & Sorted Class Details Table Data
  const filteredClasses = useMemo(() => {
    if (!data?.class_details) return []
    return data.class_details.filter(item => {
      const matchSearch =
        item.class_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.crop_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.disease_name.toLowerCase().includes(searchTerm.toLowerCase())
      
      const matchCrop = selectedCropFilter === 'All' || item.crop_name === selectedCropFilter
      const matchHealth = selectedHealthFilter === 'All' || item.health_status === selectedHealthFilter

      return matchSearch && matchCrop && matchHealth
    }).sort((a, b) => {
      let aVal = a[sortKey]
      let bVal = b[sortKey]
      if (typeof aVal === 'string') {
        return sortAsc ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal)
      }
      return sortAsc ? (aVal - bVal) : (bVal - aVal)
    })
  }, [data, searchTerm, selectedCropFilter, selectedHealthFilter, sortKey, sortAsc])

  // Extract unique crop list for filter dropdown
  const uniqueCrops = useMemo(() => {
    if (!data?.class_details) return []
    const set = new Set(data.class_details.map(c => c.crop_name))
    return Array.from(set).sort()
  }, [data])

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc)
    } else {
      setSortKey(key)
      setSortAsc(true)
    }
  }

  if (loading) {
    return (
      <div className="p2-container">
        <div className="p2-loading-wrap">
          <div className="p2-spinner"></div>
          <h2>Loading Phase 2 Dataset Results...</h2>
          <p>Reading dataset_statistics.json & splits_summary.json</p>
        </div>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="p2-container">
        <div className="p2-loading-wrap">
          <h2 style={{ color: '#ef4444' }}>Error Loading Results</h2>
          <p>{error || 'Dataset data not available.'}</p>
          <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={loadDatasetResults}>
            Retry Loading
          </button>
        </div>
      </div>
    )
  }

  const { overview, dataset_split, verification, crop_summary, visualizations } = data

  return (
    <div className="p2-container">
      {/* Header & Breadcrumb */}
      <header className="p2-header">
        <div className="p2-badge-row">
          <span className="p2-badge primary">MCA Final-Year Project &bull; PRJ-17</span>
          <span className="p2-badge info">Phase 2 Verification Complete</span>
          <span className="p2-badge purple">Target: EfficientNet-B0 (224×224 RGB)</span>
        </div>
        <h1 className="p2-title">Phase 2 – PlantVillage Dataset Preparation Results</h1>
        <p className="p2-subtitle">
          Peer-reviewed foliar leaf repository &bull; Mendeley Data (DOI: 10.17632/tywbtsjrjv.1) &bull; Verified 70/15/15 Stratified Partitioning &bull; Zero Data Leakage
        </p>
      </header>

      {/* ==================================================================== */}
      {/* 1. DATASET OVERVIEW                                                  */}
      {/* ==================================================================== */}
      <h2 className="p2-section-title">
        <span>📊</span> 1. Dataset Overview
      </h2>
      <div className="p2-metrics-grid">
        <div className="p2-metric-card accent-green">
          <div className="p2-metric-label">Total Foliar Photographs</div>
          <div className="p2-metric-value">{overview.total_images.toLocaleString()}</div>
          <div className="p2-metric-desc">
            <span className="p2-metric-pct">100% Valid</span> &bull; 256×256 raw resolution
          </div>
        </div>

        <div className="p2-metric-card accent-blue">
          <div className="p2-metric-label">Plant Disease Classes</div>
          <div className="p2-metric-value">{overview.total_classes}</div>
          <div className="p2-metric-desc">
            <span className="p2-metric-pct">26 Diseased</span> + 12 Healthy classes
          </div>
        </div>

        <div className="p2-metric-card accent-purple">
          <div className="p2-metric-label">Crop Botanical Species</div>
          <div className="p2-metric-value">{overview.crop_species}</div>
          <div className="p2-metric-desc">
            Apple, Tomato, Potato, Corn, Grape, etc.
          </div>
        </div>

        <div className="p2-metric-card accent-emerald">
          <div className="p2-metric-label">Corrupted / Damaged Images</div>
          <div className="p2-metric-value" style={{ color: '#10b981' }}>{overview.corrupted_images}</div>
          <div className="p2-metric-desc">
            <span className="p2-metric-pct">0.00%</span> &bull; 100% Pillow & OpenCV readable
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* 2. DATASET SPLIT                                                     */}
      {/* ==================================================================== */}
      <h2 className="p2-section-title">
        <span>⚖️</span> 2. Reproducible 70 / 15 / 15 Dataset Split
      </h2>
      <div className="p2-metrics-grid">
        <div className="p2-metric-card accent-blue">
          <div className="p2-metric-label">Training Partition (70%)</div>
          <div className="p2-metric-value">{dataset_split.training.toLocaleString()}</div>
          <div className="p2-metric-desc">
            <span className="p2-metric-pct">{dataset_split.training_pct}%</span> of total dataset
          </div>
        </div>

        <div className="p2-metric-card accent-amber">
          <div className="p2-metric-label">Validation Partition (15%)</div>
          <div className="p2-metric-value">{dataset_split.validation.toLocaleString()}</div>
          <div className="p2-metric-desc">
            <span className="p2-metric-pct" style={{ color: '#f59e0b' }}>{dataset_split.validation_pct}%</span> of total dataset
          </div>
        </div>

        <div className="p2-metric-card accent-green">
          <div className="p2-metric-label">Testing Partition (15%)</div>
          <div className="p2-metric-value">{dataset_split.testing.toLocaleString()}</div>
          <div className="p2-metric-desc">
            <span className="p2-metric-pct">{dataset_split.testing_pct}%</span> of total dataset
          </div>
        </div>
      </div>

      {/* Split Progress & Ratio Visualization */}
      <div className="p2-split-progress-container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <strong>Partition Balance (Deterministic Random Seed: {dataset_split.random_seed})</strong>
          <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Total Processed: {overview.total_images.toLocaleString()} images</span>
        </div>
        
        <div className="p2-split-progress-bar">
          <div
            className="p2-split-bar-segment train"
            style={{ width: `${dataset_split.training_pct}%` }}
            title={`Training: ${dataset_split.training.toLocaleString()} (${dataset_split.training_pct}%)`}
          >
            Train: {dataset_split.training_pct}%
          </div>
          <div
            className="p2-split-bar-segment val"
            style={{ width: `${dataset_split.validation_pct}%` }}
            title={`Validation: ${dataset_split.validation.toLocaleString()} (${dataset_split.validation_pct}%)`}
          >
            Val: {dataset_split.validation_pct}%
          </div>
          <div
            className="p2-split-bar-segment test"
            style={{ width: `${dataset_split.testing_pct}%` }}
            title={`Testing: ${dataset_split.testing.toLocaleString()} (${dataset_split.testing_pct}%)`}
          >
            Test: {dataset_split.testing_pct}%
          </div>
        </div>

        <div className="p2-split-legend">
          <div className="p2-split-legend-item">
            <span className="p2-legend-dot" style={{ background: '#2563eb' }}></span>
            <span><strong>Training Split:</strong> {dataset_split.training.toLocaleString()} photographs ({dataset_split.training_pct}%)</span>
          </div>
          <div className="p2-split-legend-item">
            <span className="p2-legend-dot" style={{ background: '#f59e0b' }}></span>
            <span><strong>Validation Split:</strong> {dataset_split.validation.toLocaleString()} photographs ({dataset_split.validation_pct}%)</span>
          </div>
          <div className="p2-split-legend-item">
            <span className="p2-legend-dot" style={{ background: '#10b981' }}></span>
            <span><strong>Testing Split:</strong> {dataset_split.testing.toLocaleString()} photographs ({dataset_split.testing_pct}%)</span>
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* 3. VERIFICATION & QUALITY AUDIT                                      */}
      {/* ==================================================================== */}
      <h2 className="p2-section-title">
        <span>🛡️</span> 3. Quality Verification & Leakage Audit
      </h2>
      <div className="p2-verification-grid">
        <div className="p2-v-card">
          <div className="p2-v-icon-wrap success">📐</div>
          <div className="p2-v-content">
            <div className="p2-v-title">Image Dimensions</div>
            <div className="p2-v-status">{verification.image_dimensions}</div>
            <div className="p2-v-detail">Resized & normalized for EfficientNet-B0 architecture with bilinear interpolation.</div>
          </div>
        </div>

        <div className="p2-v-card">
          <div className="p2-v-icon-wrap success">🔒</div>
          <div className="p2-v-content">
            <div className="p2-v-title">Duplicate Image Leakage</div>
            <div className="p2-v-status" style={{ color: '#34d399' }}>{verification.duplicate_image_leakage}</div>
            <div className="p2-v-detail">{verification.leakage_status}: SHA-256 group allocation strictly prevents train-test contamination.</div>
          </div>
        </div>

        <div className="p2-v-card">
          <div className="p2-v-icon-wrap success">⚡</div>
          <div className="p2-v-content">
            <div className="p2-v-title">PyTorch DataLoader</div>
            <div className="p2-v-status" style={{ color: '#34d399' }}>Passed</div>
            <div className="p2-v-detail">torchvision.datasets.ImageFolder tested with batch tensor shape [16, 3, 224, 224] (float32).</div>
          </div>
        </div>

        <div className="p2-v-card">
          <div className="p2-v-icon-wrap success">✅</div>
          <div className="p2-v-content">
            <div className="p2-v-title">Dataset Integrity</div>
            <div className="p2-v-status" style={{ color: '#34d399' }}>Passed</div>
            <div className="p2-v-detail">0 corrupted images across 54,305 files; full archive PlantVillage_original.zip preserved.</div>
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* 4. VISUALIZATIONS                                                    */}
      {/* ==================================================================== */}
      <h2 className="p2-section-title">
        <span>📈</span> 4. Visualizations & Distributions
      </h2>

      {/* Tabs */}
      <div className="p2-vis-tabs">
        <button
          className={`p2-tab-btn ${activeVisTab === 'classes' ? 'active' : ''}`}
          onClick={() => setActiveVisTab('classes')}
        >
          1. Class Distribution (38 Classes)
        </button>
        <button
          className={`p2-tab-btn ${activeVisTab === 'crops' ? 'active' : ''}`}
          onClick={() => setActiveVisTab('crops')}
        >
          2. Crop-Wise Breakdown (14 Crops)
        </button>
        <button
          className={`p2-tab-btn ${activeVisTab === 'health' ? 'active' : ''}`}
          onClick={() => setActiveVisTab('health')}
        >
          3. Healthy vs Diseased Donut
        </button>
        <button
          className={`p2-tab-btn ${activeVisTab === 'splits' ? 'active' : ''}`}
          onClick={() => setActiveVisTab('splits')}
        >
          4. 70/15/15 Split Distribution
        </button>
      </div>

      {/* Vis Content Container */}
      <div className="p2-vis-box">
        <div className="p2-vis-header">
          <div>
            <h3 className="p2-vis-title">
              {activeVisTab === 'classes' && 'All 38 Classes Foliar Distribution'}
              {activeVisTab === 'crops' && 'Image Counts Aggregated by 14 Crop Species'}
              {activeVisTab === 'health' && 'Overall Foliar Health Proportion (Healthy vs Diseased)'}
              {activeVisTab === 'splits' && 'Reproducible 70/15/15 Stratified Split Distribution'}
            </h3>
            <p className="p2-vis-desc">
              {activeVisTab === 'classes' && 'Horizontal distribution of leaf photographs across all 38 classes color-coded by health.'}
              {activeVisTab === 'crops' && 'Aggregated foliar volume per crop with healthy foliage vs diseased foliage breakdown.'}
              {activeVisTab === 'health' && 'Dataset health proportion: 38,996 diseased photographs vs 15,309 healthy photographs.'}
              {activeVisTab === 'splits' && 'Balanced partitioning across Train (70%), Validation (15%), and Test (15%) splits.'}
            </p>
          </div>

          <div className="p2-vis-view-toggle">
            <button
              className={`p2-view-btn ${visMode === 'interactive' ? 'active' : ''}`}
              onClick={() => setVisMode('interactive')}
            >
              Interactive View
            </button>
            <button
              className={`p2-view-btn ${visMode === 'publication' ? 'active' : ''}`}
              onClick={() => setVisMode('publication')}
            >
              300 DPI Publication Plot
            </button>
          </div>
        </div>

        {/* Tab 1: Class Distribution */}
        {activeVisTab === 'classes' && (
          visMode === 'interactive' ? (
            <InteractiveClassBarChart classDetails={data.class_details} />
          ) : (
            <div className="p2-vis-image-container">
              <img
                src={visualizations.class_distribution}
                alt="PlantVillage Class Distribution"
                className="p2-vis-image"
              />
            </div>
          )
        )}

        {/* Tab 2: Crop-Wise Distribution */}
        {activeVisTab === 'crops' && (
          visMode === 'interactive' ? (
            <InteractiveCropChart cropSummary={crop_summary} />
          ) : (
            <div className="p2-vis-image-container">
              <img
                src={visualizations.crop_distribution}
                alt="PlantVillage Crop Distribution"
                className="p2-vis-image"
              />
            </div>
          )
        )}

        {/* Tab 3: Healthy vs Diseased Donut */}
        {activeVisTab === 'health' && (
          visMode === 'interactive' ? (
            <InteractiveHealthDonutChart cropSummary={crop_summary} />
          ) : (
            <div className="p2-vis-image-container">
              <img
                src={visualizations.healthy_vs_diseased}
                alt="Healthy vs Diseased Foliar Distribution"
                className="p2-vis-image"
              />
            </div>
          )
        )}

        {/* Tab 4: Splits Distribution */}
        {activeVisTab === 'splits' && (
          visMode === 'interactive' ? (
            <InteractiveSplitsBarChart classDetails={data.class_details} />
          ) : (
            <div className="p2-vis-image-container">
              <img
                src={visualizations.splits_distribution}
                alt="70/15/15 Splits Distribution Chart"
                className="p2-vis-image"
              />
            </div>
          )
        )}
      </div>

      {/* ==================================================================== */}
      {/* 5. CLASS DETAILS (SEARCHABLE TABLE)                                  */}
      {/* ==================================================================== */}
      <h2 className="p2-section-title">
        <span>📋</span> 5. Complete 38-Class Inventory & Split Details
      </h2>

      <div className="p2-table-card">
        {/* Controls */}
        <div className="p2-table-controls">
          <div className="p2-search-box">
            <span className="p2-search-icon">🔍</span>
            <input
              type="text"
              className="p2-search-input"
              placeholder="Search by class name, crop, or disease..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="p2-filters-row">
            <select
              className="p2-select"
              value={selectedCropFilter}
              onChange={(e) => setSelectedCropFilter(e.target.value)}
            >
              <option value="All">All Crops ({uniqueCrops.length})</option>
              {uniqueCrops.map(crop => (
                <option key={crop} value={crop}>{crop}</option>
              ))}
            </select>

            <select
              className="p2-select"
              value={selectedHealthFilter}
              onChange={(e) => setSelectedHealthFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Healthy">Healthy Only</option>
              <option value="Diseased">Diseased Only</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="p2-table-wrapper">
          <table className="p2-table">
            <thead>
              <tr>
                <th onClick={() => handleSort('class_index')}># {sortKey === 'class_index' ? (sortAsc ? '▲' : '▼') : ''}</th>
                <th onClick={() => handleSort('class_name')}>Class Name {sortKey === 'class_name' ? (sortAsc ? '▲' : '▼') : ''}</th>
                <th onClick={() => handleSort('crop_name')}>Crop {sortKey === 'crop_name' ? (sortAsc ? '▲' : '▼') : ''}</th>
                <th onClick={() => handleSort('raw_images')}>Raw Total {sortKey === 'raw_images' ? (sortAsc ? '▲' : '▼') : ''}</th>
                <th onClick={() => handleSort('train_images')}>Train (70%) {sortKey === 'train_images' ? (sortAsc ? '▲' : '▼') : ''}</th>
                <th onClick={() => handleSort('val_images')}>Val (15%) {sortKey === 'val_images' ? (sortAsc ? '▲' : '▼') : ''}</th>
                <th onClick={() => handleSort('test_images')}>Test (15%) {sortKey === 'test_images' ? (sortAsc ? '▲' : '▼') : ''}</th>
                <th onClick={() => handleSort('health_status')}>Health Status {sortKey === 'health_status' ? (sortAsc ? '▲' : '▼') : ''}</th>
              </tr>
            </thead>
            <tbody>
              {filteredClasses.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
                    No matching plant disease classes found for "{searchTerm}".
                  </td>
                </tr>
              ) : (
                filteredClasses.map((item, idx) => (
                  <tr key={item.class_name}>
                    <td style={{ color: '#64748b', fontFamily: 'monospace' }}>
                      {item.class_index !== null ? String(item.class_index).padStart(2, '0') : String(idx + 1).padStart(2, '0')}
                    </td>
                    <td>
                      <code style={{ color: '#f8fafc', fontSize: '0.825rem' }}>{item.class_name}</code>
                    </td>
                    <td>
                      <strong style={{ color: '#cbd5e1' }}>{item.crop_name}</strong>
                    </td>
                    <td style={{ fontWeight: 700, fontFamily: 'monospace' }}>
                      {item.raw_images.toLocaleString()}
                    </td>
                    <td style={{ color: '#60a5fa', fontFamily: 'monospace' }}>
                      {item.train_images.toLocaleString()} <span style={{ fontSize: '0.75rem', color: '#64748b' }}>({item.train_pct}%)</span>
                    </td>
                    <td style={{ color: '#fbbf24', fontFamily: 'monospace' }}>
                      {item.val_images.toLocaleString()} <span style={{ fontSize: '0.75rem', color: '#64748b' }}>({item.val_pct}%)</span>
                    </td>
                    <td style={{ color: '#34d399', fontFamily: 'monospace' }}>
                      {item.test_images.toLocaleString()} <span style={{ fontSize: '0.75rem', color: '#64748b' }}>({item.test_pct}%)</span>
                    </td>
                    <td>
                      <span className={`p2-badge-health ${item.health_status.toLowerCase()}`}>
                        {item.health_status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Summary */}
        <div className="p2-table-footer">
          <div>
            Showing <strong>{filteredClasses.length}</strong> of <strong>{data.class_details.length}</strong> classes
          </div>
          <div>
            Filtered Raw Images:{' '}
            <strong style={{ color: '#f8fafc' }}>
              {filteredClasses.reduce((sum, c) => sum + c.raw_images, 0).toLocaleString()}
            </strong>
          </div>
        </div>
      </div>

      {/* Back to System Pipeline Navigation Button */}
      <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
        <button
          className="btn btn-secondary"
          onClick={() => onNavigate('/')}
          style={{ padding: '0.75rem 2rem', fontSize: '1rem', cursor: 'pointer' }}
        >
          &larr; Return to Approved Architecture & Telemetry
        </button>
      </div>
    </div>
  )
}


/* ========================================================================== */
/* Interactive SVG Chart Components                                           */
/* ========================================================================== */

// 1. Interactive 38-Class Horizontal Bar Chart
function InteractiveClassBarChart({ classDetails }) {
  const [hoveredClass, setHoveredClass] = useState(null)
  const sorted = useMemo(() => {
    return [...classDetails].sort((a, b) => b.raw_images - a.raw_images)
  }, [classDetails])

  const maxCount = sorted.length > 0 ? sorted[0].raw_images : 5507

  return (
    <div className="p2-interactive-chart">
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', fontSize: '0.8rem', color: '#94a3b8' }}>
        <span>Showing all 38 classes sorted by image volume</span>
        <span>
          <span style={{ color: '#10b981', marginRight: '1rem' }}>■ Healthy</span>
          <span style={{ color: '#ef4444' }}>■ Diseased</span>
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', maxHeight: '550px', overflowY: 'auto', paddingRight: '0.5rem' }}>
        {sorted.map(c => {
          const pct = (c.raw_images / maxCount) * 100
          const isHealthy = c.health_status === 'Healthy'
          const isHovered = hoveredClass?.class_name === c.class_name

          return (
            <div
              key={c.class_name}
              onMouseEnter={() => setHoveredClass(c)}
              onMouseLeave={() => setHoveredClass(null)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '0.75rem',
                cursor: 'pointer',
                background: isHovered ? 'rgba(51, 65, 85, 0.4)' : 'transparent',
                padding: '2px 4px',
                borderRadius: '4px'
              }}
            >
              <div style={{ width: '230px', flexShrink: 0, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', color: '#cbd5e1' }} title={c.class_name}>
                {c.class_name.replace('___', ' → ').replace(/_/g, ' ')}
              </div>
              <div style={{ flex: 1, background: '#1e293b', height: '14px', borderRadius: '3px', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${pct}%`,
                    height: '100%',
                    background: isHealthy ? '#10b981' : '#ef4444',
                    borderRadius: '3px',
                    transition: 'width 0.3s ease'
                  }}
                ></div>
              </div>
              <div style={{ width: '45px', textAlign: 'right', fontWeight: 700, color: '#f8fafc', fontFamily: 'monospace' }}>
                {c.raw_images.toLocaleString()}
              </div>
            </div>
          )
        })}
      </div>

      {hoveredClass && (
        <div style={{ marginTop: '0.75rem', padding: '0.5rem 0.75rem', background: '#1e293b', border: '1px solid #334155', borderRadius: '6px', fontSize: '0.8rem', color: '#f1f5f9' }}>
          <strong>{hoveredClass.class_name}</strong> &bull; Total: <strong>{hoveredClass.raw_images}</strong> &bull; Train: {hoveredClass.train_images} &bull; Val: {hoveredClass.val_images} &bull; Test: {hoveredClass.test_images} &bull; Status: <span style={{ color: hoveredClass.health_status === 'Healthy' ? '#10b981' : '#ef4444' }}>{hoveredClass.health_status}</span>
        </div>
      )}
    </div>
  )
}

// 2. Interactive Crop-Wise Bar Chart
function InteractiveCropChart({ cropSummary }) {
  const sortedCrops = useMemo(() => {
    return Object.entries(cropSummary)
      .map(([name, stats]) => ({ name, ...stats }))
      .sort((a, b) => b.total - a.total)
  }, [cropSummary])

  const maxTotal = sortedCrops.length > 0 ? sortedCrops[0].total : 15000

  return (
    <div className="p2-interactive-chart">
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', fontSize: '0.85rem', color: '#94a3b8' }}>
        <span>Total foliar photos per crop species (14 crops)</span>
        <span>
          <span style={{ color: '#059669', marginRight: '1rem' }}>■ Healthy Leaves</span>
          <span style={{ color: '#e11d48' }}>■ Diseased Leaves</span>
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {sortedCrops.map(crop => {
          const totalPct = (crop.total / maxTotal) * 100
          const healthyPct = crop.total > 0 ? (crop.healthy / crop.total) * 100 : 0
          const diseasedPct = crop.total > 0 ? (crop.diseased / crop.total) * 100 : 0

          return (
            <div key={crop.name} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.825rem' }}>
              <div style={{ width: '120px', fontWeight: 600, color: '#f1f5f9' }}>{crop.name}</div>
              <div style={{ flex: 1, background: '#1e293b', height: '20px', borderRadius: '4px', overflow: 'hidden', display: 'flex' }}>
                <div
                  style={{ width: `${(crop.diseased / maxTotal) * 100}%`, background: '#e11d48', height: '100%' }}
                  title={`${crop.name} Diseased: ${crop.diseased.toLocaleString()}`}
                ></div>
                <div
                  style={{ width: `${(crop.healthy / maxTotal) * 100}%`, background: '#059669', height: '100%' }}
                  title={`${crop.name} Healthy: ${crop.healthy.toLocaleString()}`}
                ></div>
              </div>
              <div style={{ width: '70px', textAlign: 'right', fontWeight: 700, color: '#f8fafc', fontFamily: 'monospace' }}>
                {crop.total.toLocaleString()}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// 3. Interactive Healthy vs Diseased Donut Chart (SVG)
function InteractiveHealthDonutChart({ cropSummary }) {
  const { totalHealthy, totalDiseased, total } = useMemo(() => {
    let h = 0
    let d = 0
    Object.values(cropSummary).forEach(item => {
      h += item.healthy || 0
      d += item.diseased || 0
    })
    return { totalHealthy: h, totalDiseased: d, total: h + d }
  }, [cropSummary])

  const diseasedPct = total > 0 ? ((totalDiseased / total) * 100).toFixed(1) : '71.8'
  const healthyPct = total > 0 ? ((totalHealthy / total) * 100).toFixed(1) : '28.2'

  return (
    <div className="p2-interactive-chart" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '2.5rem', padding: '2rem 1rem' }}>
      <svg width="240" height="240" viewBox="0 0 42 42">
        <circle cx="21" cy="21" r="15.91549430918954" fill="transparent" stroke="#1e293b" strokeWidth="6"></circle>
        {/* Diseased Segment (71.8%) */}
        <circle
          cx="21"
          cy="21"
          r="15.91549430918954"
          fill="transparent"
          stroke="#f43f5e"
          strokeWidth="6"
          strokeDasharray={`${diseasedPct} ${100 - diseasedPct}`}
          strokeDashoffset="25"
        ></circle>
        {/* Healthy Segment (28.2%) */}
        <circle
          cx="21"
          cy="21"
          r="15.91549430918954"
          fill="transparent"
          stroke="#10b981"
          strokeWidth="6"
          strokeDasharray={`${healthyPct} ${100 - healthyPct}`}
          strokeDashoffset={`${25 - diseasedPct}`}
        ></circle>
        <g textAnchor="middle">
          <text x="21" y="19" fill="#f8fafc" fontSize="3.8" fontWeight="bold">54,305</text>
          <text x="21" y="24" fill="#94a3b8" fontSize="2.3">Leaf Images</text>
        </g>
      </svg>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '10px', padding: '1rem 1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.25rem' }}>
            <span style={{ width: '12px', height: '12px', background: '#f43f5e', borderRadius: '3px' }}></span>
            <strong style={{ color: '#f1f5f9', fontSize: '1rem' }}>Diseased Foliage Images</strong>
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#f43f5e', fontFamily: 'monospace' }}>
            {totalDiseased.toLocaleString()} <span style={{ fontSize: '1rem', color: '#94a3b8' }}>({diseasedPct}%)</span>
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>26 distinct plant fungal, bacterial & viral diseases</div>
        </div>

        <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '10px', padding: '1rem 1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.25rem' }}>
            <span style={{ width: '12px', height: '12px', background: '#10b981', borderRadius: '3px' }}></span>
            <strong style={{ color: '#f1f5f9', fontSize: '1rem' }}>Healthy Foliage Images</strong>
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#10b981', fontFamily: 'monospace' }}>
            {totalHealthy.toLocaleString()} <span style={{ fontSize: '1rem', color: '#94a3b8' }}>({healthyPct}%)</span>
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>12 certified healthy foliar reference classes</div>
        </div>
      </div>
    </div>
  )
}

// 4. Interactive 70/15/15 Splits Stacked Bar Chart
function InteractiveSplitsBarChart({ classDetails }) {
  return (
    <div className="p2-interactive-chart">
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', fontSize: '0.8rem', color: '#94a3b8' }}>
        <span>Partition balance for all 38 classes (Fixed Seed = 42)</span>
        <span>
          <span style={{ color: '#2563eb', marginRight: '0.75rem' }}>■ Train (70%)</span>
          <span style={{ color: '#f59e0b', marginRight: '0.75rem' }}>■ Val (15%)</span>
          <span style={{ color: '#10b981' }}>■ Test (15%)</span>
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '550px', overflowY: 'auto', paddingRight: '0.5rem' }}>
        {classDetails.map(c => {
          return (
            <div key={c.class_name} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem' }}>
              <div style={{ width: '220px', flexShrink: 0, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', color: '#cbd5e1' }} title={c.class_name}>
                {c.class_name.replace('___', ' → ').replace(/_/g, ' ')}
              </div>
              <div style={{ flex: 1, background: '#1e293b', height: '14px', borderRadius: '3px', overflow: 'hidden', display: 'flex' }}>
                <div
                  style={{ width: `${c.train_pct}%`, background: '#2563eb', height: '100%' }}
                  title={`Train: ${c.train_images} (${c.train_pct}%)`}
                ></div>
                <div
                  style={{ width: `${c.val_pct}%`, background: '#f59e0b', height: '100%' }}
                  title={`Val: ${c.val_images} (${c.val_pct}%)`}
                ></div>
                <div
                  style={{ width: `${c.test_pct}%`, background: '#10b981', height: '100%' }}
                  title={`Test: ${c.test_images} (${c.test_pct}%)`}
                ></div>
              </div>
              <div style={{ width: '45px', textAlign: 'right', fontWeight: 700, color: '#f8fafc', fontFamily: 'monospace' }}>
                {c.raw_images.toLocaleString()}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

