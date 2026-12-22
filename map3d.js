"use strict";

// Mapa de púlsares de las Pioneer y las Voyager, en 3D.
//
// De frente es el dibujo original: la galaxia vista desde su polo norte, con el Sol
// en el centro. Cada púlsar tiene además su latitud galáctica real (b, en grados),
// que lo levanta o lo hunde respecto del plano; se ve al girar el mapa.
// En cada línea, del Sol hacia afuera, va su período en binario (marca = 1, raya = 0)
// en unidades de la transición del hidrógeno: https://oeis.org/A350136
const RAYS = [
  { name: "B1642-03", b: 26.1, tip: [177.5, -46.5], d: "M0.0 0.0L45.5 -11.9M23.4 -9.4L25.0 -3.2M49.5 -17.0L51.1 -11.0M52.6 -14.6L56.2 -15.5M58.1 -16.0L61.6 -16.9M63.5 -17.4L67.1 -18.3M68.9 -18.7L72.5 -19.7M74.3 -20.1L77.9 -21.1M79.5 -24.7L81.0 -18.7M82.3 -25.4L83.8 -19.4M85.4 -23.0L89.0 -23.9M90.5 -27.5L92.1 -21.5M93.6 -25.1L97.2 -26.0M99.1 -26.5L102.6 -27.4M104.2 -31.0L105.7 -25.0M107.3 -28.6L110.9 -29.5M112.4 -33.1L114.0 -27.1M115.5 -30.7L119.1 -31.7M120.7 -35.3L122.2 -29.2M123.8 -32.8L127.4 -33.8M129.2 -34.2L132.8 -35.2M134.6 -35.6L138.2 -36.6M139.8 -40.2L141.3 -34.2M142.6 -40.9L144.1 -34.9M145.4 -41.6L146.9 -35.6M148.5 -39.2L152.1 -40.1M153.6 -43.7L155.2 -37.7M156.7 -41.3L160.3 -42.2M161.9 -45.8L163.4 -39.8M164.7 -46.6L166.2 -40.6M167.8 -44.2L171.4 -45.1M173.2 -45.6L176.8 -46.5" },
  { name: "B1929+10", b: -3.9, tip: [94.5, -108.5], d: "M10.9 -20.0L15.5 -15.8M14.8 -19.7L17.3 -22.5M18.6 -23.9L21.2 -26.7M20.5 -30.6L25.1 -26.4M22.3 -32.6L26.9 -28.5M26.2 -32.3L28.8 -35.1M30.1 -36.6L32.6 -39.4M31.9 -43.2L36.5 -39.0M35.8 -42.9L38.4 -45.7M37.7 -49.5L42.3 -45.3M39.6 -51.6L44.2 -47.4M43.5 -51.3L46.0 -54.1M45.3 -57.9L49.9 -53.7M49.2 -57.6L51.7 -60.4M51.0 -64.2L55.6 -60.0M52.9 -66.3L57.5 -62.1M54.8 -68.4L59.4 -64.2M58.7 -68.0L61.2 -70.8M60.5 -74.7L65.1 -70.5M64.4 -74.3L67.0 -77.1M68.3 -78.6L70.8 -81.4M70.1 -85.2L74.7 -81.1M74.0 -84.9L76.6 -87.7M75.9 -91.5L80.5 -87.4M77.8 -93.6L82.3 -89.4M79.6 -95.7L84.2 -91.5M83.5 -95.4L86.1 -98.2M87.4 -99.6L89.9 -102.4M91.2 -103.8L93.8 -106.6" },
  { name: "B1933+16", b: -2.1, tip: [218.5, -289.5], d: "M0.0 0.0L148.2 -196.4M140.2 -191.1L145.3 -187.2M146.2 -200.2L151.2 -196.5M147.9 -202.5L152.9 -198.7M149.6 -204.7L154.5 -201.0M151.3 -206.9L156.2 -203.2M155.2 -207.0L157.6 -210.2M158.8 -211.8L161.2 -215.0M160.2 -218.8L165.2 -215.1M164.2 -218.9L166.6 -222.1M165.6 -225.9L170.5 -222.2M167.2 -228.2L172.2 -224.4M168.9 -230.4L173.9 -226.7M170.6 -232.6L175.6 -228.9M172.3 -234.9L177.2 -231.1M176.2 -235.0L178.6 -238.1M179.9 -239.8L182.3 -243.0M183.5 -244.6L185.9 -247.8M184.9 -251.6L189.8 -247.9M186.6 -253.9L191.5 -250.1M188.3 -256.1L193.2 -252.4M192.2 -256.2L194.6 -259.4M193.6 -263.2L198.5 -259.5M197.5 -263.3L199.9 -266.4M201.2 -268.1L203.6 -271.3M204.8 -272.9L207.2 -276.1M206.2 -279.9L211.1 -276.2M207.9 -282.2L212.8 -278.4M209.5 -284.4L214.5 -280.7M211.2 -286.6L216.2 -282.9M215.2 -286.7L217.6 -289.9" },
  { name: "B2016+28", b: -4.0, tip: [52.5, -138.5], d: "M0.0 0.0L5.7 -15.0M5.3 -24.0L11.1 -21.8M9.1 -25.3L10.4 -28.7M8.4 -32.2L14.2 -30.0M9.6 -35.2L15.4 -33.0M10.7 -38.2L16.5 -36.0M11.8 -41.2L17.6 -39.0M15.7 -42.4L17.0 -45.9M17.6 -47.6L18.9 -51.0M17.0 -54.5L22.7 -52.3M18.1 -57.5L23.9 -55.3M19.2 -60.5L25.0 -58.3M20.4 -63.5L26.2 -61.3M24.2 -64.8L25.5 -68.2M26.2 -69.9L27.5 -73.4M25.5 -76.8L31.3 -74.6M26.6 -79.8L32.4 -77.6M27.8 -82.8L33.6 -80.6M31.6 -84.1L32.9 -87.5M33.6 -89.3L34.9 -92.7M32.9 -96.2L38.7 -94.0M34.0 -99.2L39.8 -96.9M37.8 -100.4L39.1 -103.8M39.8 -105.6L41.1 -109.0M41.8 -110.8L43.1 -114.2M43.8 -116.0L45.1 -119.4M45.8 -121.1L47.1 -124.6M45.1 -128.0L50.9 -125.8M46.2 -131.0L52.0 -128.8M50.0 -132.3L51.3 -135.7M49.3 -139.2L55.1 -137.0" },
  { name: "B2217+47", b: -7.6, tip: [-31.5, -202.5], d: "M0.0 0.0L-10.6 -68.2M-12.4 -58.8L-6.1 -59.8M-14.0 -74.1L-7.8 -75.0M-11.2 -76.9L-11.8 -80.7M-15.2 -82.6L-9.0 -83.4M-15.5 -85.2L-9.4 -86.1M-12.8 -88.0L-13.3 -91.8M-16.7 -93.7L-10.6 -94.6M-17.1 -96.4L-11.0 -97.2M-14.4 -99.1L-14.9 -102.9M-15.2 -104.9L-15.8 -108.7M-19.2 -110.6L-13.0 -111.4M-16.4 -113.3L-17.0 -117.1M-20.4 -119.0L-14.2 -119.9M-20.8 -121.7L-14.6 -122.5M-18.0 -124.4L-18.6 -128.2M-22.0 -130.1L-15.8 -131.0M-19.2 -132.9L-19.8 -136.7M-20.1 -138.6L-20.6 -142.4M-24.0 -144.3L-17.9 -145.2M-21.3 -147.1L-21.8 -150.9M-22.1 -152.8L-22.6 -156.6M-22.9 -158.6L-23.5 -162.4M-23.7 -164.4L-24.3 -168.2M-27.7 -170.1L-21.5 -170.9M-24.9 -172.8L-25.5 -176.6M-28.9 -178.5L-22.8 -179.4M-29.3 -181.2L-23.1 -182.0M-26.5 -183.9L-27.1 -187.7M-27.4 -189.7L-27.9 -193.5M-28.2 -195.5L-28.7 -199.3M-32.1 -201.1L-26.0 -202.0" },
  { name: "B0329+54", b: -1.2, tip: [-130.5, -92.5], d: "M0.0 0.0L-13.9 -9.8M-17.1 -12.1L-34.3 -24.3M-35.3 -21.1L-31.6 -26.3M-40.8 -25.8L-37.2 -30.9M-42.7 -27.2L-39.2 -32.3M-44.7 -28.6L-41.1 -33.6M-46.7 -30.0L-43.1 -35.0M-46.7 -33.7L-49.8 -35.9M-51.4 -37.1L-54.5 -39.3M-56.1 -40.4L-59.2 -42.6M-62.7 -41.3L-59.2 -46.4M-64.7 -42.7L-61.1 -47.7M-66.7 -44.1L-63.1 -49.1M-68.6 -45.4L-65.0 -50.5M-70.6 -46.8L-67.0 -51.9M-72.5 -48.2L-69.0 -53.3M-72.5 -52.0L-75.6 -54.2M-77.2 -55.3L-80.3 -57.5M-81.9 -58.6L-85.0 -60.8M-88.6 -59.6L-85.0 -64.6M-90.6 -60.9L-87.0 -66.0M-92.5 -62.3L-88.9 -67.4M-94.5 -63.7L-90.9 -68.8M-96.4 -65.1L-92.9 -70.2M-96.4 -68.9L-99.5 -71.1M-101.1 -72.2L-104.2 -74.4M-105.8 -75.5L-108.9 -77.7M-110.5 -78.8L-113.6 -81.0M-117.2 -79.7L-113.6 -84.8M-117.2 -83.5L-120.3 -85.7M-123.9 -84.5L-120.3 -89.5M-125.8 -85.8L-122.3 -90.9M-125.8 -89.6L-128.9 -91.8" },
  { name: "B0525+21", b: -6.9, tip: [-212.5, 9.5], d: "M0.0 0.0L-74.9 3.3M-65.8 6.1L-66.1 -0.2M-77.6 3.4L-78.0 -2.8M-80.0 0.4L-83.6 0.7M-85.5 0.8L-89.1 1.1M-91.0 4.3L-91.5 -1.9M-93.5 4.5L-94.0 -1.7M-96.0 4.7L-96.5 -1.5M-98.5 4.9L-99.0 -1.3M-100.9 1.9L-104.5 2.2M-106.5 5.4L-106.9 -0.8M-108.9 2.5L-112.5 2.7M-114.4 2.9L-118.0 3.1M-119.8 3.2L-123.5 3.5M-125.4 6.7L-125.8 0.6M-127.9 6.9L-128.3 0.7M-130.3 4.0L-133.9 4.2M-135.9 7.5L-136.3 1.3M-138.3 4.5L-141.9 4.8M-143.8 8.0L-144.3 1.9M-146.2 5.1L-149.9 5.4M-151.7 5.5L-155.3 5.7M-157.2 5.9L-160.8 6.1M-162.8 9.4L-163.2 3.2M-165.2 6.4L-168.8 6.7M-170.6 6.8L-174.3 7.1M-176.2 10.3L-176.6 4.1M-178.7 10.5L-179.1 4.3M-181.2 10.7L-181.6 4.5M-183.6 7.7L-187.2 8.0M-189.1 8.1L-192.7 8.4M-194.5 8.5L-198.2 8.7M-200.1 12.0L-200.6 5.8M-202.5 9.1L-206.1 9.3M-208.0 9.4L-211.6 9.7" },
  { name: "B0531+21", b: -5.8, tip: [-231.5, 22.5], d: "M0.0 0.0L-117.4 11.4M-105.2 13.4L-105.8 7.1M-120.7 13.7L-121.3 7.5M-122.9 10.8L-126.9 11.2M-128.5 14.5L-129.1 8.3M-130.4 14.6L-131.0 8.5M-132.7 11.7L-136.6 12.1M-138.6 12.3L-142.5 12.7M-144.2 15.9L-144.8 9.8M-146.1 16.1L-146.7 9.9M-148.0 16.3L-148.6 10.1M-150.2 13.4L-154.2 13.8M-156.2 14.0L-160.1 14.3M-162.1 14.5L-166.0 14.9M-168.1 15.1L-172.0 15.5M-174.0 15.7L-177.9 16.0M-179.6 19.3L-180.2 13.1M-181.8 16.4L-185.8 16.8M-187.4 20.0L-188.0 13.9M-189.7 17.1L-193.6 17.5M-195.3 20.8L-195.8 14.6M-197.5 17.9L-201.4 18.2M-203.4 18.4L-207.4 18.8M-209.4 19.0L-213.3 19.4M-215.3 19.6L-219.2 19.9M-221.3 20.1L-225.2 20.5M-226.9 23.8L-227.4 17.6M-229.1 20.9L-233.0 21.2" },
  { name: "B0823+26", b: 31.7, tip: [-135.5, 43.5], d: "M0.0 0.0L-13.3 4.3M-18.1 5.8L-22.9 7.3M-26.9 11.2L-28.8 5.3M-30.0 8.9L-33.5 10.1M-34.7 13.7L-36.6 7.8M-37.2 14.5L-39.1 8.6M-40.3 12.3L-43.8 13.4M-45.6 14.0L-49.2 15.2M-50.4 18.8L-52.3 12.9M-52.8 19.6L-54.7 13.7M-55.3 20.4L-57.2 14.5M-58.4 18.2L-61.9 19.3M-63.1 23.0L-65.0 17.1M-65.6 23.8L-67.5 17.9M-68.7 21.5L-72.2 22.7M-73.4 26.3L-75.3 20.4M-76.5 24.1L-80.0 25.2M-81.2 28.9L-83.1 23.0M-84.3 26.6L-87.9 27.7M-89.1 31.4L-91.0 25.5M-92.2 29.1L-95.7 30.3M-96.9 33.9L-98.8 28.0M-99.3 34.7L-101.3 28.8M-101.8 35.5L-103.7 29.6M-104.3 36.3L-106.2 30.5M-107.4 34.1L-110.9 35.2M-112.7 35.8L-116.3 37.0M-118.1 37.6L-121.6 38.7M-122.8 42.4L-124.7 36.5M-125.9 40.1L-129.4 41.3M-130.6 44.9L-132.5 39.0M-133.1 45.7L-135.0 39.8" },
  { name: "B0950+08", b: 43.7, tip: [-82.5, 98.5], d: "M-3.8 8.1L-8.5 4.2M-7.7 8.0L-10.0 10.8M-9.1 14.6L-13.9 10.7M-13.0 14.5L-15.4 17.4M-14.5 21.2L-19.3 17.2M-18.4 21.0L-20.8 23.9M-19.9 27.7L-24.7 23.7M-21.7 29.8L-26.5 25.9M-25.6 29.7L-28.0 32.6M-27.1 36.4L-31.9 32.4M-28.9 38.5L-33.7 34.6M-32.8 38.4L-35.1 41.3M-36.4 42.7L-38.7 45.6M-37.9 49.4L-42.6 45.5M-39.6 51.6L-44.4 47.6M-43.5 51.4L-45.9 54.3M-45.0 58.1L-49.8 54.1M-46.8 60.3L-51.6 56.3M-50.7 60.1L-53.1 63.0M-54.3 64.5L-56.7 67.4M-55.8 71.1L-60.6 67.2M-59.7 71.0L-62.1 73.9M-61.2 77.7L-66.0 73.7M-65.1 77.5L-67.5 80.4M-68.7 81.9L-71.1 84.8M-72.3 86.3L-74.7 89.1M-75.9 90.6L-78.3 93.5M-77.4 97.3L-82.2 93.3M-79.2 99.5L-84.0 95.5" },
  { name: "B0833-45", b: -2.8, tip: [-17.5, 207.5], d: "M0.0 0.0L-8.2 96.7M-4.5 90.9L-10.8 90.4M-6.9 102.0L-13.0 101.4M-7.1 104.7L-13.3 104.2M-7.4 107.5L-13.6 107.0M-7.6 110.3L-13.8 109.8M-11.0 112.4L-11.3 116.2M-11.5 118.2L-11.8 122.0M-12.0 124.0L-12.4 127.8M-9.5 130.5L-15.7 129.9M-9.8 133.3L-15.9 132.7M-13.1 135.4L-13.4 139.2M-10.6 141.8L-16.7 141.3M-10.8 144.6L-17.0 144.1M-14.1 146.7L-14.5 150.5M-11.6 153.2L-17.8 152.6M-11.9 156.0L-18.0 155.4M-15.2 158.1L-15.5 161.9M-15.7 163.9L-16.1 167.7M-13.2 170.4L-19.4 169.8M-16.5 172.5L-16.9 176.3M-14.0 178.9L-20.2 178.4M-17.3 181.0L-17.7 184.9M-14.8 187.5L-21.0 186.9M-18.1 189.6L-18.5 193.4M-18.6 195.4L-19.0 199.2M-16.1 201.9L-22.3 201.3M-16.4 204.7L-22.6 204.1M-16.6 207.5L-22.8 206.9" },
  { name: "B1240-64", b: -1.5, tip: [178.5, 288.5], d: "M102.6 168.0L97.3 171.2M101.2 171.7L102.9 174.5M103.8 176.0L105.6 178.9M106.5 180.4L108.3 183.3M109.2 184.8L110.9 187.7M111.8 189.2L113.6 192.1M117.5 192.5L112.2 195.7M119.1 195.0L113.8 198.3M117.6 198.7L119.4 201.6M123.3 202.0L118.0 205.2M124.8 204.5L119.5 207.8M123.4 208.2L125.2 211.1M126.1 212.5L127.9 215.4M131.7 215.8L126.4 219.1M130.3 219.5L132.1 222.4M136.0 222.8L130.7 226.0M137.5 225.3L132.2 228.6M136.1 229.0L137.9 231.9M138.8 233.4L140.5 236.3M141.4 237.7L143.2 240.6M147.1 241.0L141.8 244.3M145.7 244.7L147.4 247.6M148.3 249.1L150.1 251.9M154.0 252.4L148.7 255.6M155.5 254.9L150.2 258.1M157.1 257.5L151.8 260.7M158.7 260.0L153.4 263.3M157.2 263.7L159.0 266.6M159.9 268.1L161.7 270.9M162.6 272.4L164.3 275.3M0.0 0.0L178.5 288.5M178.1 281.7L172.6 285.1" },
  { name: "B1451-68", b: -8.6, tip: [85.5, 95.5], d: "M0.0 0.0L8.7 9.7M14.6 11.8L9.9 15.9M13.7 15.4L16.2 18.3M19.9 17.8L15.3 21.9M21.5 19.6L16.9 23.7M20.6 23.3L23.1 26.1M24.4 27.6L26.9 30.4M30.7 30.0L26.0 34.1M29.8 33.6L32.3 36.5M33.6 37.9L36.0 40.7M39.8 40.3L35.2 44.4M41.4 42.1L36.8 46.2M40.5 45.8L43.0 48.6M44.3 50.1L46.8 52.9M48.1 54.3L50.6 57.2M54.3 56.7L49.7 60.8M53.4 60.4L55.9 63.2M59.7 62.8L55.1 66.9M58.8 66.5L61.3 69.3M65.1 68.9L60.4 73.0M66.7 70.7L62.0 74.8M68.2 72.5L63.6 76.6M67.4 76.1L69.9 79.0M73.6 78.5L69.0 82.6M75.2 80.3L70.6 84.4M74.3 84.0L76.8 86.8M80.6 86.4L75.9 90.5M82.2 88.2L77.5 92.3M83.8 90.0L79.1 94.1M85.3 91.8L80.7 95.9" },
  { name: "B1727-47", b: -7.6, tip: [295.5, 90.5], d: "M0.0 0.0L13.4 4.1M17.2 5.3L173.1 53.0M181.9 51.6L180.1 57.6M183.1 55.2L186.4 56.3M188.1 56.8L191.4 57.8M193.1 58.3L196.4 59.3M199.4 57.0L197.6 62.9M201.9 57.8L200.1 63.7M203.1 61.4L206.3 62.4M208.0 62.9L211.3 63.9M213.0 64.4L216.3 65.4M219.3 63.1L217.5 69.0M221.8 63.9L220.0 69.8M224.3 64.6L222.5 70.6M226.8 65.4L225.0 71.3M229.3 66.2L227.5 72.1M230.5 69.8L233.8 70.8M235.5 71.3L238.8 72.3M241.8 70.0L240.0 75.9M243.0 73.6L246.3 74.6M248.0 75.1L251.3 76.1M252.9 76.6L256.2 77.7M259.2 75.3L257.4 81.3M261.7 76.1L259.9 82.0M262.9 79.7L266.2 80.7M269.2 78.4L267.4 84.3M271.7 79.1L269.9 85.1M274.2 79.9L272.4 85.8M275.4 83.5L278.7 84.5M281.7 82.2L279.9 88.1M282.9 85.8L286.2 86.8M289.2 84.5L287.3 90.4M290.3 88.1L293.6 89.1" },
  { name: "centro galáctico", b: 0, tip: [603.5, 0], d: "M0.0 0.0L603.5 0.0M603.5 -3.5L603.5 3.5" },];

document.addEventListener("DOMContentLoaded", () => {
  const SUN = [252.5, 311.5];
  const LIMIT = 1.2; // giro máximo en radianes: el mapa nunca queda de canto
  const map = document.querySelector(".map");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const svg = (tag, parent, attrs) => {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const key in attrs) el.setAttribute(key, attrs[key]);
    parent.append(el);
    return el;
  };

  // La imagen fija queda solo para quien no tenga JavaScript.
  const plaque = document.createElementNS("http://www.w3.org/2000/svg", "g");
  plaque.setAttribute("class", "plaque");
  plaque.setAttribute("aria-hidden", "true");
  map.querySelector("image").replaceWith(plaque);

  // Altura por unidad de distancia a lo largo de la línea: tan(b).
  const slope = ([x, y], b) => {
    const length = Math.hypot(x, y);
    const k = Math.tan((b * Math.PI) / 180);
    return [(k * x) / length, (k * y) / length];
  };
  const rays = RAYS.map((ray) => ({
    slope: slope(ray.tip, ray.b),
    tip: ray.tip,
    path: svg("path", plaque, { d: ray.d }),
  }));
  const atom = svg("g", plaque, {});
  svg("circle", atom, { cx: 129.5, cy: 100.5, r: 12.6 });
  svg("circle", atom, { cx: 176.5, cy: 100.5, r: 12.6 });
  svg("path", atom, {
    d: "M142.1 100.5h21.8M153 101.8v1.5M129.5 105.8v-8.7m-1.4 1.6 1.4-1.6 1.4 1.6M176.5 105.8v-8.7m-1.4 1.6 1.4-1.6 1.4 1.6M129.5 84.9v7.4m-1.3-1.6 1.3 1.6 1.3-1.6M176.5 83.3v7.4m-1.3-5.8 1.3-1.6 1.3 1.6",
  });

  // Destinos: el nodo y el rótulo siguen a su púlsar sin deformarse.
  const links = [...map.querySelectorAll('a[href^="#"]')].map((link) => {
    const here = link.classList.contains("here");
    const line = link.querySelector(here ? ".pointer" : ".ray");
    const [, , x, y] = line.getAttribute("d").match(/[\d.]+/g).map(Number);
    const tip = [x - SUN[0], y - SUN[1]];
    const ray = RAYS.find((r) => Math.hypot(r.tip[0] - tip[0], r.tip[1] - tip[1]) < 2);
    return {
      tip,
      line,
      slope: slope(tip, ray?.b ?? 0),
      hit: link.querySelector(".hit"),
      node: here ? null : link.querySelector(".pulsar"),
      texts: [...link.querySelectorAll("text")].map((el) => ({
        el,
        dx: el.getAttribute("x") - x,
        dy: el.getAttribute("y") - y,
      })),
    };
  });

  // "¿Qué es este mapa?" va apoyado sobre la línea al centro de la galaxia.
  const what = map.querySelector(".what text");
  const WHAT = [what.getAttribute("x") - SUN[0], what.getAttribute("y") - SUN[1]];

  let yaw = 0;
  let pitch = 0;
  let target = [0, 0];

  function draw() {
    const [ca, sa, cb, sb] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
    const project = (x, y, z) => {
      const depth = z * ca - x * sa;
      return [x * ca + z * sa, y * cb - depth * sb, y * sb + depth * cb];
    };
    const tilt = Math.min(1, Math.hypot(yaw, pitch));
    const place = (el, s) => {
      const i = project(1, 0, s[0]);
      const j = project(0, 1, s[1]);
      el.setAttribute(
        "transform",
        `matrix(${[i[0], i[1], j[0], j[1], ...SUN].map((n) => n.toFixed(4)).join(" ")})`,
      );
    };
    for (const { path, slope: s, tip } of rays) {
      place(path, s);
      const [x, y, z] = project(...tip, tip[0] * s[0] + tip[1] * s[1]);
      // Lo que se aleja se atenúa.
      path.style.opacity = 1 - tilt * 0.3 * (1 - z / Math.hypot(x, y, z));
    }
    place(atom, [0, 0]);
    const [wx, wy] = project(WHAT[0], 0, 0);
    what.setAttribute("x", SUN[0] + wx);
    what.setAttribute("y", SUN[1] + wy + WHAT[1]);
    const angle = (Math.atan2(wy, wx) * 180) / Math.PI;
    // De frente va sin transformación: así el texto se dibuja nítido.
    if (Math.abs(angle) < 0.1) what.removeAttribute("transform");
    else what.setAttribute("transform", `rotate(${angle} ${SUN[0] + wx} ${SUN[1] + wy})`);
    for (const { tip, slope: s, line, hit, node, texts } of links) {
      const p = project(...tip, tip[0] * s[0] + tip[1] * s[1]);
      const x = SUN[0] + p[0];
      const y = SUN[1] + p[1];
      line.setAttribute("d", `M${SUN.join(" ")} ${x} ${y}`);
      hit.setAttribute("d", `M${SUN[0] + p[0] / 2} ${SUN[1] + p[1] / 2} ${x} ${y}`);
      node?.setAttribute("transform", `translate(${x} ${y})`);
      for (const { el, dx, dy } of texts) {
        el.setAttribute("x", x + dx);
        el.setAttribute("y", y + dy);
      }
    }
  }

  let raf = 0;
  let last = 0;
  let pace = 90; // ms que tarda en acercarse a la posición pedida
  function animate(now) {
    const step = 1 - Math.exp(-Math.min(Math.max(now - last, 0), 200) / pace);
    last = now;
    yaw += (target[0] - yaw) * step;
    pitch += (target[1] - pitch) * step;
    const done = Math.hypot(target[0] - yaw, target[1] - pitch) < 0.001;
    if (done) [yaw, pitch] = target;
    draw();
    raf = done ? 0 : requestAnimationFrame(animate);
  }
  function turn(a, b, speed = 90) {
    const clamp = (n) => Math.max(-LIMIT, Math.min(LIMIT, n));
    target = [clamp(a), clamp(b)];
    pace = speed;
    if (reduced.matches) {
      [yaw, pitch] = target;
      draw();
    } else if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(animate);
    }
  }

  // Un momento después de soltarlo, el mapa vuelve solo a la posición inicial.
  let rest = 0;
  const comeBack = () => {
    clearTimeout(rest);
    rest = setTimeout(() => turn(0, 0, 330), 1200);
  };

  let drag = null;
  let dragged = false;
  map.addEventListener("pointerdown", (event) => {
    if (event.button || !event.isPrimary) return;
    clearTimeout(rest);
    dragged = false;
    drag = { x: event.clientX, y: event.clientY, from: target };
  });
  window.addEventListener("pointermove", (event) => {
    if (!drag || !event.isPrimary) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!dragged && Math.hypot(dx, dy) < 6) return;
    dragged = true;
    const scale = 3 / map.clientWidth;
    turn(drag.from[0] + dx * scale, drag.from[1] - dy * scale);
  });
  const release = () => {
    // Aunque no se haya arrastrado: pudo frenar una vuelta en curso.
    if (drag && (dragged || target[0] || target[1])) comeBack();
    drag = null;
  };
  window.addEventListener("pointerup", release);
  window.addEventListener("pointercancel", release);
  map.addEventListener("dragstart", (event) => event.preventDefault());
  // Girar no es elegir: después de arrastrar, ese clic no abre nada.
  map.addEventListener(
    "click",
    (event) => {
      if (!dragged) return;
      dragged = false;
      event.preventDefault();
      event.stopPropagation();
    },
    true,
  );
  map.addEventListener("keydown", (event) => {
    clearTimeout(rest);
    const move = {
      ArrowLeft: [-0.2, 0],
      ArrowRight: [0.2, 0],
      ArrowUp: [0, 0.2],
      ArrowDown: [0, -0.2],
    }[event.key];
    if (!move) return;
    event.preventDefault();
    turn(target[0] + move[0], target[1] + move[1]);
    comeBack();
  });
  // Al volver de una sección, el mapa está otra vez de frente.
  window.addEventListener("hashchange", () => {
    clearTimeout(rest);
    target = [0, 0];
    [yaw, pitch] = target;
    draw();
  });

  // En la entrada se endereza solo: así se nota que tiene profundidad.
  if (document.documentElement.classList.contains("intro") && !reduced.matches) {
    yaw = -0.75;
    pitch = 0.6;
    turn(0, 0, 330);
  }
  draw();
});
