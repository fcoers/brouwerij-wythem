// Kleireliëf voor koppen vanaf 32 px: de kop blijft echte tekst, het SVG-filter geeft reliëf, vingerafdrukken en schaduw.
// Letterlijk overgenomen uit de styleguide van Hobbybrouwerij Wythem (Bram), filters "kleiletter" en "kleiletter-l".
export function KleiFilters() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
      <defs>
        <filter id="kleiletter" x="-6%" y="-25%" width="118%" height="170%" colorInterpolationFilters="sRGB">
        <feGaussianBlur in="SourceAlpha" stdDeviation="1.6" result="rond"/>
        <feTurbulence type="fractalNoise" baseFrequency="0.11" numOctaves="2" seed="4" result="ruis"/>
        <feColorMatrix in="ruis" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0" result="ruisA"/>
        <feComposite in="rond" in2="ruisA" operator="arithmetic" k2="1" k3="0.07" k4="-0.035" result="hoogte"/>
        <feDiffuseLighting in="hoogte" surfaceScale="2.6" diffuseConstant="1" lightingColor="#FFF3E2" result="licht"><feDistantLight azimuth="225" elevation="42"/></feDiffuseLighting>
        <feSpecularLighting in="hoogte" surfaceScale="2.6" specularConstant="0.6" specularExponent="16" lightingColor="#FFFFFF" result="glans"><feDistantLight azimuth="225" elevation="42"/></feSpecularLighting>
        <feComposite in="SourceGraphic" in2="licht" operator="arithmetic" k1="1.25" k3="0.1" k4="-0.05" result="kleur"/>
        <feComposite in="glans" in2="SourceAlpha" operator="in" result="glans2"/>
        <feComposite in="kleur" in2="glans2" operator="arithmetic" k2="1" k3="0.4" result="kleur2"/>
        <feComposite in="kleur2" in2="SourceAlpha" operator="in" result="vorm"/>
        <feGaussianBlur in="SourceAlpha" stdDeviation="3.5" result="s1"/><feOffset in="s1" dx="3" dy="5" result="s1o"/>
        <feFlood floodColor="#3B2A17" floodOpacity="0.26"/><feComposite in2="s1o" operator="in" result="schaduw"/>
        <feGaussianBlur in="SourceAlpha" stdDeviation="0.9" result="s2"/><feOffset in="s2" dx="1.2" dy="1.8" result="s2o"/>
        <feFlood floodColor="#2A1D10" floodOpacity="0.45"/><feComposite in2="s2o" operator="in" result="contact"/>
        <feMerge><feMergeNode in="schaduw"/><feMergeNode in="contact"/><feMergeNode in="vorm"/></feMerge>
        </filter>
        <filter id="kleiletter-l" x="-6%" y="-25%" width="118%" height="170%" colorInterpolationFilters="sRGB">
        <feGaussianBlur in="SourceAlpha" stdDeviation="2.6" result="rond"/>
        <feTurbulence type="fractalNoise" baseFrequency="0.11" numOctaves="2" seed="4" result="ruis"/>
        <feColorMatrix in="ruis" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0" result="ruisA"/>
        <feComposite in="rond" in2="ruisA" operator="arithmetic" k2="1" k3="0.07" k4="-0.035" result="hoogte"/>
        <feDiffuseLighting in="hoogte" surfaceScale="3.4" diffuseConstant="1" lightingColor="#FFF3E2" result="licht"><feDistantLight azimuth="225" elevation="42"/></feDiffuseLighting>
        <feSpecularLighting in="hoogte" surfaceScale="3.4" specularConstant="0.6" specularExponent="16" lightingColor="#FFFFFF" result="glans"><feDistantLight azimuth="225" elevation="42"/></feSpecularLighting>
        <feComposite in="SourceGraphic" in2="licht" operator="arithmetic" k1="1.25" k3="0.1" k4="-0.05" result="kleur"/>
        <feComposite in="glans" in2="SourceAlpha" operator="in" result="glans2"/>
        <feComposite in="kleur" in2="glans2" operator="arithmetic" k2="1" k3="0.4" result="kleur2"/>
        <feComposite in="kleur2" in2="SourceAlpha" operator="in" result="vorm"/>
        <feGaussianBlur in="SourceAlpha" stdDeviation="6" result="s1"/><feOffset in="s1" dx="5" dy="8" result="s1o"/>
        <feFlood floodColor="#3B2A17" floodOpacity="0.26"/><feComposite in2="s1o" operator="in" result="schaduw"/>
        <feGaussianBlur in="SourceAlpha" stdDeviation="1.4" result="s2"/><feOffset in="s2" dx="2" dy="3" result="s2o"/>
        <feFlood floodColor="#2A1D10" floodOpacity="0.45"/><feComposite in2="s2o" operator="in" result="contact"/>
        <feMerge><feMergeNode in="schaduw"/><feMergeNode in="contact"/><feMergeNode in="vorm"/></feMerge>
        </filter>
      </defs>
    </svg>
  );
}
