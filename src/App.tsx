import React, { useEffect, useRef, useState, cloneElement, type ReactNode } from 'react';
import { 
  Navigation, 
  Search, 
  User, 
  Settings, 
  MapPin, 
  ArrowUpRight, 
  ArrowRight, 
  Clock, 
  ShieldCheck,
  Trophy,
  History,
  Menu,
  ChevronRight,
  MoreVertical,
  Volume2,
  Mic
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  RadialBarChart, 
  RadialBar, 
  ResponsiveContainer, 
  Cell 
} from 'recharts';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Colors from Sophisticated Dark theme
const THEME_BG = '#0d0e11';
const THEME_SURFACE = '#1a1c22';
const THEME_ACCENT = '#00d2ff';
const THEME_BLUE = '#0066ff';
const THEME_TEXT_SECONDARY = '#8e9299';

export default function App() {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'nav' | 'score' | 'profile'>('nav');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [destination, setDestination] = useState('강남역 사거리');
  const [scoreData] = useState([
    { name: 'score', value: 98, fill: THEME_ACCENT }
  ]);

  const [isTrafficOn, setIsTrafficOn] = useState(true);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [markers, setMarkers] = useState<any[]>([]);
  const lastSearchRef = useRef<string>('');

  // Debounced search when destination changes
  useEffect(() => {
    if (destination.length < 2) {
      if (searchResults.length > 0) setSearchResults([]);
      return;
    }

    // Skip if this destination matches the last manually selected POI or last search
    if (destination === lastSearchRef.current) return;

    const debounceTimer = setTimeout(() => {
      handleSearch(destination);
      lastSearchRef.current = destination;
    }, 400);

    return () => clearTimeout(debounceTimer);
  }, [destination]);

  useEffect(() => {
    // Initialize TMap
    const initMap = () => {
      if (window.Tmapv2 && mapRef.current) {
        const tmap = new window.Tmapv2.Map(mapRef.current, {
          center: new window.Tmapv2.LatLng(37.4979, 127.0276), // Gangnam
          width: "100%",
          height: "100%",
          zoom: 14,
          scaleControl: true,
          zoomControl: false,
          scrollwheel: true
        });
        
        // Add traffic info by default
        if (isTrafficOn) {
          tmap.addTrafficInfo();
        }

        setMap(tmap);
      }
    };

    const timer = setTimeout(initMap, 500);
    return () => clearTimeout(timer);
  }, []);

  const toggleTraffic = () => {
    if (map) {
      if (isTrafficOn) {
        map.removeTrafficInfo();
      } else {
        map.addTrafficInfo();
      }
      setIsTrafficOn(!isTrafficOn);
    }
  };

  const handleSearch = async (keyword: string) => {
    if (!keyword.trim()) return;
    setIsSearching(true);
    setActiveTab('nav');
    
    try {
      // TMAP POI Search API
      const response = await fetch(
        `https://apis.openapi.sk.com/tmap/pois?version=1&searchKeyword=${encodeURIComponent(keyword)}&appKey=blUSlW3PjX6SMiKwqS7Z62o9jnqsOGF82CrfS85h&count=10`
      );
      const data = await response.json();
      if (data.searchPoiInfo && data.searchPoiInfo.pois && data.searchPoiInfo.pois.poi) {
        setSearchResults(data.searchPoiInfo.pois.poi);
      } else {
        setSearchResults([]);
      }
    } catch (error) {
      console.error("POI Search Error:", error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const selectPOI = (poi: any) => {
    if (!map) return;

    // Clear previous markers
    markers.forEach(m => m.setMap(null));
    
    const lat = parseFloat(poi.noorLat || poi.frontLat);
    const lon = parseFloat(poi.noorLon || poi.frontLon);
    const position = new window.Tmapv2.LatLng(lat, lon);

    // Center map
    map.setCenter(position);
    map.setZoom(16);

    // Add marker
    const marker = new window.Tmapv2.Marker({
      position: position,
      map: map,
      title: poi.name
    });
    
    setMarkers([marker]);
    setDestination(poi.name);
    lastSearchRef.current = poi.name; // Prevent immediate re-search on selection
    setSearchResults([]); // Clear search list after selection
    
    // In a real implementation, you would call the routing API here
    // For now, we update the destination and the UI reflects the movement
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#0d0e11] text-white font-sans selection:bg-[#00d2ff]/20">
      {/* Sidebar - Sophisticated Dark Navigation UI */}
      <motion.aside 
        initial={{ width: 0 }}
        animate={{ width: isSidebarOpen ? 360 : 70 }}
        className="relative z-20 flex flex-col border-r border-white/5 bg-[#1a1c22]/95 backdrop-blur-xl shadow-2xl transition-all duration-300"
      >
        {/* Sidebar Header */}
        <div className="flex flex-col p-2 border-b border-white/5">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div 
                className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#0066ff] shadow-lg shadow-blue-900/40 cursor-pointer"
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              >
                <Navigation className="w-4 h-4 text-white" />
              </div>
              {isSidebarOpen && (
                <div className="flex flex-col">
                  <span className="font-black text-base tracking-tighter leading-none">TMAP</span>
                  <span className="text-[6px] font-bold text-[#8e9299] tracking-widest uppercase">Premium</span>
                </div>
              )}
            </div>
            {isSidebarOpen && (
              <div className="flex gap-0.5">
                <button className="p-1 hover:bg-white/5 rounded-full transition-colors text-[#8e9299] hover:text-white">
                  <Mic className="w-3.5 h-3.5" />
                </button>
                <button className="p-1 hover:bg-white/5 rounded-full transition-colors text-[#8e9299] hover:text-white">
                  <Settings className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {isSidebarOpen && (
            <div className="relative group">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-[#8e9299] group-focus-within:text-[#00d2ff] transition-colors" />
              <input 
                type="text" 
                placeholder="어디로 갈까요?"
                className="w-full pl-8 pr-2 py-2 bg-[#0d0e11] border border-white/10 rounded-lg text-xs text-white placeholder-[#8e9299] focus:outline-none focus:border-[#00d2ff]/50 focus:ring-2 focus:ring-[#00d2ff]/5 transition-all font-medium"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch(destination)}
              />
              {isSearching && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                   <div className="w-3 h-3 border-2 border-[#00d2ff] border-t-transparent rounded-full animate-spin" />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Tab Selection */}
        <div className={cn("flex px-2 gap-1.5 mt-1", !isSidebarOpen && "flex-col items-center")}>
          <NavTab 
            icon={<Navigation />} 
            label="길안내" 
            active={activeTab === 'nav'} 
            onClick={() => setActiveTab('nav')}
            collapsed={!isSidebarOpen}
          />
          <NavTab 
            icon={<ShieldCheck />} 
            label="운전점수" 
            active={activeTab === 'score'} 
            onClick={() => setActiveTab('score')}
            collapsed={!isSidebarOpen}
          />
          <NavTab 
            icon={<User />} 
            label="내 정보" 
            active={activeTab === 'profile'} 
            onClick={() => setActiveTab('profile')}
            collapsed={!isSidebarOpen}
          />
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-2 py-2 scrollbar-hide">
          <AnimatePresence mode="wait">
            {isSidebarOpen && (
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.2 }}
                className="space-y-2"
              >
                {activeTab === 'nav' && (
                  <div className="space-y-2">
                    {searchResults.length > 0 ? (
                      <>
                        <div className="flex items-center justify-between mb-1">
                          <SectionTitle title="검색 결과" icon={<Search className="w-3.5 h-3.5" />} />
                          <button 
                            onClick={() => setSearchResults([])}
                            className="text-[10px] font-bold text-[#00d2ff] hover:underline"
                          >
                            닫기
                          </button>
                        </div>
                        {searchResults.map((poi: any, idx: number) => (
                          <RecentItem 
                            key={`poi-${idx}`}
                            label={poi.name} 
                            address={`${poi.upperAddrName || ''} ${poi.middleAddrName || ''} ${poi.lowerAddrName || ''}`}
                            onClick={() => selectPOI(poi)}
                          />
                        ))}
                      </>
                    ) : (
                      <>
                        <SectionTitle title="최근 방문 장소" icon={<History className="w-3.5 h-3.5" />} />
                        <RecentItem label="우리집" address="경기도 용인시 기흥구..." />
                        <RecentItem label="강남역" address="서울특별시 강남구..." />
                        <RecentItem label="인천공항" address="인천광역시 중구 운서동..." />
                        
                        <div className="mt-2 p-3 bg-gradient-to-br from-[#0066ff] to-[#0052cc] rounded-[16px] border border-white/10 shadow-xl shadow-blue-900/20">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <p className="text-white/60 font-bold text-[8px] uppercase tracking-[0.2em] mb-0.5">실시간 최적 경로</p>
                              <h3 className="text-xl font-black text-white tracking-tighter">42분 <span className="text-xs font-bold text-white/50">28.4km</span></h3>
                            </div>
                            <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center text-white backdrop-blur">
                              <Volume2 className="w-4 h-4" />
                            </div>
                          </div>
                          <button className="w-full py-2 bg-white text-[#0066ff] hover:bg-blue-50 rounded-md font-black text-sm transition-all active:scale-95 mb-2">
                            안내 시작
                          </button>
                          
                          <div className="flex gap-2">
                            <button className="flex-1 py-2 bg-[#2a2d36] text-white font-bold text-[11px] rounded-md border border-white/5 hover:bg-[#323641] transition-all">
                              경로 취소
                            </button>
                            <button className="flex-1 py-2 bg-[#00d2ff]/20 text-[#00d2ff] font-bold text-[11px] rounded-md border border-[#00d2ff]/20 hover:bg-[#00d2ff]/30 transition-all">
                              전체 경로
                            </button>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                )}

                {activeTab === 'score' && (
                  <div className="space-y-3">
                    <div className="bg-[#0d0e11] rounded-xl p-4 border border-white/5 relative overflow-hidden group">
                      <div className="absolute inset-0 bg-[#00d2ff]/5 opacity-0 group-hover:opacity-100 transition-opacity blur-3xl" />
                      <div className="relative z-10">
                        <SectionTitle title="TMAP 운전점수" icon={<Trophy className="w-4 h-4 text-[#00d2ff]" />} />
                        <div className="flex items-center justify-center h-32 mt-2">
                          <ResponsiveContainer width="100%" height="100%">
                            <RadialBarChart 
                              cx="50%" 
                              cy="50%" 
                              innerRadius="75%" 
                              outerRadius="100%" 
                              barSize={8} 
                              data={[{ name: 'score', value: 98, fill: '#00d2ff' }]}
                              startAngle={225}
                              endAngle={-45}
                            >
                              <RadialBar
                                minAngle={15}
                                background={{ fill: '#ffffff08' }}
                                clockWise
                                dataKey="value"
                                cornerRadius={20}
                              />
                            </RadialBarChart>
                          </ResponsiveContainer>
                          <div className="absolute flex flex-col items-center">
                            <span className="text-3xl font-black text-[#00d2ff] tracking-tighter">98</span>
                            <span className="text-[7px] font-black text-[#8e9299] uppercase tracking-widest -mt-1">Points</span>
                          </div>
                        </div>
                        <p className="text-center text-[#8e9299] font-bold mt-1 uppercase tracking-wider text-[8px]">상위 2% 프리미엄 드라이버</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2">
                      <StatItem label="누적 주행" value="1,245km" />
                      <StatItem label="급가속" value="0회" />
                      <StatItem label="급감속" value="0회" />
                      <StatItem label="보험 혜택" value="-15%" />
                    </div>
                  </div>
                )}

                {activeTab === 'profile' && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-4 p-4 bg-[#0d0e11] border border-white/5 rounded-2xl transition-all cursor-pointer hover:border-[#00d2ff]/30 group">
                      <div className="w-14 h-14 rounded-full border-2 border-white/5 p-1 group-hover:border-[#00d2ff]/50 transition-colors">
                        <img 
                          src="https://picsum.photos/seed/tmapuser/200/200" 
                          alt="Profile" 
                          className="w-full h-full rounded-full object-cover filter brightness-90 contrast-125" 
                          referrerPolicy="no-referrer" 
                        />
                      </div>
                      <div>
                        <h3 className="text-lg font-black tracking-tighter leading-tight">운전자 <span className="text-[10px] font-bold text-[#8e9299] ml-1 tracking-widest opacity-50 uppercase">GOLD</span></h3>
                        <p className="text-[#8e9299] font-bold text-xs tracking-widest uppercase">Tesla Model S PLAID</p>
                      </div>
                      <ChevronRight className="ml-auto w-5 h-5 text-[#8e9299] group-hover:text-[#00d2ff] transition-colors" />
                    </div>

                    <div className="space-y-1">
                      <MenuItem label="내 주행 타임라인" icon={<History className="w-4 h-4" />} />
                      <MenuItem label="차량 상태 모니터링" icon={<Settings className="w-4 h-4" />} />
                      <MenuItem label="프리미엄 멤버십 혜택" icon={<Trophy className="w-4 h-4" />} />
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.aside>

      {/* Main Map Content - Sophisticated Dark overlay */}
      <main className="relative flex-1 bg-[#0d0e11]">
        <div ref={mapRef} id="map_div" className="w-full h-full grayscale-[0.8] invert-[0.1] opacity-70" />
        
        {/* Overlay Gradients */}
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#0d0e11] via-transparent to-transparent opacity-80" />
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-r from-[#0d0e11]/50 to-transparent" />

        {/* Speed Limit Box */}
        <div className="absolute left-6 top-6 w-20 h-20 bg-black/80 border-[5px] border-[#ff3b30] rounded-full flex flex-col items-center justify-center shadow-2xl shadow-red-900/20 z-40">
          <span className="text-3xl font-black text-white leading-none">80</span>
          <span className="text-[8px] font-bold text-white/50 uppercase tracking-tighter">km/h</span>
        </div>

        {/* Floating UI Elements over Map */}
        <div className="absolute top-6 right-6 flex flex-col gap-3 z-20">
          <MapControl 
            icon={<ShieldCheck className="w-5 h-5" />} 
            active={isTrafficOn} 
            onClick={toggleTraffic} 
          />
          <MapControl icon={<MapPin className="w-5 h-5" />} />
          <MapControl icon={<PlusIcon />} />
          <MapControl icon={<MinusIcon />} />
        </div>

        {/* Bottom Navigation Status for Tesla Display */}
        <div className="absolute bottom-0 left-0 right-0 h-[100px] px-8 bg-[#1a1c22]/98 backdrop-blur-2xl border-t border-white/5 flex items-center justify-between z-30">
          <div className="flex items-center gap-10">
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 bg-[#0066ff] rounded-2xl flex flex-col items-center justify-center text-white shadow-2xl shadow-blue-900/40">
                <ArrowUpRight className="w-8 h-8" />
              </div>
              <div className="flex flex-col">
                <span className="text-4xl font-black tracking-tighter">350m</span>
                <span className="text-lg font-bold text-[#8e9299]">서초대로 방면 좌회전</span>
              </div>
            </div>

            <div className="flex items-center gap-10 border-l border-white/5 pl-10">
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-[#8e9299] uppercase tracking-widest mb-0.5">도착 예정</span>
                <span className="text-xl font-black text-[#00d2ff]">14:45</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-[#8e9299] uppercase tracking-widest mb-0.5">남은 시간</span>
                <span className="text-xl font-black">12분</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-[#8e9299] uppercase tracking-widest mb-0.5">남은 거리</span>
                <span className="text-xl font-black">4.8km</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* API Status Debug */}
        <div className="absolute bottom-[110px] left-8 text-[9px] font-mono text-white/20 tracking-tighter z-30">
          TMAP API ENGINE 2.0 | ENCRYPTED LINK | ACTIVE: blUSlW3Pj...
        </div>
      </main>
    </div>
  );
}

function NavTab({ icon, label, active, onClick, collapsed }: { icon: ReactNode, label: string, active: boolean, onClick: () => void, collapsed?: boolean }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex items-center transition-all duration-500 relative",
        collapsed ? "p-2.5 rounded-xl" : "px-3 py-2.5 rounded-xl space-x-1.5 flex-1",
        active 
          ? "bg-[#00d2ff]/10 text-[#00d2ff] border border-[#00d2ff]/20" 
          : "bg-white/5 text-[#8e9299] hover:bg-white/10"
      )}
    >
      {active && (
        <motion.div 
          layoutId="tabGlow"
          className="absolute inset-0 rounded-xl bg-[#00d2ff]/5 blur-lg pointer-events-none"
        />
      )}
      <div className={cn("transition-transform duration-300", active && "scale-105")}>
        {cloneElement(icon as React.ReactElement, { className: "w-5 h-5" })}
      </div>
      {!collapsed && <span className="font-extrabold text-[12px] tracking-tight">{label}</span>}
    </button>
  );
}

function SectionTitle({ title, icon }: { title: string, icon?: ReactNode }) {
  return (
    <div className="flex items-center gap-2 mb-1 opacity-60">
      {icon && <div className="text-[#00d2ff]">{icon}</div>}
      <h4 className="text-[9px] font-black text-[#8e9299] uppercase tracking-[0.2em]">{title}</h4>
    </div>
  );
}

const RecentItem: React.FC<{ label: string, address: string, onClick?: () => void }> = ({ label, address, onClick }) => {
  return (
    <div 
      onClick={onClick}
      className={cn(
        "group flex items-center justify-between p-2.5 bg-white/[0.03] hover:bg-white/[0.08] rounded-xl border border-white/5 transition-all cursor-pointer min-h-[50px]",
        !onClick && "pointer-events-none"
      )}
    >
      <div className="flex items-center gap-3 w-full overflow-hidden">
        <div className="w-8 h-8 rounded-lg bg-[#0d0e11] flex-shrink-0 flex items-center justify-center text-[#8e9299] group-hover:text-[#00d2ff] group-hover:bg-[#00d2ff]/10 transition-all">
          <MapPin className="w-4.5 h-4.5" />
        </div>
        <div className="overflow-hidden">
          <h5 className="font-black text-white text-sm tracking-tight mb-0.5 truncate">{label}</h5>
          <p className="text-[10px] text-[#8e9299] font-medium tracking-tight truncate">{address}</p>
        </div>
      </div>
      <ArrowRight className="w-4 h-4 text-[#8e9299] flex-shrink-0 group-hover:translate-x-1 transition-all" />
    </div>
  );
};

function MenuItem({ label, icon }: { label: string, icon: ReactNode }) {
  return (
    <button className="w-full flex items-center justify-between p-2.5 hover:bg-white/5 rounded-xl transition-all text-[#8e9299] hover:text-white font-bold group text-left">
      <div className="flex items-center gap-2.5">
        <div className="group-hover:text-[#00d2ff] transition-colors">{icon}</div>
        <span className="text-sm tracking-tight">{label}</span>
      </div>
      <ChevronRight className="w-3.5 h-3.5 opacity-30 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
    </button>
  );
}

function StatItem({ label, value }: { label: string, value: string }) {
  return (
    <div className="p-2.5 bg-white/[0.02] rounded-xl border border-white/5">
      <p className="text-[8px] font-black text-[#8e9299] uppercase tracking-widest mb-1">{label}</p>
      <p className="text-lg font-black text-white tracking-tighter">{value}</p>
    </div>
  );
}

function MapControl({ icon, active, onClick }: { icon: ReactNode, active?: boolean, onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-16 h-16 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 backdrop-blur-md border border-white/10 hover:scale-110 active:scale-95",
        active 
          ? "bg-[#00d2ff] text-white border-none shadow-[#00d2ff]/40" 
          : "bg-[#1a1c22]/90 text-[#8e9299] hover:text-[#00d2ff]"
      )}
    >
      {icon}
    </button>
  );
}

function PlusIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>;
}

function MinusIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line></svg>;
}


