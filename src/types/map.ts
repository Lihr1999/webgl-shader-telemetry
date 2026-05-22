export interface MapMarker {
  id: string;
  name: string;
  lat: number;
  lng: number;
  type: 'point' | 'city' | 'landmark' | 'event';
  color?: string;
  description?: string;
  createdAt: number;
}

export interface MapViewState {
  zoom: number;
  center: { lat: number; lng: number };
  markers: MapMarker[];
  selectedMarkerId: string | null;
  isDragging: boolean;
  dragStart: { x: number; y: number };
  dragOffset: { dx: number; dy: number };
}

export interface GeoBounds {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
}

export const WORLD_BOUNDS: GeoBounds = {
  minLat: -60,
  maxLat: 75,
  minLng: -180,
  maxLng: 180,
};

export const DEFAULT_MARKERS: MapMarker[] = [
  {
    id: '1',
    name: '北京',
    lat: 39.9042,
    lng: 116.4074,
    type: 'city',
    color: '#ef4444',
    description: '中国首都',
    createdAt: Date.now(),
  },
  {
    id: '2',
    name: '上海',
    lat: 31.2304,
    lng: 121.4737,
    type: 'city',
    color: '#3b82f6',
    description: '中国最大城市',
    createdAt: Date.now(),
  },
  {
    id: '3',
    name: '东京',
    lat: 35.6762,
    lng: 139.6503,
    type: 'city',
    color: '#10b981',
    description: '日本首都',
    createdAt: Date.now(),
  },
  {
    id: '4',
    name: '纽约',
    lat: 40.7128,
    lng: -74.0060,
    type: 'city',
    color: '#f59e0b',
    description: '美国最大城市',
    createdAt: Date.now(),
  },
  {
    id: '5',
    name: '伦敦',
    lat: 51.5074,
    lng: -0.1278,
    type: 'city',
    color: '#8b5cf6',
    description: '英国首都',
    createdAt: Date.now(),
  },
  {
    id: '6',
    name: '悉尼',
    lat: -33.8688,
    lng: 151.2093,
    type: 'city',
    color: '#ec4899',
    description: '澳大利亚最大城市',
    createdAt: Date.now(),
  },
  {
    id: '7',
    name: '北极点',
    lat: 90,
    lng: 0,
    type: 'landmark',
    color: '#06b6d4',
    description: '地球最北端',
    createdAt: Date.now(),
  },
  {
    id: '8',
    name: '珠穆朗玛峰',
    lat: 27.9881,
    lng: 86.9250,
    type: 'landmark',
    color: '#14b8a6',
    description: '世界最高峰',
    createdAt: Date.now(),
  },
];
