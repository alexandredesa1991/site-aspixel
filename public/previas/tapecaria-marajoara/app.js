(function () {
  'use strict';
  const FONE = '5511982124585', $ = function (i) { return document.getElementById(i); };
  const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // lugar de cada camada, em pontos da foto de 1080 x 810
  const LUGAR = {"espumaV":[72.3,363.8,916.2,346.9],"madeiraN":[75.4,353.1,911.5,367.7],"madeiraV":[75.4,353.1,911.5,367.7],"mantaV":[81.5,359.2,900.8,343.8],"percintaV":[167.7,360.8,729.2,272.3],"velha-0":[67.7,353.8,926.9,361.5],"velha-5":[64.6,340,931.5,387.7],"pano":[0,270,1060,500],"percintaA":[170,361.5,725.4,272.3],"espumaN":[72.3,363.1,917.7,347.7],"mantaN":[76.9,354.6,910,352.3],"nova-0":[67.7,351.5,926.2,363.1],"nova-3":[60.8,340,940,383.8],"percintaB":[175.4,380.8,714.6,232.3],"reforco":[164.6,490,736.2,188.5],"sombra-m":[-160,300,1460,600],"sombra-s":[-160,300,1460,600],"t-suede":[67.7,351.5,926.2,363.1],"velha-2":[62.3,345.4,937.7,373.1],"nova-1":[65.4,350.8,930.8,363.8],"t-azul":[67.7,351.5,926.2,363.1],"t-boucle":[67.7,351.5,926.2,363.1],"t-couro":[67.7,351.5,926.2,363.1],"velha-1":[64.6,350,932.3,365.4],"velha-3":[58.5,340,943.8,382.3],"velha-4":[61.5,340,938.5,385.4],"nova-2":[62.3,345.4,936.9,373.1]};
  const PONTOS = [[165.5,706.2,164.5,699.6],[163.7,694.8,162.7,688.3],[162,683.4,161,676.9],[160.2,672.1,159.2,665.5],[158.5,660.7,157.5,654.2],[156.7,649.3,155.7,642.8],[155,638,153.9,631.4],[153.2,626.6,152.2,620.1],[151.5,615.2,150.4,608.7],[149.7,603.9,148.7,597.3],[148,592.5,146.9,586],[146.2,581.1,145.2,574.6],[144.4,569.8,143.5,563.2],[142.7,558.4,141.7,551.9],[141,547,140,540.5],[139.3,535.7,138.3,529.1],[136.2,525.3,129.7,525.2],[124.8,525.2,118.2,525.2],[113.3,525.2,106.7,525.3],[101.8,525.3,95.2,525.3],[90.3,525.4,83.7,525.4],[78.8,525.4,72.2,525.7],[71.2,530,72.3,536.5],[73.2,541.4,74.5,547.8],[75.3,552.7,76.5,559.2],[77.4,564,78.6,570.5],[79.5,575.3,80.7,581.8],[81.5,586.6,82.7,593.1],[83.5,597.9,84.6,604.4],[85.5,609.3,86.7,615.7],[87.6,620.6,88.8,627.1],[89.6,631.9,90.8,638.4],[91.7,643.2,92.9,649.7],[93.8,654.5,95,661],[95.7,665.8,96.8,672.3],[97.7,677.2,98.9,683.7],[99.8,688.5,100.9,695],[101.8,699.8,103,706.3],[137.4,525.5,142,520.8],[145.5,517.3,150.2,512.7],[153.6,509.2,158.3,504.6],[161.8,501.1,166.5,496.5],[169.9,493,174.6,488.3],[178.1,484.9,182.8,480.2],[186.2,476.8,190.9,472.1],[194.4,468.7,199.1,464],[202.6,460.6,207.2,455.9],[210.7,452.5,215.4,447.8],[218.9,444.4,223.6,439.7],[227,436.3,231.7,431.6],[235.2,428.2,239.9,423.5],[243.4,420.1,248.1,415.4],[218.5,485.3,224.9,486.2],[229.8,486.3,236.4,486.4],[241.3,486.3,247.9,486.3],[252.8,486,259.4,486.1],[264.3,486.2,270.9,486.3],[275.8,486,282.3,486.1],[287.2,485.9,293.8,486.3],[298.7,485.7,305.3,486],[310.2,485.8,316.7,486],[321.6,486.1,328.2,486.1],[333.1,485.7,339.7,485.8],[344.6,486,351.2,485.8],[356.1,485.6,362.7,485.5],[367.6,485.6,374.2,485.4],[379.1,485.4,385.7,485.5],[390.6,485.6,397.2,485.6],[402.1,485.6,408.7,485.2],[413.6,485.3,420.2,485.2],[425.1,485.2,431.7,485.5],[436.6,485.4,443.2,485.3],[448,485.1,454.6,485.1],[459.5,485.2,466.1,485],[471,485,477.6,485],[482.5,485.1,489.1,485.1],[494,484.9,500.6,484.9],[505.5,485,512.1,484.6],[517,484.7,523.5,484],[526.4,480.7,526.2,474.2],[526.3,469.3,526.4,462.7],[526.6,457.8,526.3,451.2],[526.6,446.3,526.1,439.8],[526.3,434.9,526.2,428.3],[526.2,423.4,526.1,416.8],[526,411.9,525.7,405.3],[524.4,400.8,517.9,399.7],[513,399.6,506.4,399.5],[501.5,399.8,494.9,399.6],[490,399.6,483.5,399.6],[478.6,399.7,472,399.8],[467.1,399.5,460.5,399.8],[455.6,399.5,449,399.3],[444.1,399.5,437.5,399.5],[432.6,399.4,426,399.5],[421.1,399.7,414.5,399.6],[409.6,399.7,403.1,399.4],[398.2,399.8,391.6,399.8],[386.7,399.7,380.1,399.7],[375.2,399.7,368.6,399.8],[363.7,400,357.1,399.8],[352.2,399.7,345.6,400],[340.7,399.9,334.1,400],[329.2,400,322.6,400.1],[317.7,400.2,311.2,400.2],[306.3,400.4,299.7,399.9],[294.8,400,288.2,400.2],[283.3,400.4,276.7,400.2],[271.8,400.2,265.2,400.4],[260.3,400.7,253.8,400.5],[248.9,400.4,242.3,400.9],[237.4,400.7,230.8,400.8],[225.9,400.8,219.8,402.8],[218.3,407.4,217.9,414],[217.7,418.9,217.8,425.4],[217.8,430.3,217.4,436.9],[217.3,441.8,217.3,448.4],[217.4,453.3,217,459.9],[217.3,464.8,217.3,471.4],[217.4,476.3,217.4,482.8],[156.3,577.8,158.3,574.9],[159.5,575.4,161,572.5],[164,576.4,170.2,577.3],[175.1,577.2,181.7,577.1],[186.6,577,193.2,577.1],[198.1,577.2,204.7,577.1],[209.6,577.2,216.2,577],[221.1,576.9,227.7,576.8],[232.6,576.9,239.2,576.9],[244.1,576.9,250.7,576.8],[255.6,576.7,262.2,576.8],[267.1,576.7,273.7,576.7],[278.6,576.6,285.2,576.6],[290.1,576.5,296.7,576.5],[301.6,576.5,308.2,576.4],[313.1,576.2,319.7,576.2],[324.6,576.3,331.2,576.3],[336.1,576.1,342.7,576.2],[347.6,576.1,354.2,576],[359.1,576,365.7,575.9],[370.6,575.9,377.2,575.9],[382.1,575.9,388.7,575.8],[393.6,575.9,400.2,575.7],[405.1,575.6,411.7,575.6],[416.6,575.6,423.2,575.6],[428.1,575.5,434.7,575.4],[439.6,575.4,446.2,575.4],[451,575.2,457.6,575.1],[462.5,575.1,469.1,575],[474,575,480.6,575.1],[485.5,575,492.1,574.8],[497,574.8,503.6,574.7],[508.5,574.6,515.1,574.6],[520,574.7,526.6,574.7],[537.7,570.5,537.9,572.5],[541.2,574.6,547.8,574.3],[552.7,574.4,559.3,574.5],[564.2,574.4,570.8,574.3],[575.7,574.3,582.3,574.3],[587.2,574.4,593.8,574.3],[598.7,574.2,605.3,574.3],[610.2,574.1,616.8,574.1],[621.7,574,628.3,574.1],[633.2,574,639.8,573.8],[644.6,573.8,651.2,573.9],[656.1,573.8,662.7,573.8],[667.6,573.6,674.2,573.6],[679.1,573.6,685.7,573.7],[690.6,573.5,697.2,573.5],[702.1,573.5,708.7,573.3],[713.6,573.3,720.2,573.3],[725.1,573.2,731.7,573.4],[736.6,573.2,743.2,573.2],[748.1,573.2,754.7,573.1],[759.6,573,766.2,572.9],[771.1,572.9,777.7,572.9],[782.6,573,789.2,572.8],[794.1,572.7,800.7,572.9],[805.6,572.7,812.2,572.5],[817.1,572.6,823.7,572.5],[828.6,572.4,835.2,572.5],[840.1,572.4,846.7,572.3],[851.6,572.2,858.2,572.2],[863.1,572,869.7,572.1],[874.6,572.2,881.2,572],[886.1,572,892.7,572],[897.6,571.9,904.2,571.9],[541.5,483.4,547.9,484.6],[552.8,484.7,559.4,484.4],[564.3,484.2,570.9,484.6],[575.8,484.3,582.4,484.2],[587.3,484.3,593.9,484.5],[598.8,484.4,605.4,484.3],[610.3,483.9,616.8,484.3],[621.7,484.2,628.3,484.2],[633.2,483.9,639.8,483.9],[644.7,484.1,651.3,484.1],[656.2,484.1,662.8,483.7],[667.7,483.9,674.3,483.7],[679.2,483.6,685.8,483.9],[690.7,483.9,697.3,483.7],[702.2,483.6,708.8,483.4],[713.7,483.6,720.3,483.4],[725.2,483.4,731.7,483.7],[736.6,483.4,743.2,483.5],[748.1,483.3,754.7,483.3],[759.6,483.1,766.2,483.2],[771.1,483.1,777.7,483.1],[782.6,483.3,789.2,483.1],[794,483,800.6,482.7],[805.5,482.8,812.1,482.8],[817,482.9,823.6,483.2],[828.5,483,835.1,482.7],[840,482.5,845.6,479.9],[846.4,475.1,846.2,468.5],[846,463.6,845.8,457.1],[845.7,452.2,846.1,445.6],[845.6,440.7,845.2,434.1],[844.9,429.2,845,422.6],[844.9,417.7,844.7,411.2],[844.7,406.3,843.1,400],[838.6,398.5,832,398.3],[827.1,398.1,820.5,398],[815.6,398,809.1,398.1],[804.2,397.8,797.6,398.1],[792.7,398.1,786.1,398],[781.2,397.8,774.6,398.2],[769.7,398.2,763.1,398.1],[758.2,398.1,751.6,398],[746.7,398,740.2,398.2],[735.3,398.1,728.7,398.2],[723.8,398.4,717.2,398.4],[712.3,398.2,705.7,398.4],[700.8,398.4,694.2,398.5],[689.3,398.3,682.7,398.3],[677.8,398.5,671.2,398.5],[666.3,398.4,659.7,398.5],[654.8,398.3,648.2,398.5],[643.3,398.7,636.8,398.5],[631.9,398.7,625.3,398.9],[620.4,398.7,613.8,398.8],[608.9,398.7,602.3,399],[597.4,398.9,590.8,398.9],[585.9,399,579.3,399.2],[574.4,399.2,567.8,399.1],[562.9,399.2,556.4,399.5],[551.5,399.3,544.9,399.7],[540.7,401.7,540.1,408.2],[539.8,413.1,539.8,419.7],[540,424.6,540,431.2],[539.7,436,540,442.6],[539.8,447.5,539.8,454.1],[540,459,540,465.6],[540.2,470.5,540.4,477.1],[926.8,520.3,922,515.7],[918.5,512.3,913.7,507.8],[910.2,504.4,905.4,499.8],[901.9,496.5,897.1,491.9],[893.5,488.5,888.8,484],[885.2,480.6,880.5,476],[876.9,472.6,872.1,468.1],[868.6,464.7,863.8,460.2],[860.3,456.8,855.5,452.2],[851.9,448.9,847.1,444.3],[843.6,440.9,838.8,436.4],[835.3,433,830.5,428.4],[826.9,425.1,822.1,420.5],[818.6,417.2,813.8,412.6],[961.1,698.6,962.2,692.1],[963,687.3,964.2,680.8],[965,676,966.1,669.5],[967,664.7,968.1,658.1],[968.9,653.3,970,646.8],[970.8,642,971.9,635.5],[972.7,630.6,973.8,624.1],[974.6,619.3,975.7,612.8],[976.5,608,977.6,601.4],[978.4,596.6,979.5,590.1],[980.3,585.3,981.5,578.8],[982.3,573.9,983.4,567.4],[984.2,562.6,985.4,556.1],[986.2,551.3,987.4,544.8],[988.2,539.9,989.3,533.4],[990.2,528.6,991.1,522.1],[988,519.6,981.4,519.6],[976.5,519.6,969.9,519.7],[965,519.7,958.4,519.8],[953.5,519.8,946.9,519.8],[942,519.8,935.4,519.9],[930.5,520,926.1,523.1],[925.3,528,924.4,534.5],[923.7,539.4,922.7,545.9],[922,550.7,921.1,557.3],[920.3,562.1,919.4,568.6],[918.7,573.5,917.7,580],[917,584.9,916,591.4],[915.3,596.2,914.4,602.8],[913.6,607.6,912.7,614.1],[912,619,911,625.5],[910.3,630.4,909.3,636.9],[908.6,641.7,907.6,648.3],[906.9,653.1,905.9,659.6],[905.2,664.5,904.2,671],[903.5,675.9,902.5,682.4],[901.8,687.2,900.9,693.8]];
  const lim = function (v) { return Math.max(0, Math.min(1, v)); };
  const tr = function (v, a, b) { return lim((v - a) / (b - a)); };
  const mix = function (a, b, t) { return a + (b - a) * t; };
  const su = function (t) { return t * t * (3 - 2 * t); };
  const sai = function (t) { return 1 - Math.pow(1 - t, 3); };
  function poe(el, n) { const l = LUGAR[n]; if (!l) return; el.style.left = l[0] / 10.8 + '%'; el.style.top = l[1] / 8.1 + '%'; el.style.width = l[2] / 10.8 + '%'; }

  document.querySelectorAll('.velha').forEach(function (e) { poe(e, 'velha-0'); });
  document.querySelectorAll('.nova').forEach(function (e) { poe(e, 'nova-0'); });
  document.querySelectorAll('.sombra').forEach(function (e) { poe(e, 'sombra-s'); });

  /* ---------- cena: o sofá se despe, ganha madeira firme e se veste de novo ---------- */
  function cena() {
    const cx = $('cena'), palco = $('palco'), mundo = $('mundo'), fundo = $('fundo'), veu = $('veu'), velha = $('velha');
    if (!cx || parado) return;
    document.documentElement.classList.add('motion');
    const el = {}, BASE = './assets/cena/';
    function novo(n, tag) { const e = document.createElement(tag || 'img'); e.className = 'cam'; if (!tag) { e.alt = ''; e.decoding = 'async'; } e.style.visibility = 'hidden'; mundo.appendChild(e); el[n] = e; return e; }
    ['madeiraV', 'madeiraN', 'reforco', 'percintaV', 'percintaA', 'percintaB', 'espumaV', 'mantaV', 'espumaN', 'mantaN'].forEach(function (n) { poe(novo(n), n); });
    const pano = novo('pano', 'canvas'); poe(pano, 'pano'); const gp = pano.getContext('2d');
    const foto = document.createElement('figure'); foto.className = 'foto'; foto.innerHTML = '<img alt="" width="1054" height="746">'; mundo.appendChild(foto);
    const cost = document.createElement('canvas'); cost.className = 'costura'; mundo.appendChild(cost); const gc = cost.getContext('2d');
    const peq = innerWidth < 820, RP = peq ? .95 : 1.3, RC = peq ? 1 : 1.35;
    pano.width = 1060 * RP; pano.height = 500 * RP; cost.width = 1080 * RC; cost.height = 810 * RC;
    const quadros = {}; let BY = .62, desenhado = '', pontosAntes = -1, W, H, u, L, T, largo;
    function mede() { W = palco.clientWidth; H = palco.clientHeight; largo = innerWidth >= 820 && innerWidth > innerHeight; BY = H <= 720 && innerWidth < 820 ? .53 : .62; mundo.style.transform = 'none'; u = mundo.offsetWidth / 1080; L = mundo.offsetLeft; T = mundo.offsetTop; }

    function carrega(n, cb) { const i = new Image(); i.src = BASE + n + '.webp'; return i.decode().then(function () { cb(i); acorda(); }).catch(function () {}); }
    function carregaTudo() {
      const simples = function (n) { return carrega(n, function (i) { el[n].src = i.src; el[n].pronto = true; }); };
      const quadro = function (n) { return carrega(n, function (i) { quadros[n] = i; desenhado = ''; }); };
      Promise.all(['velha-0', 'velha-5', 'velha-2'].map(quadro).concat(['madeiraV', 'percintaV', 'espumaV', 'mantaV'].map(simples)))
        .then(function () { return Promise.all(['velha-1', 'velha-3', 'velha-4'].map(quadro)); })
        .then(function () { return Promise.all(['madeiraN', 'reforco', 'percintaA', 'percintaB', 'espumaN', 'mantaN'].map(simples).concat(['nova-0', 'nova-3'].map(quadro))); })
        .then(function () { return Promise.all(['nova-1', 'nova-2'].map(quadro)); })
        .then(function () { const i = foto.firstChild; i.src = './assets/sofa-pronto.webp'; i.alt = 'Sofá de dois lugares em linho claro, em sala com piso de taco e cortina branca'; });
    }
    function pinta(tipo, k) { // o quadro mais próximo que já chegou
      let n = -1; for (let d = 0; d < 7 && n < 0; d++) { if (quadros[tipo + '-' + (k - d)]) n = k - d; else if (quadros[tipo + '-' + (k + d)]) n = k + d; }
      if (n < 0) return false; const nome = tipo + '-' + n; if (nome === desenhado) return true;
      const l = LUGAR[nome], b = LUGAR.pano; gp.clearRect(0, 0, pano.width, pano.height); gp.drawImage(quadros[nome], (l[0] - b[0]) * RP, (l[1] - b[1]) * RP, l[2] * RP, l[3] * RP); desenhado = nome; return true;
    }
    function camada(n, a, y, x, g, s) { const e = el[n]; if (n !== 'pano' && !e.pronto) a = 0; e.style.visibility = a < .004 ? 'hidden' : 'visible'; if (a < .004) return; e.style.opacity = a > .996 ? '1' : a.toFixed(3); e.style.transform = 'translate3d(' + ((x || 0) * u).toFixed(1) + 'px,' + (y * u).toFixed(1) + 'px,0)' + (g ? ' rotate(' + g.toFixed(2) + 'deg)' : '') + (s ? ' scale(1,' + s.toFixed(4) + ')' : ''); }
    function some(e, a, y) { e.style.visibility = a < .01 ? 'hidden' : 'visible'; e.style.opacity = a.toFixed(3); e.style.transform = 'translate3d(0,' + (y || 0).toFixed(1) + 'px,0)'; }

    function costura(t, a) {
      const n = Math.round(t * PONTOS.length), k = n + (a < 1 ? .001 + a : 0); if (k === pontosAntes) return; pontosAntes = k;
      gc.setTransform(RC, 0, 0, RC, 0, 0); gc.clearRect(0, 0, 1080, 810); if (!n || a <= 0) return;
      gc.globalAlpha = a; gc.lineCap = 'round';
      gc.strokeStyle = 'rgba(60,30,14,.45)'; gc.lineWidth = 3.4; gc.beginPath(); for (let i = 0; i < n; i++) { const p = PONTOS[i]; gc.moveTo(p[0], p[1] + 1.4); gc.lineTo(p[2], p[3] + 1.4); } gc.stroke();
      gc.strokeStyle = '#a53f1c'; gc.lineWidth = 2.7; gc.beginPath(); for (let i = 0; i < n; i++) { const p = PONTOS[i]; gc.moveTo(p[0], p[1]); gc.lineTo(p[2], p[3]); } gc.stroke();
      if (n < PONTOS.length) { const p = PONTOS[n - 1], q = n % 2 ? -10 : 8, x = p[2], y = p[3]; gc.strokeStyle = '#a53f1c'; gc.lineWidth = 1.8; gc.beginPath(); gc.moveTo(x, y); gc.quadraticCurveTo(x + 30, y - 52 + q, x + 58, y - 34 + q); gc.stroke();
        const m = gc.createLinearGradient(x + 58, y - 38, x + 62, y - 28); m.addColorStop(0, '#fff'); m.addColorStop(.5, '#9aa3ad'); m.addColorStop(1, '#4a525c'); gc.strokeStyle = m; gc.lineWidth = 4; gc.beginPath(); gc.moveTo(x + 56, y - 34 + q); gc.lineTo(x + 16, y - 6 + q * .3); gc.stroke(); }
      gc.globalAlpha = 1;
    }

    const VAO = 218, rot = Array.from($('rotulos').children), falas = Array.from($('falas').children);
    function desenha(p) {
      // câmera: perto, abre para caber a pilha, volta, para na foto
      const cuidado = W < 1100, k1 = largo ? Math.min(1, (H - 128) / (1236 * u)) : Math.min(1, (H * BY + 34 - 74) / (1236 * u));
      const abre = su(tr(p, .03, .24)), volta = su(tr(p, .47, .57)), fim = su(tr(p, .90, .955));
      const p0 = [L + 528 * u, T + 712 * u, 1], p1 = largo ? [W * (cuidado ? .5 : .56), H - 36, k1] : [W * .5, H * BY + 34, k1];
      const kf = largo ? Math.min((H - 72 - 52) / (766 * u), (W - 24 - Math.min(400, W * .30) - W * .034 - 30) / (1074 * u), 1.12) : (W - 36) / (1066 * u);
      const p2 = largo ? [W - 34 - 538 * u * kf, H - 26 - 94 * u * kf, kf] : [W / 2 - 11 * u * kf, H * BY + 24 - 60 * u * kf, kf];
      const c = [0, 1, 2].map(function (i) { return mix(mix(mix(p0[i], p1[i], abre), p0[i], volta), p2[i], fim); }), k = c[2], uk = u * k;
      mundo.style.transform = 'translate3d(' + (c[0] - L - 528 * uk).toFixed(2) + 'px,' + (c[1] - T - 712 * uk).toFixed(2) + 'px,0) scale(' + k.toFixed(4) + ')';
      // a sala recua junto, mas nunca mostra a borda
      const q = largo ? [1288, 1232, 1132, 388] : [588, 622, 1592, 888];
      const kr = Math.max(mix(1, k, .85), c[0] / (q[0] * u), (W - c[0]) / (q[1] * u), c[1] / (q[2] * u), (H - c[1]) / (q[3] * u)) + .002, ur = u * kr;
      if (largo) veu.style.transform = 'translate3d(0,' + (c[1] - p0[1] + 390 * u * (1 - kr)).toFixed(1) + 'px,0)'; else veu.style.transform = '';
      fundo.style.transform = 'translate3d(' + (c[0] - p0[0] * kr).toFixed(2) + 'px,' + (c[1] - p0[1] * kr).toFixed(2) + 'px,0) scale(' + kr.toFixed(4) + ')';

      const t0 = tr(p, .035, .10); some($('abertura'), 1 - t0, -t0 * 26); $('parede').style.opacity = (1 - su(tr(p, .05, .15))).toFixed(3);
      // sobe
      const oC = su(tr(p, .03, .22)), oM = su(tr(p, .065, .235)), oE = su(tr(p, .095, .25)), oP = su(tr(p, .125, .265));
      const fora = function (a) { const t = tr(p, a, a + .095); return t * t; };
      const fC = fora(.40), fM = fora(.42), fE = fora(.44), fP = fora(.46);
      const pousa = tr(p, .76, .855), novaVem = p > .755;
      velha.style.visibility = quadros['velha-0'] ? 'hidden' : 'visible'; if (!quadros['velha-0']) velha.style.transform = 'translate3d(0,' + (-4 * VAO * oC * u).toFixed(1) + 'px,0)';
      if (!novaVem) { if (pinta('velha', Math.round(5 * Math.min(1, oC * 1.25)))) camada('pano', 1 - tr(fC, .8, 1), -4 * VAO * oC - 900 * fC, 60 * fC, -5 * fC); else camada('pano', 0, 0); }
      else { const q2 = sai(pousa); if (pinta('nova', 3 - Math.round(3 * tr(pousa, .45, .95)))) camada('pano', 1 - tr(p, .955, .965), -760 * (1 - q2), 0, 2.2 * (1 - q2)); else camada('pano', 0, 0); }
      camada('mantaV', p > .04 ? 1 - tr(fM, .8, 1) : 0, -3 * VAO * oM - 1000 * fM, -70 * fM, 4 * fM);
      camada('espumaV', p > .04 ? 1 - tr(fE, .8, 1) : 0, -2 * VAO * oE - 1100 * fE, 40 * fE, -3 * fE);
      camada('percintaV', p > .04 ? 1 - tr(fP, .8, 1) : 0, -VAO * oP - 1200 * fP, -30 * fP, 6 * fP);
      const troca = su(tr(p, .515, .56));
      camada('madeiraV', p > .04 && troca < 1 ? 1 : 0, 0); camada('madeiraN', p < .80 ? troca : 0, 0);
      const re = sai(tr(p, .53, .585)); camada('reforco', p < .80 ? tr(p, .53, .55) : 0, -120 * (1 - re));
      // percinta trançada: primeiro da frente para trás, depois de lado a lado
      const a = tr(p, .575, .635), b = tr(p, .61, .675); camada('percintaA', a > 0 && p < .80 ? 1 : 0, 0); el.percintaA.style.clipPath = 'inset(' + ((1 - a) * 100).toFixed(1) + '% 0 0 0)';
      camada('percintaB', b > 0 && p < .80 ? 1 : 0, 0); el.percintaB.style.clipPath = 'inset(0 ' + ((1 - b) * 100).toFixed(1) + '% 0 0)';
      const e1 = tr(p, .655, .725), m1 = tr(p, .705, .775), quica = function (t) { return t < 1 && t > .8 ? 1 - .05 * Math.sin((t - .8) / .2 * Math.PI) : 0; };
      camada('espumaN', p > .655 && p < .865 ? 1 : 0, -820 * (1 - sai(e1)), 0, 0, quica(e1)); camada('mantaN', p > .705 && p < .87 ? 1 : 0, -820 * (1 - sai(m1)), 0, 0, quica(m1));
      const cheia = 1 - .75 * oC + .75 * su(tr(p, .69, .84)); $('sombra-s').style.opacity = lim(cheia).toFixed(3); $('sombra-m').style.opacity = (.9 * (1 - lim(cheia))).toFixed(3);
      costura(tr(p, .845, .90), 1 - tr(p, .905, .93));
      const fo = tr(p, .925, .95); foto.style.visibility = fo ? 'visible' : 'hidden'; foto.style.opacity = fo.toFixed(3); const z = mix(1.10, 1, sai(tr(p, .925, .965))); foto.style.transform = 'translate(' + (largo ? '-10px,-10px' : '-6px,-6px') + ') scale(' + z.toFixed(4) + ')';

      const des = [-4 * oC, -3 * oM, -2 * oE, -oP, 0], fs = [fC, fM, fE, fP, 0];
      rot.forEach(function (li, i) { const vis = tr(p, .20 + i * .012, .235 + i * .012) * (1 - tr(p, .395 + (i === 4 ? .05 : 0), .42 + (i === 4 ? .05 : 0))); li.style.opacity = vis.toFixed(3); if (!vis) return; const y = c[1] + (des[i] * VAO + (largo ? -190 : -178)) * uk - (largo ? 6 : 14), x = largo ? c[0] + 474 * uk + 4 : c[0]; li.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)' + (largo ? '' : ' translateX(-50%)'); });
      const J = [[.115, .16, .42, .455], [.52, .55, .645, .665], [.67, .695, .755, .775], [.785, .81, .90, .92]];
      falas.forEach(function (f, i) { const j = J[i], v = tr(p, j[0], j[1]) * (1 - tr(p, j[2], j[3])); some(f, v, (1 - sai(tr(p, j[0], j[1]))) * 22); });
      const v = tr(p, .945, .985); some($('final'), v, (1 - v) * 20);
    }

    let mostra = 0, rodando = false; const alvo = function () { return lim(-cx.getBoundingClientRect().top / Math.max(1, cx.offsetHeight - H)); };
    function passo() { const t = alvo(); mostra += (t - mostra) * .19; if (Math.abs(t - mostra) < .0005) mostra = t; desenha(mostra); if (mostra !== t) requestAnimationFrame(passo); else rodando = false; }
    function acorda() { if (!rodando) { rodando = true; requestAnimationFrame(passo); } }
    mede(); mostra = alvo(); desenha(mostra);
    if (document.readyState === 'complete') carregaTudo(); else addEventListener('load', carregaTudo);
    addEventListener('scroll', function () { if (cx.getBoundingClientRect().bottom > -80) acorda(); }, { passive: true });
    addEventListener('resize', function () { mede(); pontosAntes = -1; acorda(); });
  }

  /* ---------- topo, menu e barra do celular ---------- */
  function topo() {
    const cab = $('cabeca'), cx = $('cena'), barra = $('barra'), b = $('abre'), g = $('gaveta'); let marcado = false;
    function ve() { marcado = false; const f = cx.getBoundingClientRect().bottom; cab.classList.toggle('solido', f < innerHeight * .97 || !g.hidden); barra.classList.toggle('vai', f < innerHeight * .7); }
    addEventListener('scroll', function () { if (!marcado) { marcado = true; requestAnimationFrame(ve); } }, { passive: true }); addEventListener('resize', ve);
    function abre(s) { b.setAttribute('aria-expanded', s); b.setAttribute('aria-label', s ? 'Fechar menu' : 'Abrir menu'); g.hidden = !s; ve(); }
    b.addEventListener('click', function () { abre(g.hidden); }); g.addEventListener('click', function (e) { if (e.target.closest('a')) abre(false); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && !g.hidden) { abre(false); b.focus(); } }); ve();
  }

  /* ---------- provador de tecido ---------- */
  const TEC = { linho: ['Linho areia', 'Trama aparente e toque fresco.', 'nova-0'], suede: ['Suede marrom', 'Pelo curto. Passe a mão e ele muda de tom.', 't-suede'], couro: ['Couro tijolo', 'Fica com marcas de uso, e é essa a graça.', 't-couro'], boucle: ['Bouclê cru', 'Fio em laçadas, macio e cheio de volume.', 't-boucle'], azul: ['Linho petróleo', 'A mesma trama, em cor que aguenta a sala.', 't-azul'] };
  let tecido = ''; let escreve = function () {};
  function provador() {
    const cx = $('prov'), a = $('prov-a'), b = $('prov-b'), bt = Array.from(document.querySelectorAll('#retalhos button')); let atual = 'linho', vez = 0;
    b.style.visibility = 'hidden';
    function veste(t, lado) {
      if (!TEC[t]) return; tecido = TEC[t][0].toLowerCase(); escreve(); bt.forEach(function (x) { const s = x.dataset.t === t; x.setAttribute('aria-checked', s); x.tabIndex = s ? 0 : -1; });
      $('prov-nome').innerHTML = '<b>' + TEC[t][0] + '</b><span>' + TEC[t][1] + '</span>'; if (t === atual) return; atual = t; const eu = ++vez, src = './assets/cena/' + TEC[t][2] + '.webp', i = new Image(); i.src = src;
      i.decode().catch(function () {}).then(function () {
        if (eu !== vez) return; a.alt = 'Sofá vestido com ' + TEC[t][0].toLowerCase(); if (parado) { a.src = src; return; }
        b.src = src; b.style.visibility = 'visible'; const t0 = performance.now(), D = 850;
        (function anda(n) { if (eu !== vez) { return; } const q = su(lim((n - t0) / D)), r = ((1 - q) * 100).toFixed(2) + '%'; b.style.clipPath = lado === 'd' ? 'inset(0 0 0 ' + r + ')' : 'inset(0 ' + r + ' 0 0)'; if (q < 1) requestAnimationFrame(anda); else { a.src = src; a.decode().catch(function () {}).then(function () { if (eu === vez) b.style.visibility = 'hidden'; }); } })(t0);
      });
    }
    bt.forEach(function (x, i) {
      x.tabIndex = i ? -1 : 0; let s = null, levou = false;
      x.addEventListener('click', function () { if (levou) { levou = false; return; } veste(x.dataset.t, i > 2 ? 'd' : 'e'); });
      x.addEventListener('keydown', function (e) { const d = /Right|Down/.test(e.key) ? 1 : /Left|Up/.test(e.key) ? -1 : 0; if (!d) return; e.preventDefault(); const o = bt[(i + d + bt.length) % bt.length]; o.focus(); veste(o.dataset.t, d > 0 ? 'e' : 'd'); });
      x.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'touch' && e.button === 0) { s = [e.clientX, e.clientY]; levou = false; x.setPointerCapture(e.pointerId); } });
      x.addEventListener('pointermove', function (e) { if (!s) return; const dx = e.clientX - s[0], dy = e.clientY - s[1]; if (!levou && Math.hypot(dx, dy) < 8) return; levou = true; x.classList.add('leva'); x.style.transform = 'translate(' + dx + 'px,' + dy + 'px) rotate(' + lim(Math.abs(dx) / 300) * (dx < 0 ? -8 : 8) + 'deg)'; const r = cx.getBoundingClientRect(); cx.classList.toggle('alvo', e.clientY > r.top && e.clientY < r.bottom - 40 && e.clientX > r.left && e.clientX < r.right); });
      function solta(e) { if (!s) return; s = null; const c = cx.classList.contains('alvo'); cx.classList.remove('alvo'); x.classList.remove('leva'); x.style.transform = ''; if (levou && c && e.type === 'pointerup') veste(x.dataset.t, e.clientX > innerWidth / 2 ? 'd' : 'e'); }
      x.addEventListener('pointerup', solta); x.addEventListener('pointercancel', solta);
    });
  }

  /* ---------- pedido que se escreve ---------- */
  function pedido() {
    const Q = { 'Sofá': ['Quantos lugares?', ['2', '3', '4 ou mais'], 1], 'Sofá de canto': ['Quantos lugares?', ['4', '5', '6 ou mais'], 1], 'Poltrona': ['Quantas?', ['1', '2', '3 ou mais'], 0], 'Cadeiras': ['Quantas?', ['4', '6', '8 ou mais'], 1], 'Canto alemão': null, 'Cabeceira ou cama': ['O que vamos fazer?', ['Cabeceira', 'Cama estruturada', 'As duas'], 0] };
    const P = { 'Reforma completa': 'Preciso de reforma completa.', 'Só o tecido': 'Quero trocar só o tecido.', 'Só a parte estragada': 'Quero arrumar só a parte estragada.', 'Não sei ainda': 'Ainda não sei o que precisa ser feito.' };
    const e = { peca: 'Sofá', lug: '3', que: 'Reforma completa' };
    function grupo(id, ch, cb) { $(id).addEventListener('click', function (ev) { const b = ev.target.closest('button'); if (!b) return; e[ch] = b.textContent; $(id).querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); if (cb) cb(); escreve(); }); }
    function lugares() { const q = Q[e.peca]; $('f-lug').hidden = !q; $('op-que').parentNode.hidden = e.peca === 'Cabeceira ou cama'; if (!q) { e.lug = ''; return; } $('l-lug').textContent = q[0]; e.lug = q[1][q[2]]; $('op-lug').innerHTML = q[1].map(function (x) { return '<button type="button" aria-pressed="' + (x === e.lug) + '">' + x + '</button>'; }).join(''); }
    function frase() {
      const n = e.lug, m = / ou mais/.test(n), v = n.replace(' ou mais', '');
      if (e.peca === 'Sofá' || e.peca === 'Sofá de canto') return 'É um ' + e.peca.toLowerCase() + ' de ' + v + ' lugares' + (m ? ' ou mais' : '') + '.';
      if (e.peca === 'Poltrona') return n === '1' ? 'É uma poltrona.' : 'São ' + v + ' poltronas' + (m ? ' ou mais' : '') + '.';
      if (e.peca === 'Cadeiras') return 'São ' + v + ' cadeiras' + (m ? ' ou mais' : '') + '.';
      if (e.peca === 'Canto alemão') return 'É um canto alemão.';
      return 'Quero fazer ' + { 'Cabeceira': 'uma cabeceira', 'Cama estruturada': 'uma cama estruturada', 'As duas': 'a cabeceira e a cama estruturada' }[n] + '.';
    }
    escreve = function () {
      const b = $('bairro').value.trim(), n = $('nome').value.trim(), t = 'Olá! Vi o site da Marajoara e quero um orçamento. ' + frase() + (e.peca === 'Cabeceira ou cama' ? '' : ' ' + P[e.que]) + (tecido ? ' Gostei do ' + tecido + '.' : '') + (b ? ' Meu bairro é ' + b + '.' : '') + (n ? ' Meu nome é ' + n + '.' : '') + ' Vou mandar a foto aqui.';
      $('texto').textContent = t; $('manda').href = 'https://wa.me/' + FONE + '?text=' + encodeURIComponent(t);
    };
    grupo('op-peca', 'peca', lugares); grupo('op-lug', 'lug'); grupo('op-que', 'que'); $('bairro').addEventListener('input', escreve); $('nome').addEventListener('input', escreve); escreve();
  }

  cena(); topo(); provador(); pedido();
})();
