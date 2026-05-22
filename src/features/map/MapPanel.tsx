import { useState, useRef, useCallback, useEffect } from 'react';
import { MapPin, ZoomIn, ZoomOut, Crosshair, Plus, X, Search } from 'lucide-react';
import type { MapMarker } from '@/types/map';
import { DEFAULT_MARKERS, WORLD_BOUNDS } from '@/types/map';

function latLngToXY(lat: number, lng: number, width: number, height: number) {
  const x = ((lng - WORLD_BOUNDS.minLng) / (WORLD_BOUNDS.maxLng - WORLD_BOUNDS.minLng)) * width;
  const y = ((WORLD_BOUNDS.maxLat - lat) / (WORLD_BOUNDS.maxLat - WORLD_BOUNDS.minLat)) * height;
  return { x, y };
}

function xyToLatLng(x: number, y: number, width: number, height: number) {
  const lng = (x / width) * (WORLD_BOUNDS.maxLng - WORLD_BOUNDS.minLng) + WORLD_BOUNDS.minLng;
  const lat = WORLD_BOUNDS.maxLat - (y / height) * (WORLD_BOUNDS.maxLat - WORLD_BOUNDS.minLat);
  return { lat, lng };
}

export default function MapPanel() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [markers, setMarkers] = useState<MapMarker[]>(DEFAULT_MARKERS);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [selectedMarker, setSelectedMarker] = useState<MapMarker | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddMarker, setShowAddMarker] = useState(false);
  const [newMarker, setNewMarker] = useState({ name: '', lat: 0, lng: 0 });

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setZoom((z) => Math.max(0.5, Math.min(5, z + delta)));
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.marker')) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
    setDragOffset({ x: offset.x, y: offset.y });
  }, [offset]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    setOffset({ x: dragOffset.x + dx, y: dragOffset.y + dy });
  }, [isDragging, dragStart, dragOffset]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  const handleZoomIn = () => setZoom((z) => Math.min(5, z + 0.2));
  const handleZoomOut = () => setZoom((z) => Math.max(0.5, z - 0.2));
  const handleReset = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  const handleLocate = useCallback(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setNewMarker({
            name: '我的位置',
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          });
          setShowAddMarker(true);
        },
        () => {
          alert('无法获取位置');
        },
      );
    }
  }, []);

  const handleMapClick = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const { lat, lng } = xyToLatLng(x, y, rect.width, rect.height);
    setNewMarker({ name: '新标记', lat, lng });
    setShowAddMarker(true);
  }, []);

  const handleAddMarker = () => {
    const marker: MapMarker = {
      id: `marker-${Date.now()}`,
      name: newMarker.name || '未命名',
      lat: newMarker.lat,
      lng: newMarker.lng,
      type: 'point',
      color: `#${Math.floor(Math.random() * 16777215).toString(16)}`,
      createdAt: Date.now(),
    };
    setMarkers((m) => [...m, marker]);
    setShowAddMarker(false);
    setNewMarker({ name: '', lat: 0, lng: 0 });
  };

  const handleDeleteMarker = (id: string) => {
    setMarkers((m) => m.filter((marker) => marker.id !== id));
    if (selectedMarker?.id === id) setSelectedMarker(null);
  };

  const filteredMarkers = searchQuery
    ? markers.filter((m) =>
        m.name.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : markers;

  const width = 800;
  const height = 450;

  return (
    <div className="flex-1 flex flex-col gap-4 p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              placeholder="搜索标记点..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="form-input pl-10 w-64"
            />
          </div>
          <button
            className="btn btn-primary flex items-center gap-2"
            onClick={handleLocate}
          >
            <Crosshair size={16} />
            定位
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn btn-sm" onClick={handleZoomOut}>
            <ZoomOut size={14} />
          </button>
          <span className="chip mono">{zoom.toFixed(1)}x</span>
          <button className="btn btn-sm" onClick={handleZoomIn}>
            <ZoomIn size={14} />
          </button>
          <button className="btn btn-sm" onClick={handleReset}>
            重置
          </button>
        </div>
      </div>

      <div className="flex-1 relative rounded-xl overflow-hidden bg-[var(--bg-panel)] border border-[var(--border-subtle)] shadow-lg">
        <div
          ref={containerRef}
          className="w-full h-full relative"
          onWheel={handleWheel}
          onMouseDown={handleMouseDown}
          style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
        >
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-full"
            onClick={handleMapClick}
          >
            <defs>
              <pattern
                id="grid"
                width="40"
                height="40"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 40 0 L 0 0 0 40"
                  fill="none"
                  stroke="var(--border-subtle)"
                  strokeWidth="0.5"
                  opacity="0.3"
                />
              </pattern>
              <radialGradient id="oceanGradient" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#0f172a" />
                <stop offset="100%" stopColor="#0a0f1a" />
              </radialGradient>
            </defs>

            <rect width={width} height={height} fill="url(#oceanGradient)" />
            <rect width={width} height={height} fill="url(#grid)" />

            <g
              style={{
                transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
                transformOrigin: 'center center',
              }}
            >
              <path
                fill="#1e3a5f"
                stroke="#2d4a6f"
                strokeWidth="0.5"
                d="M186,142 Q195,138 205,140 L215,145 Q225,150 220,155 L210,165 Q200,170 195,165 L185,155 Q180,150 185,145 Z M230,135 L250,130 L260,140 L255,155 L240,160 L225,150 Z M270,140 L290,135 L300,145 L295,160 L275,165 L265,150 Z"
                opacity="0.8"
              />
              <path
                fill="#1e3a5f"
                stroke="#2d4a6f"
                strokeWidth="0.5"
                d="M450,120 Q470,115 490,120 L510,130 Q530,140 520,155 L500,170 Q480,180 460,165 L440,150 Q430,140 440,125 Z"
                opacity="0.8"
              />
              <path
                fill="#1e3a5f"
                stroke="#2d4a6f"
                strokeWidth="0.5"
                d="M600,150 L650,145 L680,160 L670,185 L640,200 L600,185 L580,165 Z"
                opacity="0.8"
              />
              <path
                fill="#1e3a5f"
                stroke="#2d4a6f"
                strokeWidth="0.5"
                d="M100,200 Q130,195 160,200 L190,210 Q220,220 200,240 L170,260 Q140,270 110,250 L80,230 Q70,220 90,205 Z"
                opacity="0.8"
              />
              <path
                fill="#1e3a5f"
                stroke="#2d4a6f"
                strokeWidth="0.5"
                d="M350,180 L380,175 L400,185 L410,200 L390,215 L360,220 L340,205 L330,190 Z"
                opacity="0.8"
              />
              <path
                fill="#1e3a5f"
                stroke="#2d4a6f"
                strokeWidth="0.5"
                d="M550,200 L590,195 L620,205 L630,220 L610,235 L580,240 L560,225 L550,210 Z"
                opacity="0.8"
              />
              <path
                fill="#1e3a5f"
                stroke="#2d4a6f"
                strokeWidth="0.5"
                d="M700,180 L730,175 L750,185 L760,200 L740,215 L710,220 L690,205 L680,190 Z"
                opacity="0.8"
              />
              <path
                fill="#1e3a5f"
                stroke="#2d4a6f"
                strokeWidth="0.5"
                d="M150,280 Q180,275 210,280 L240,290 Q270,300 250,320 L220,340 Q190,350 160,330 L130,310 Q120,300 140,285 Z"
                opacity="0.8"
              />
              <path
                fill="#1e3a5f"
                stroke="#2d4a6f"
                strokeWidth="0.5"
                d="M400,260 L440,255 L470,265 L480,280 L460,295 L430,300 L410,285 L400,270 Z"
                opacity="0.8"
              />
              <path
                fill="#1e3a5f"
                stroke="#2d4a6f"
                strokeWidth="0.5"
                d="M600,280 L640,275 L670,285 L680,300 L660,315 L630,320 L610,305 L600,290 Z"
                opacity="0.8"
              />
              <path
                fill="#1e3a5f"
                stroke="#2d4a6f"
                strokeWidth="0.5"
                d="M200,350 Q230,345 260,350 L290,360 Q320,370 300,390 L270,410 Q240,420 210,400 L180,380 Q170,370 190,355 Z"
                opacity="0.8"
              />
              <path
                fill="#1e3a5f"
                stroke="#2d4a6f"
                strokeWidth="0.5"
                d="M500,340 L540,335 L570,345 L580,360 L560,375 L530,380 L510,365 L500,350 Z"
                opacity="0.8"
              />

              {filteredMarkers.map((marker) => {
                const { x, y } = latLngToXY(marker.lat, marker.lng, width, height);
                const isSelected = selectedMarker?.id === marker.id;
                return (
                  <g
                    key={marker.id}
                    className="marker cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedMarker(isSelected ? null : marker);
                    }}
                  >
                    <circle
                      cx={x}
                      cy={y}
                      r={isSelected ? 12 : 8}
                      fill={marker.color || '#06b6d4'}
                      opacity={isSelected ? 1 : 0.8}
                      className="transition-all duration-200"
                      style={{
                        filter: isSelected ? 'drop-shadow(0 0 8px currentColor)' : 'none',
                      }}
                    />
                    <circle
                      cx={x}
                      cy={y}
                      r={isSelected ? 6 : 4}
                      fill="white"
                    />
                    {isSelected && (
                      <g className="animate-fade-in">
                        <rect
                          x={x - 80}
                          y={y - 50}
                          width={160}
                          height={45}
                          rx={8}
                          fill="var(--bg-panel)"
                          stroke="var(--border-subtle)"
                          strokeWidth="1"
                        />
                        <text
                          x={x}
                          y={y - 32}
                          textAnchor="middle"
                          fill="var(--text-primary)"
                          fontSize="12"
                          fontWeight="600"
                        >
                          {marker.name}
                        </text>
                        <text
                          x={x}
                          y={y - 18}
                          textAnchor="middle"
                          fill="var(--text-secondary)"
                          fontSize="10"
                          className="mono"
                        >
                          {marker.lat.toFixed(4)}, {marker.lng.toFixed(4)}
                        </text>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteMarker(marker.id);
                          }}
                          className="absolute"
                          style={{ left: x + 70, top: y - 45 }}
                        >
                          <X size={14} fill="var(--danger)" />
                        </button>
                      </g>
                    )}
                  </g>
                );
              })}
            </g>
          </svg>

          <div className="absolute bottom-4 left-4 glass rounded-lg px-4 py-2">
            <div className="text-xs text-[var(--text-muted)]">
              点击地图添加标记 | 滚轮缩放 | 拖拽平移
            </div>
          </div>
        </div>

        {showAddMarker && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
            <div className="card w-96 animate-slide-in">
              <div className="card-header flex items-center justify-between">
                <span>添加标记点</span>
                <button onClick={() => setShowAddMarker(false)}>
                  <X size={14} className="text-[var(--text-muted)]" />
                </button>
              </div>
              <div className="card-body flex flex-col gap-4">
                <div>
                  <label className="form-label">名称</label>
                  <input
                    type="text"
                    className="form-input"
                    value={newMarker.name}
                    onChange={(e) =>
                      setNewMarker((m) => ({ ...m, name: e.target.value }))
                    }
                    placeholder="输入标记名称"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">纬度</label>
                    <input
                      type="number"
                      step="0.0001"
                      className="form-input"
                      value={newMarker.lat}
                      onChange={(e) =>
                        setNewMarker((m) => ({ ...m, lat: Number(e.target.value) }))
                      }
                    />
                  </div>
                  <div>
                    <label className="form-label">经度</label>
                    <input
                      type="number"
                      step="0.0001"
                      className="form-input"
                      value={newMarker.lng}
                      onChange={(e) =>
                        setNewMarker((m) => ({ ...m, lng: Number(e.target.value) }))
                      }
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    className="btn flex-1"
                    onClick={() => setShowAddMarker(false)}
                  >
                    取消
                  </button>
                  <button className="btn btn-primary flex-1 flex items-center gap-2" onClick={handleAddMarker}>
                    <Plus size={14} />
                    添加
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-4">
        <div className="flex-1 panel">
          <div className="panel-header">标记点列表 ({markers.length})</div>
          <div className="flex flex-wrap gap-2">
            {markers.map((marker) => (
              <button
                key={marker.id}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all ${
                  selectedMarker?.id === marker.id
                    ? 'bg-[var(--accent-soft)] border border-[var(--accent)]'
                    : 'bg-[var(--bg-elevated)] border border-transparent hover:border-[var(--border-subtle)]'
                }`}
                onClick={() => setSelectedMarker(selectedMarker?.id === marker.id ? null : marker)}
              >
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: marker.color || '#06b6d4' }}
                />
                <span className="truncate max-w-[150px]">{marker.name}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteMarker(marker.id);
                  }}
                  className="opacity-0 hover:opacity-100 transition-opacity"
                >
                  <X size={12} className="text-[var(--danger)]" />
                </button>
              </button>
            ))}
          </div>
        </div>
        <div className="w-72 panel">
          <div className="panel-header">图例</div>
          <div className="space-y-2">
            {[
              { type: 'city', label: '城市', color: '#ef4444' },
              { type: 'landmark', label: '地标', color: '#06b6d4' },
              { type: 'point', label: '普通点', color: '#8b5cf6' },
            ].map((item) => (
              <div key={item.type} className="flex items-center gap-2">
                <MapPin size={14} style={{ color: item.color }} />
                <span className="text-xs text-[var(--text-secondary)]">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
