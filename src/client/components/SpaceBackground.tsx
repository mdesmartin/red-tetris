export function SpaceBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-black">
      {/* Deep space gradient base */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-950/30 via-purple-950/20 to-blue-950/30"></div>
      
      {/* Animated nebula clouds with blur */}
      <div className="nebula-cloud nebula-1"></div>
      <div className="nebula-cloud nebula-2"></div>
      <div className="nebula-cloud nebula-3"></div>
      <div className="nebula-cloud nebula-4"></div>
      
      {/* Animated stars */}
      <div className="stars-layer-1"></div>
      <div className="stars-layer-2"></div>
      <div className="stars-layer-3"></div>
      
      {/* Planets and cosmic elements */}
      <div className="cosmic-planet planet-1"></div>
      <div className="cosmic-planet planet-2"></div>
      <div className="cosmic-glow glow-1"></div>
      <div className="cosmic-glow glow-2"></div>
      <div className="cosmic-glow glow-3"></div>
    </div>
  );
}
