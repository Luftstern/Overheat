/* Overheat – Formen für Canvas-Spiele. Flach: eine Farbe je Körper, kein Licht, kein Verlauf, kein Schatten.
   Alle Funktionen bekommen den 2D-Kontext zuerst. heiss 0 = ruhige Fläche … 1 = Akzentfarbe. farbe: feste Hexfarbe statt heiss.
   CK.stoff.block(x, X, Y, W, H, {heiss, farbe, tiefe, r, hell, text})   Fläche mit Text; tiefe zeichnet unten eine dunklere Kante (nur wo die Höhe zum Spiel gehört)
   CK.stoff.quader(x, X, Y, W, H, {heiss, farbe, r})                     Rechteck
   CK.stoff.kugel(x, X, Y, R, {heiss, farbe, hell})                       Kreis
   CK.stoff.boden(x, W, H)                                                Spielfeld-Grund
   CK.stoff.mix(a, b, k)                                                  zwei Hexfarben mischen → Hex */
{
  const CK = window.CK, F = n => CK.farbe(n), ton = ({ heiss = 0, farbe, hell }) => hell ? F('ink') : farbe || CK.mix(CK.mix(F('line'), F('mute'), .22), F('acc'), heiss);
  const rr = (x, X, Y, W, H, r) => { x.beginPath(); x.roundRect(X, Y, W, H, Math.max(0, Math.min(r, W / 2, H / 2))); x.fill(); };
  const quader = (x, X, Y, W, H, o = {}) => { x.fillStyle = ton(o); rr(x, X, Y, W, H, o.r ?? 3); };
  const block = (x, X, Y, W, H, o = {}) => {
    const c = ton(o), r = o.r ?? Math.min(6, Math.min(W, H) * .12), t = o.tiefe || 0; if (t) { x.fillStyle = CK.mix(c, F('case'), .5); rr(x, X, Y + t * .4, W, H + t * .6, r); } x.fillStyle = c; rr(x, X, Y, W, H, r);
    if (o.text !== undefined && o.text !== '') { x.fillStyle = o.hell ? F('case') : o.farbe || (o.heiss || 0) > .5 ? F('acci') : F('ink'); x.font = `500 ${Math.round(Math.min(H * .5, W * 1.1 / Math.max(1, String(o.text).length * .6)))}px Rubik,Arial,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(o.text, X + W / 2, Y + H * .53); }
  };
  const kugel = (x, X, Y, R, o = {}) => { x.fillStyle = ton(o); x.beginPath(); x.arc(X, Y, R, 0, 7); x.fill(); };
  CK.stoff = { block, quader, kugel, boden: (x, W, H) => { x.fillStyle = F('feld'); x.fillRect(0, 0, W, H); }, mix: (a, b, k) => CK.mix(a, b, k) };
}
