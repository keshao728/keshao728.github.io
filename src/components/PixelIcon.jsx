// Original 24-pixel desktop sprites, drawn on integer coordinates.
const paths={
  about:[
    ['#b490ff','M4 3h16v19H4z'],['#f4e6ff','M6 5h12v15H6z'],
    ['#513465','M8 8h1V6h6v2h1v7H8z'],['#ffbeac','M10 8h4v1h1v4h-1v1h-4v-1H9V9h1z'],
    ['#392143','M10 10h1v1h-1zm3 0h1v1h-1z'],['#9364e3','M8 16h2v-1h4v1h2v2H8z'],
    ['#edabec','M10 1h4v4h-4z']
  ],
  service:[
    ['#38718f','M2 4h20v15H2z'],['#89f4df','M2 3h20v14H2z'],['#2b244a','M4 5h16v10H4z'],
    ['#a4ffea','M8 7h2v2H8v2h2v2H8v-2H6V9h2zm6 0h2v2h2v2h-2v2h-2v-2h2V9h-2z'],
    ['#66c4cc','M1 18h22v3H1z'],['#ccfff7','M1 18h22v1H1z']
  ],
  work:[
    ['#d87a49','M2 5h8v2h12v13H2z'],['#ffbb63','M2 4h8v2h12v5H2z'],
    ['#fff0cf','M5 8h15v8H5z'],['#ffda78','M1 10h22v5h-1v4H2v-4H1z'],
    ['#fff6ba','M1 10h22v1H1z'],['#ed9855','M3 17h18v2H3z']
  ],
  contact:[
    ['#dc609c','M2 6h20v14H2z'],['#ffa5d1','M2 5h20v13H2z'],
    ['#fff0fc','M2 5h20v2h-2v1h-2v2h-2v2H8v-2H6V8H4V7H2z'],
    ['#ff4a85','M9 10h2v1h2v-1h2v4h-1v1h-1v1h-2v-1h-1v-1H9z']
  ],
  games:[
    ['#559bd6','M2 4h9v2h11v14H2z'],['#c4faff','M4 8h16v8H4z'],
    ['#7bdde7','M1 9h22v7h-1v4H2v-4H1z'],['#c2ffff','M1 9h22v1H1z'],
    ['#2f2657','M6 12h12v1h1v5h-3v-1H8v1H5v-5h1z'],
    ['#fff','M8 13h1v1h1v1H9v1H8v-1H7v-1h1z'],
    ['#ff8cb8','M14 14h1v2h-1z'],['#ffdd88','M16 13h1v2h-1z']
  ],
  music:[
    ['#c45497','M2 11h2V7h2V5h3V3h6v2h3v2h2v4h2v8h-3v2h-4v-9h3V9h-2V7H8v2H6v3h3v9H5v-2H2z'],
    ['#fbb1db','M3 11H2V8h2V6h2V4h3V2h6v2h3v2h2v2h2v3h-2V9h-2V7h-2V5H8v2H6v2H4v2z'],
    ['#a997ff','M1 12h6v8H3v-2H1zm16 0h6v6h-2v2h-4z'],
    ['#fff0fb','M2 13h2v4H2zm16 0h2v4h-2z'],
    ['#ffd686','M12 9h3v2h-2v5h-3v-3h2z']
  ],
  resume:[
    ['#a89bdd','M5 2h10v2h2v2h2v16H5z'],['#fff7eb','M5 2h10v5h4v13H5z'],
    ['#8c78ba','M7 6h5v1H7zm0 3h10v1H7zm0 3h10v1H7z'],['#f67893','M3 15h14v4H3z'],
    ['#fff','M5 16h2v2H5zm4 0h2v2H9zm4 0h2v2h-2z']
  ]
}
export default function PixelIcon({name}){
  return <svg className="pixel-icon" viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true">
    {paths[name].map(([fill,d],i)=><path key={i} fill={fill} d={d}/>)}
  </svg>
}
