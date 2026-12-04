// Silver from Google Maps Platform Styling Wizard.
const silverStyle = [
  { elementType: 'geometry', stylers: [{ color: '#f5f5f5' }] },
  { elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#616161' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#f5f5f5' }] },
  { featureType: 'administrative.land_parcel', elementType: 'labels.text.fill', stylers: [{ color: '#bdbdbd' }] },
  { featureType: 'poi', elementType: 'geometry', stylers: [{ color: '#eeeeee' }] },
  { featureType: 'poi', elementType: 'labels.text.fill', stylers: [{ color: '#757575' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#e5e5e5' }] },
  { featureType: 'poi.park', elementType: 'labels.text.fill', stylers: [{ color: '#9e9e9e' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
  { featureType: 'road.arterial', elementType: 'labels.text.fill', stylers: [{ color: '#757575' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#dadada' }] },
  { featureType: 'road.highway', elementType: 'labels.text.fill', stylers: [{ color: '#616161' }] },
  { featureType: 'road.local', elementType: 'labels.text.fill', stylers: [{ color: '#9e9e9e' }] },
  { featureType: 'transit.line', elementType: 'geometry', stylers: [{ color: '#e5e5e5' }] },
  { featureType: 'transit.station', elementType: 'geometry', stylers: [{ color: '#eeeeee' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#c9c9c9' }] },
  { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#9e9e9e' }] },
];

const location = { lat: 34.170403, lng: 131.466354 };
const frame = document.querySelector('[data-maps-browser-key]');
const browserKey = frame?.dataset.mapsBrowserKey;

function loadLocationMap() {
  let failed = false;
  function showFallback() {
    failed = true;
    frame.removeAttribute('data-map-ready');
  }

  window.gm_authFailure = showFallback;
  window.initGrowCreateLocationMap = () => {
    if (failed) return;
    try {
      const maps = window.google.maps;
      const map = new maps.Map(frame.querySelector('.map-canvas'), {
        center: location,
        zoom: 16,
        styles: silverStyle,
        backgroundColor: '#f5f5f5',
        renderingType: 'RASTER',
        disableDefaultUI: true,
        zoomControl: true,
        gestureHandling: 'cooperative',
        clickableIcons: false,
      });

      map.data.setStyle({
        title: '株式会社グロウクリエイト',
        clickable: false,
        icon: {
          path: 'M0 0C-3-4-12-11-12-19A12 12 0 1 1 12-19C12-11 3-4 0 0Z M-4-19A4 4 0 1 0 4-19A4 4 0 1 0-4-19Z',
          fillColor: '#0b0d10',
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: 1.5,
          scale: 1,
          anchor: new maps.Point(0, 0),
        },
      });
      map.data.add({ geometry: location });

      maps.event.addListenerOnce(map, 'tilesloaded', () => {
        if (!failed) frame.setAttribute('data-map-ready', '');
      });
    } catch {
      showFallback();
    }
  };

  const url = new URL('https://maps.googleapis.com/maps/api/js');
  url.search = new URLSearchParams({
    key: browserKey,
    loading: 'async',
    callback: 'initGrowCreateLocationMap',
    v: 'quarterly',
    language: 'ja',
    region: 'JP',
    auth_referrer_policy: 'origin',
  });
  const script = document.createElement('script');
  script.src = url;
  script.async = true;
  script.onerror = showFallback;
  document.head.append(script);
}

if (browserKey) {
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      loadLocationMap();
    }, { rootMargin: '160px' });
    observer.observe(frame);
  } else {
    loadLocationMap();
  }
}
