function createCarSprite(paint = 'red') {
  const canvas = document.createElement('canvas');
  canvas.width = 224;
  canvas.height = 102;
  const context = canvas.getContext('2d');
  const paints = {
    red:    '531538 961337 cf1033 ee192d ff3e2e ff7041 ffa463 ffe5ac',
    blue:   '241957 2c2499 2841d0 1e65f2 3298ff 5cbfff 93e8ff ffefd8',
    yellow: '62223a a44225 d97215 f99c09 ffc621 ffdf45 fff17f fff8cf',
    white:  '423269 625795 9989bb b4b5d9 d8deef f7e8e0 fff4e8 ffffff',
    teal:   '182955 175379 137f97 0ea7a3 12dac1 45f6cc a5ffdf fffac2',
    violet: '391454 60218f 8524c1 ae44ea d65efe ff8bea ffb0df ffe9c7'
  };
  const [shade, low, mid, base, bright, sun, fire, glow] = (paints[paint] || paints.red).split(' ').map(tone => '#' + tone);
  const ink = '#140e25', black = '#09091a', deep = '#24142f', purple = '#3a2344';
  const steel = '#62516e', chrome = '#b1a1ae', gold = '#ffdb90';
  function box(color, left, top, width, height = 1) {
    context.fillStyle = color;
    context.fillRect(left, top, width, height);
  }
  function shape(color, ...points) {
    const rows = points.filter((value, index) => index % 2);
    const last = Math.max(...rows);
    for (let row = Math.min(...rows); row <= last; row++) {
      const cuts = [];
      for (let start = 0; start < points.length; start += 2) {
        const end = (start + 2) % points.length;
        const from = points[start + 1], to = points[end + 1];
        if ((from > row) !== (to > row)) {
          cuts.push(Math.round(points[start] + (row - from) * (points[end] - points[start]) / (to - from)));
        } else if (from === row && to === row) {
          box(color, Math.min(points[start], points[end]), row, Math.abs(points[start] - points[end]) + 1);
        }
      }
      cuts.sort((left, right) => left - right);
      for (let index = 0; index < cuts.length; index += 2) {
        box(color, cuts[index], row, cuts[index + 1] - cuts[index] + 1);
      }
    }
  }
  function flip(points) {
    return points.map((value, index) => index % 2 ? value : 223 - value);
  }
  function shell(color, ...edge) {
    const reverse = [];
    for (let index = edge.length - 2; index >= 0; index -= 2) reverse.push(223 - edge[index], edge[index + 1]);
    shape(color, ...edge, ...reverse);
  }
  function pair(color, ...points) {
    const [left, right] = Array.isArray(color) ? color : [color, color];
    shape(left, ...points);
    shape(right, ...flip(points));
  }
  function stripe(color, left, top, width, height = 1) {
    box(color, left, top, width, height);
    box(color, 224 - left - width, top, width, height);
  }
  function disc(color, center, row, radius) {
    for (let offset = -radius; offset <= radius; offset++) {
      const reach = Math.floor(Math.sqrt((radius + 0.35) ** 2 - offset ** 2));
      box(color, center - reach, row + offset, reach * 2 + 1);
    }
  }

  pair(black, 10,59, 46,59, 46,98, 43,101, 14,101, 10,98);
  pair(ink, 12,73, 43,80, 42,98, 15,98, 12,95);
  stripe(deep, 13,85, 2,10);
  for (const track of [17, 21, 29, 37, 40]) stripe(black, track,89, 2,10);
  shell(black, 19,70, 22,90, 47,96, 72,98);

  pair(ink, 0,19, 4,16, 20,16, 24,19, 24,23, 37,26, 36,32, 18,26, 4,26, 0,23);
  pair([bright,base], 1,20, 5,17, 19,17, 22,19, 22,23, 5,24, 1,22);
  pair(mid, 2,22, 19,21, 23,24, 34,27, 34,29, 19,25, 5,25);
  stripe(fire, 5,17, 14);
  box(glow, 3,18, 9);
  stripe(shade, 6,24, 13);

  shell(ink, 77,0, 61,2, 53,6, 37,21, 21,26, 13,32, 8,41, 6,52, 6,70, 9,81, 13,87, 29,91, 48,92);
  shell(low, 78,1, 61,3, 54,7, 38,22, 21,28, 14,33, 9,43, 8,53, 8,69, 11,80, 14,86, 32,90, 48,90);
  shell(bright, 78,1, 63,3, 55,7, 39,23, 22,28, 14,34, 9,46, 11,54, 40,53, 71,44);
  shell(fire, 78,1, 63,3, 56,7, 57,9, 78,4);
  box(glow, 77,1, 44);
  box(glow, 68,2, 33);
  box(sun, 110,3, 37);
  pair([sun,base], 58,6, 69,5, 52,27, 37,36, 43,21);
  pair([fire,sun], 57,7, 60,6, 46,24, 34,34, 39,24);
  pair([mid,low], 53,11, 43,23, 27,30, 38,22);
  shell(ink, 76,5, 63,7, 57,12, 46,30, 52,34);
  shell('#392145', 75,7, 64,8, 59,12, 50,28, 53,30);
  shell('#804769', 76,7, 65,8, 60,12, 58,16, 84,13);
  shell('#c26879', 79,7, 66,8, 63,10, 63,11, 88,9);
  shape('#ffad86', 68,8, 92,7, 118,7, 70,9);
  shape('#55305f', 59,15, 73,11, 106,10, 86,15, 83,17, 69,17, 51,27);
  shape('#211a3b', 65,25, 99,14, 126,14, 102,20, 150,17, 168,21, 172,28, 51,28);
  shape('#774064', 108,18, 145,10, 153,10, 135,15);
  shape('#ad5b74', 60,13, 70,10, 77,10, 58,16);
  pair(ink, 64,9, 68,8, 56,28, 50,29);
  for (let step = 0; step < 3; step++) {
    const inset = 57 - step * 2, row = 18 + step * 4;
    box('#553456', inset,row, 224 - 2 * inset);
    box(ink, inset,row + 1, 224 - 2 * inset,2);
    box('#ae596c', inset,row, 11 + step * 6);
  }
  box(low, 49,30, 126,2);
  box('#ff362f', 94,29, 36,2);
  box('#ffc97d', 97,29, 30);

  pair([sun,bright], 12,39, 17,31, 26,27, 40,25, 35,32, 22,41);
  pair([glow,fire], 15,35, 22,29, 34,26, 39,26, 22,31);
  pair([bright,base], 11,42, 31,35, 63,40, 68,47, 14,51, 9,50);
  shell(mid, 51,32, 28,45, 26,49);
  for (const row of [34,37,40,43]) box(shade, 54,row,116,2);
  pair(ink, 40,34, 47,34, 44,41, 33,43);
  pair(ink, 68,34, 73,34, 74,43, 64,43);
  pair([base,mid], 40,36, 44,36, 41,41, 37,41);
  shell(ink, 46,29, 26,30, 23,32, 24,37, 55,38, 71,37);
  shell(mid, 46,30, 28,31, 25,32, 25,35, 55,36, 71,35);
  shell(bright, 54,30, 27,31, 25,32, 27,33, 56,34, 70,33);
  box(sun, 39,31, 145);
  box(fire, 33,31, 75);
  box(glow, 44,31, 26);
  box(shade, 72,35, 80);
  stripe(low, 25,33, 4,3);
  shell(base, 38,41, 20,42, 13,45, 13,55, 31,58);
  shell(sun, 42,41, 21,42, 15,44, 18,46, 51,45);
  shell(bright, 46,42, 25,43, 16,45, 17,47, 31,47);
  box(fire, 27,42, 83);
  box(glow, 23,43, 39);
  box(fire, 166,43, 29);
  pair([base,mid], 8,48, 13,42, 19,40, 13,49, 15,63, 9,58);
  pair([fire,bright], 9,46, 13,42, 12,47, 9,53);

  shell(shade, 16,47, 12,50, 13,64, 18,71, 33,73);
  shell(ink, 20,48, 14,50, 16,64, 21,69, 39,71);
  shell(black, 25,49, 17,51, 18,62, 22,68, 48,70);
  for (let row = 51; row <= 67; row += 3) {
    box(deep, 22,row,180);
    box(purple, 68,row,88);
    stripe('#53304b', 71,row, 16);
  }
  box(ink, 102,54, 20,10);
  shape(chrome, 103,56, 108,56, 111,59, 115,55, 120,55, 113,63, 110,63);
  box('#ffefd0', 104,56, 4);
  box(gold, 115,55, 5);
  for (const center of [35, 57, 166, 188]) {
    disc(black, center,59,10);
    disc('#711134', center,59,9);
    disc('#ff1634', center,59,8);
    disc('#ff8e3c', center,59,7);
    disc('#ff432d', center,59,6);
    disc('#b6082f', center,59,5);
    disc('#f6222b', center,60,4);
    box('#ffbe55', center - 4,53, 9);
    box('#fff0ac', center - 3,52, 6);
    box('#fff3c3', center - 6,54, 3,2);
    box('#ff9854', center - 2,57, 4);
    box('#ff6b3e', center - 3,62, 7);
    box('#ffcc6c', center - 2,66, 5);
  }
  stripe('#ff8638', 18,54, 4,7);
  stripe('#ffe78e', 18,55, 3,3);
  stripe('#da292f', 19,61, 3,2);

  shell(low, 10,65, 18,70, 32,72, 192,72, 205,70, 213,65, 211,79, 202,85, 176,87);
  shell(base, 18,71, 10,68, 12,76, 20,81, 39,83, 59,82, 72,79);
  shell(bright, 19,71, 10,68, 11,71, 19,75, 43,76);
  stripe(sun, 22,73, 54);
  box(fire, 26,73, 25);
  pair([sun,base], 10,69, 17,72, 26,74, 16,74, 12,73);
  pair([mid,low], 11,76, 20,79, 35,80, 44,83, 22,83, 14,81);
  pair(shade, 13,82, 23,85, 38,85, 46,89, 32,89, 18,87);
  stripe(ink, 22,77, 14,3);
  stripe('#fe5944', 23,77, 12);
  stripe('#ffcea2', 24,78, 10);
  shell(ink, 78,79, 68,82, 44,82, 37,90, 49,94, 77,96);
  shell(black, 77,82, 45,83, 41,89, 48,93, 78,95);
  for (const offset of [70, 80, 90, 100]) {
    pair(purple, offset,88, offset + 2,89, offset + 5,96, offset + 2,95);
    stripe(steel, offset + 2,92, 1,3);
  }
  for (const center of [57,166]) {
    box(steel, center - 7,84, 15,10);
    box(chrome, center - 8,85, 17,8);
    box('#fff2cf', center - 5,84, 11,2);
    box(purple, center - 7,86, 15,6);
    box(black, center - 6,87, 13,5);
    box(black, center - 5,86, 11,7);
    box('#92607b', center - 4,92, 9);
  }
  shell(shade, 84,71, 88,86, 92,90);
  box(ink, 91,72, 42,17);
  box(chrome, 93,73, 38,14);
  box('#fff2d5', 93,74, 38,12);
  box('#ff8047', 94,74, 36,2);
  const letters = [
    [14,17,16,16,16,17,14], [14,17,17,17,17,17,14], [14,17,17,31,17,17,17],
    [15,16,16,14,1,1,30], [31,4,4,4,4,4,4]
  ];
  letters.forEach((glyph, index) => glyph.forEach((bits, row) => {
    for (let column = 0; column < 5; column++) {
      if (bits & (16 >> column)) box(ink, 97 + index * 6 + column,77 + row,1);
    }
  }));
  stripe(steel, 94,79, 1,2);
  return canvas;
}
window.createCarSprite = createCarSprite;
